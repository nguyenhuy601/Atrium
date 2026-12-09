/**
 * Import RequirementPack FR tree → PlanningItems + board Tasks on create-from-pack.
 */

const { logger } = require('@enterprise/shared');
const { setUserProjectRoles } = require('./projectTeam.service');
const { isFrExecutionLeaf } = require('../utils/requirement/requirementFrLevel');
const { buildLeafAssigneeMap } = require('../utils/requirement/requirementPackWorkImport.utils');
const { importRequirementPackWorkItemsFast, importBlueprintWorkItemsFast } = require('../utils/requirement/requirementPackWorkImport.fast');
const {
  assertBlueprintReadyForProjectCreate,
  mapBlueprintTasksToImportPlan,
} = require('../utils/aiAnalysis/aiAnalysisBlueprintImport');
const { ensureAiAnalysisContainer } = require('../utils/aiAnalysis/aiAnalysisContainer');
const { isPhaseHowConfirmed } = require('../utils/aiAnalysis/phaseGate2');

const IMPORT_HOURS_RATIONALE = 'requirement_pack_import';

/**
 * @param {{
 *   userId: string,
 *   organizationId: string,
 *   pack: object,
 *   project: object,
 *   boardId: string,
 *   listId?: string,
 *   leafAssignments?: Array<{ externalId: string, userId?: string|null }>,
 * }} input
 */
async function importRequirementPackWorkItems(input) {
  const pack = input?.pack;
  // ensureAiAnalysisContainer migrates legacy jobs.projectPlan → phaseRuns.phase_how
  const container = ensureAiAnalysisContainer(pack?.aiAnalysis);
  if (isPhaseHowConfirmed(container) && (container.planning?.tasks || []).length) {
    const blueprintPlan = mapBlueprintTasksToImportPlan(container, {
      applyAssignees: input.applyAssignees !== false,
      taskIds: input.taskIds || null,
      useCases: pack?.useCases || [],
    });
    return importBlueprintWorkItemsFast({
      ...input,
      blueprintPlan,
    });
  }
  // Legacy FR→Task only when Gate2 phase_how not confirmed
  return importRequirementPackWorkItemsFast(input);
}

/**
 * Require Gate2 (phase_how confirmed) then import blueprint tasks.
 */
async function importBlueprintFromPack(input) {
  assertBlueprintReadyForProjectCreate(input.pack);
  const container = ensureAiAnalysisContainer(input.pack.aiAnalysis);
  const blueprintPlan = mapBlueprintTasksToImportPlan(container, {
    applyAssignees: input.applyAssignees !== false,
    taskIds: input.taskIds || null,
    useCases: input.pack?.useCases || [],
  });
  return importBlueprintWorkItemsFast({
    ...input,
    blueprintPlan,
  });
}

/**
 * Same members:manage gate setUserProjectRoles applies per call — resolved once per seed.
 */
async function actorMayManageMembers({ actorId, projectId, boardId }) {
  if (!actorId) return true;
  const { isProjectRbacEnabled, hasPermission } = require('../utils/project/projectPermissionMatrix');
  if (!isProjectRbacEnabled()) return true;
  const { resolveUserProjectPermissions } = require('./projectAccess.service');
  const resolved = await resolveUserProjectPermissions({
    userId: actorId,
    projectId,
    boardId: boardId || null,
  });
  return hasPermission(resolved.permissions, 'members:manage');
}

/**
 * Best-effort: add assignees as project members with suggested role keys.
 * @param {{ skipForecast?: boolean }} opts — caller recomputes forecast itself
 */
async function seedProjectMembersFromAssignees({
  userId,
  projectId,
  boardId,
  pack,
  leafAssignments = [],
  skipForecast = false,
}) {
  const container = ensureAiAnalysisContainer(pack?.aiAnalysis);
  const roleByUser = new Map();

  if (isPhaseHowConfirmed(container) && (container.resource?.assignments || []).length) {
    const roleByTask = new Map(
      (container.planning?.tasks || []).map((t) => [
        String(t.id),
        String(t.suggestedRoleKey || '')
          .trim()
          .toLowerCase() || 'developer',
      ])
    );
    for (const a of container.resource.assignments) {
      const uid = String(a?.userId || '').trim();
      if (!uid) continue;
      const roleKey = roleByTask.get(String(a.taskId)) || 'developer';
      if (!roleByUser.has(uid)) roleByUser.set(uid, new Set());
      roleByUser.get(uid).add(roleKey);
    }
  } else if (Array.isArray(leafAssignments) && leafAssignments.length) {
    // Request-body leaf overrides only — no legacy aiPlanning.overlay
    const assigneeMap = buildLeafAssigneeMap(leafAssignments, []);
    const frList = pack?.functionalRequirements || [];

    for (const row of frList) {
      const ext = String(row.externalId || '').trim();
      if (!ext || !isFrExecutionLeaf(row, frList)) continue;
      const uid = assigneeMap.get(ext);
      if (!uid) continue;
      const roleKey =
        String(row.suggestedRoleKey || '')
          .trim()
          .toLowerCase() || 'developer';
      if (!roleByUser.has(uid)) roleByUser.set(uid, new Set());
      roleByUser.get(uid).add(roleKey);
    }
  }

  if (!roleByUser.size) return { membersSeeded: 0 };

  const Project = require('../models/Project');
  const project = await Project.findById(projectId).select('organizationId title').lean();
  const orgId = project?.organizationId || null;

  let mayManage = false;
  try {
    mayManage = await actorMayManageMembers({ actorId: userId, projectId, boardId });
  } catch (err) {
    logger.warn('[requirement] seed members permission resolve failed: %s', err.message);
  }
  if (!mayManage) {
    logger.warn(
      '[requirement] seed members skipped: actor=%s lacks members:manage (users=%d)',
      String(userId),
      roleByUser.size
    );
  }

  let added = 0;
  if (mayManage) {
    const knownContext =
      boardId && orgId ? { projectId: String(projectId), organizationId: orgId, boardId } : null;
    for (const [uid, roles] of roleByUser.entries()) {
      try {
        await setUserProjectRoles({
          projectId,
          boardId,
          userId: uid,
          projectRoleKeys: [...roles],
          addedBy: userId,
          boardRole: 'editor',
          skipActorPermissionCheck: true,
          knownContext,
          knownProjectTitle: project?.title || null,
        });
        added += 1;
      } catch (err) {
        logger.warn('[requirement] seed member user=%s failed: %s', uid, err.message);
      }
    }
  }

  if (!skipForecast) {
    try {
      const { recomputeForecastForUsers } = require('./forecastCapacity.service');
      const userIds = [...roleByUser.keys()];
      if (orgId && userIds.length) {
        await recomputeForecastForUsers({ organizationId: orgId, userIds });
      }
    } catch {
      /* best-effort */
    }
  }
  return { membersSeeded: added };
}

module.exports = {
  IMPORT_HOURS_RATIONALE,
  importRequirementPackWorkItems,
  importBlueprintFromPack,
  seedProjectMembersFromAssignees,
};
