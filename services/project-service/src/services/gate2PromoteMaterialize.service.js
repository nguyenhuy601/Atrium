/**
 * Gate 2 promotion materializers — Sprint (planned), DEPENDENCY + RISK PlanningArtifacts.
 * Each runs as its own promotion job. Pure builders exported for unit tests.
 * RULE-03: never status=active.
 */

const Sprint = require('../models/Sprint');
const Task = require('../models/Task');
const PlanningArtifact = require('../models/PlanningArtifact');
const { ensureAiAnalysisContainer } = require('../utils/aiAnalysis/aiAnalysisContainer');
const { textOf } = require('../utils/aiAnalysis/fieldMapCanon');

function clip(s, max) {
  return String(s || '').trim().slice(0, max);
}

/**
 * @param {object} schedulePlan
 * @param {{ packId?: string }} opts
 * @returns {Array<{ sprintKey: string, name: string, goal: string, startDate: string|null, endDate: string|null, pbiIds: string[] }>}
 */
function buildSprintDraftsFromSchedulePlan(schedulePlan, { packId = '' } = {}) {
  const plan = schedulePlan && typeof schedulePlan === 'object' ? schedulePlan : null;
  if (!plan) return [];
  const sprints = Array.isArray(plan.sprints) ? plan.sprints : [];
  const out = [];
  for (let i = 0; i < sprints.length; i += 1) {
    const s = sprints[i];
    if (!s || typeof s !== 'object') continue;
    const sprintKey = clip(s.id || s.sprintId || `s${i + 1}`, 64) || `s${i + 1}`;
    const name = clip(s.name || s.title || `Sprint ${i + 1}`, 180) || `Sprint ${i + 1}`;
    const pbiIds = [
      ...new Set(
        [
          ...(Array.isArray(s.pbiIds) ? s.pbiIds : []),
          ...(Array.isArray(s.taskIds) ? s.taskIds : []),
        ]
          .map((id) => String(id || '').trim())
          .filter(Boolean)
      ),
    ];
    out.push({
      sprintKey,
      externalHint: `gate2:${clip(packId, 24)}:${sprintKey}`.slice(0, 64),
      name,
      goal: clip(s.goal || s.objective || '', 2000),
      startDate: s.startDate ? String(s.startDate).slice(0, 32) : null,
      endDate: s.endDate ? String(s.endDate).slice(0, 32) : null,
      pbiIds,
    });
  }
  return out;
}

function pickDependencyEdges(container) {
  const section =
    container?.analyses?.dependency && typeof container.analyses.dependency === 'object'
      ? container.analyses.dependency
      : {};
  const proposalRaw = Array.isArray(section.proposalEdges) ? section.proposalEdges : [];
  const schedulableRaw = Array.isArray(section.schedulableEdges)
    ? section.schedulableEdges
    : Array.isArray(section.edges)
      ? section.edges
      : [];
  const v2 = Array.isArray(section.dependencies) ? section.dependencies : [];
  if (proposalRaw.length) return proposalRaw;
  if (v2.length) return v2;
  if (schedulableRaw.length) return schedulableRaw;
  if (Array.isArray(container?.planning?.dependencies)) return container.planning.dependencies;
  return [];
}

function edgeEndpoints(dep) {
  const isV2 = Boolean(
    dep?.predecessorTaskId || dep?.successorTaskId || dep?.blockingScope || dep?.schemaVersion
  );
  let predecessorTaskId;
  let successorTaskId;
  if (isV2 || dep.predecessorTaskId || dep.successorTaskId) {
    predecessorTaskId = String(dep.predecessorTaskId || dep.to || '').trim();
    successorTaskId = String(dep.successorTaskId || dep.from || '').trim();
  } else {
    predecessorTaskId = String(dep.to || dep.predecessorId || '').trim();
    successorTaskId = String(dep.from || dep.successorId || '').trim();
  }
  return { predecessorTaskId, successorTaskId };
}

/**
 * @returns {Array<{ externalKey: string, title: string, summary: string, structured: object }>}
 */
function buildDependencyDraftsFromContainer(container, { blueprintIdMap = {} } = {}) {
  const edges = pickDependencyEdges(container);
  const rows = [];
  for (let i = 0; i < edges.length; i += 1) {
    const dep = edges[i];
    if (!dep || typeof dep !== 'object') continue;
    const { predecessorTaskId, successorTaskId } = edgeEndpoints(dep);
    if (!predecessorTaskId && !successorTaskId) continue;
    const id = clip(
      dep.id || dep.edgeId || `${predecessorTaskId}->${successorTaskId}` || `dep-${i}`,
      48
    );
    const externalKey = clip(`DEP-${id}`, 64).replace(/\s+/g, '-') || `DEP-${i + 1}`;
    const predMongo = blueprintIdMap[predecessorTaskId] || null;
    const succMongo = blueprintIdMap[successorTaskId] || null;
    rows.push({
      externalKey,
      title: clip(
        dep.title ||
          dep.relationLabel ||
          `${predecessorTaskId || '?'} → ${successorTaskId || '?'}`,
        240
      ),
      summary: clip(dep.reason || dep.summary || '', 2000),
      structured: {
        predecessorBlueprintId: predecessorTaskId,
        successorBlueprintId: successorTaskId,
        predecessorTaskId: predMongo,
        successorTaskId: succMongo,
        depType: clip(dep.depType || dep.relationship || 'FS', 32),
        critical: Boolean(dep.critical),
        seedSource: 'gate2_promote',
      },
    });
  }
  return rows;
}

/**
 * @returns {Array<{ externalKey: string, title: string, summary: string, structured: object }>}
 */
function buildRiskDraftsFromContainer(container) {
  const riskAnalysis =
    container?.analyses?.risk && typeof container.analyses.risk === 'object'
      ? container.analyses.risk
      : {};
  const items = Array.isArray(riskAnalysis.items)
    ? riskAnalysis.items
    : Array.isArray(container?.planning?.risks)
      ? container.planning.risks
      : [];
  const rows = [];
  for (let i = 0; i < items.length; i += 1) {
    const r = items[i];
    if (!r || typeof r !== 'object') continue;
    const id = clip(r.id || r.riskId || `risk-${i + 1}`, 48);
    const externalKey = clip(`RISK-${id}`, 64).replace(/\s+/g, '-') || `RISK-${i + 1}`;
    rows.push({
      externalKey,
      title: clip(r.name || r.title || id, 240),
      summary: clip(r.summary || r.mitigation || r.description || '', 2000),
      structured: {
        probability: r.probability != null ? r.probability : r.band || '',
        impact: r.impact != null ? r.impact : '',
        band: r.band || r.severity || '',
        mitigation: clip(r.mitigation || '', 2000),
        seedSource: 'gate2_promote',
      },
    });
  }
  return rows;
}

/**
 * Snapshot container with the analyses slices ensureAiAnalysisContainer drops.
 * @param {object} packObj — frozen promotion snapshot (or pack lean)
 */
function containerForMaterialize(packObj) {
  const raw = packObj?.aiAnalysis && typeof packObj.aiAnalysis === 'object' ? packObj.aiAnalysis : {};
  const container = ensureAiAnalysisContainer(raw);
  if (!container.analyses || typeof container.analyses !== 'object') container.analyses = {};
  if (raw.analyses?.dependency && typeof raw.analyses.dependency === 'object') {
    container.analyses.dependency = raw.analyses.dependency;
  }
  if (raw.analyses?.risk && typeof raw.analyses.risk === 'object') {
    container.analyses.risk = raw.analyses.risk;
  }
  container.planning = container.planning || {};
  if (Array.isArray(raw.planning?.risks)) container.planning.risks = raw.planning.risks;
  if (Array.isArray(raw.planning?.dependencies)) {
    container.planning.dependencies = raw.planning.dependencies;
  }
  if (!container.planning.schedulePlan && raw.planning?.schedulePlan) {
    container.planning.schedulePlan = raw.planning.schedulePlan;
  }
  return container;
}

function traceFields(trace) {
  if (!trace?.promotionId) return {};
  return {
    promotionId: trace.promotionId,
    sourcePackId: trace.sourcePackId || null,
    sourcePackHash: String(trace.sourcePackHash || '').slice(0, 64),
  };
}

async function upsertPlanningDraft({ organizationId, projectId, userId, kind, draft, trace = null }) {
  const existing = await PlanningArtifact.findOne({
    projectId,
    kind,
    externalKey: draft.externalKey,
    isActive: true,
  })
    .select('_id')
    .lean();
  if (existing) {
    return { created: false, id: String(existing._id) };
  }
  const doc = await PlanningArtifact.create({
    organizationId,
    projectId,
    kind,
    externalKey: draft.externalKey,
    title: draft.title,
    summary: draft.summary || '',
    structured: draft.structured || {},
    status: 'draft',
    source: 'import',
    createdBy: userId,
    updatedBy: userId,
    ...traceFields(trace),
    isActive: true,
  });
  return { created: true, id: String(doc._id) };
}

function escapeRegExp(s) {
  return String(s).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * Sprint Plan → Sprint (planned only, RULE-03) + link PBIs. Idempotent per goal hint.
 */
async function materializeGate2Sprints({
  userId,
  organizationId,
  projectId,
  boardId,
  packId,
  container,
  blueprintIdMap = {},
  trace = null,
}) {
  const stats = { sprintsCreated: 0, sprintsSkipped: 0, tasksSprintLinked: 0, warnings: [] };
  const drafts = buildSprintDraftsFromSchedulePlan(container?.planning?.schedulePlan, {
    packId: String(packId || ''),
  });
  for (const draft of drafts) {
    let sprint = await Sprint.findOne({
      projectId,
      boardId: boardId || null,
      goal: new RegExp(`^\\[${escapeRegExp(draft.externalHint)}\\]`),
    });
    if (!sprint) {
      sprint = await Sprint.findOne({
        projectId,
        boardId: boardId || null,
        name: draft.name,
        status: 'planned',
      });
    }
    if (!sprint) {
      sprint = await Sprint.create({
        organizationId,
        projectId,
        boardId: boardId || null,
        name: draft.name,
        goal: `[${draft.externalHint}] ${draft.goal || ''}`.slice(0, 2000),
        startDate: draft.startDate ? new Date(draft.startDate) : null,
        endDate: draft.endDate ? new Date(draft.endDate) : null,
        status: 'planned',
        createdBy: userId,
        ...traceFields(trace),
      });
      stats.sprintsCreated += 1;
    } else {
      stats.sprintsSkipped += 1;
    }

    if (!draft.pbiIds.length) continue;
    const mongoIds = draft.pbiIds.map((bp) => blueprintIdMap[String(bp)]).filter(Boolean);
    const unresolved = draft.pbiIds.filter((bp) => !blueprintIdMap[String(bp)]);
    if (unresolved.length) {
      stats.warnings.push({ type: 'pbi_unmapped', sprint: draft.name, pbiIds: unresolved.slice(0, 20) });
    }
    if (!mongoIds.length) continue;
    const res = await Task.updateMany(
      {
        projectId,
        _id: { $in: mongoIds },
        isActive: true,
        $or: [{ sprintId: null }, { sprintId: { $exists: false } }],
      },
      { $set: { sprintId: sprint._id } }
    );
    stats.tasksSprintLinked += Number(res.modifiedCount || 0);
  }
  return stats;
}

/**
 * Dependency Analysis → DEPENDENCY PlanningArtifacts + Task.dependsOn (Execution Control W0).
 */
async function materializeGate2Dependencies({
  userId,
  organizationId,
  projectId,
  container,
  blueprintIdMap = {},
  trace = null,
}) {
  const stats = { dependenciesSeeded: 0, dependenciesSkipped: 0, taskDependsOnSynced: 0 };
  const drafts = buildDependencyDraftsFromContainer(container, { blueprintIdMap });
  for (const draft of drafts) {
    const r = await upsertPlanningDraft({
      organizationId,
      projectId,
      userId,
      kind: 'DEPENDENCY',
      draft,
      trace,
    });
    if (r.created) stats.dependenciesSeeded += 1;
    else stats.dependenciesSkipped += 1;
  }
  const { syncDependsOnFromEdges } = require('./executionControl.service');
  const edges = drafts
    .map((d) => d.structured)
    .filter((s) => s && s.predecessorTaskId && s.successorTaskId);
  const sync = await syncDependsOnFromEdges({ projectId, organizationId, edges });
  stats.taskDependsOnSynced = sync.updated;
  return stats;
}

/**
 * Risk Analysis → RISK PlanningArtifacts + one ProjectRisk (watching) per artifact.
 */
async function materializeGate2Risks({ userId, organizationId, projectId, container, trace = null }) {
  const ProjectRisk = require('../models/ProjectRisk');
  const { createOrUpdateRisk } = require('./executionControl.service');
  const stats = { risksSeeded: 0, risksSkipped: 0, executionRisksSeeded: 0 };
  for (const draft of buildRiskDraftsFromContainer(container)) {
    const r = await upsertPlanningDraft({
      organizationId,
      projectId,
      userId,
      kind: 'RISK',
      draft,
      trace,
    });
    if (r.created) stats.risksSeeded += 1;
    else stats.risksSkipped += 1;

    const seeded = await ProjectRisk.exists({ projectId, seedFromPlanningArtifactId: r.id });
    if (seeded) continue;
    await createOrUpdateRisk({
      organizationId,
      projectId,
      title: draft.title || draft.externalKey || 'Risk',
      description: draft.summary || '',
      createdBy: userId,
      seedFromPlanningArtifactId: r.id,
      contingency: {
        summary: draft.structured?.mitigation || draft.structured?.contingency || '',
        actions: [],
      },
      triggers: [
        { kind: 'confirm', conditionKey: 'manual_confirm', description: 'Confirm risk occurred' },
      ],
    });
    stats.executionRisksSeeded += 1;
  }
  return stats;
}

module.exports = {
  buildSprintDraftsFromSchedulePlan,
  buildDependencyDraftsFromContainer,
  buildRiskDraftsFromContainer,
  containerForMaterialize,
  materializeGate2Sprints,
  materializeGate2Dependencies,
  materializeGate2Risks,
  pickDependencyEdges,
  textOf,
};
