/**
 * Fast FR / blueprint → work import for create-from-pack and Gate2 promote.
 * Single auth setup, rows planned in memory (bulkPlan), one insertMany per WBS depth.
 */

const mongoose = require('../../db');
const { logger } = require('@enterprise/shared');
const TaskBoard = require('../../models/TaskBoard');
const TaskBoardList = require('../../models/TaskBoardList');
const PlanningItem = require('../../models/PlanningItem');
const Task = require('../../models/Task');
const Project = require('../../models/Project');
const TaskBoardMember = require('../../models/TaskBoardMember');
const ProjectMembership = require('../../models/ProjectMembership');
const TaskActivityLog = require('../../models/TaskActivityLog');
const { DEFAULT_PROJECT_ROLE_KEYS } = require('@enterprise/shared/config/roleTaxonomy');
const { assertProjectWritable } = require('../project/projectCloseGate');
const { isProjectRbacEnabled, hasPermission } = require('../project/projectPermissionMatrix');
const { resolveUserProjectPermissions } = require('../../services/projectAccess.service');
const { ensureProjectMembership } = require('../../services/projectTeam.service');
const {
  loadWorkTypeConfigForProject,
  resolveCardWorkType,
  assertChildUnderParentType,
} = require('../../services/workTypeNest.service');
const { assertNestByDepth } = require('../project/workTypeConfig');
const { normalizeIssueType } = require('../project/projectIssueTypePerms');
const { normalizePlanningStatus, normalizePlanningPriority } = require('../work/planningItemTypes');
const { syncPrimaryAssignment } = require('../task/taskAssignments');
const { normalizeEstimateHours: normalizeHoursEstimate } = require('../../services/hoursCapacityGuard.service');
const {
  planBlueprintImport,
  planFrImport,
  partitionWaveByFailedAncestors,
} = require('./requirementPackWorkImport.bulkPlan');

const { toImportTaskDate } = require('./importTaskDate');

const IMPORT_HOURS_RATIONALE = 'requirement_pack_import';
const LARGE_PACK_WARN_ROWS = 200;

function parseOid(raw) {
  const s = String(raw || '').trim();
  if (!s || !mongoose.Types.ObjectId.isValid(s)) return null;
  return new mongoose.Types.ObjectId(s);
}

async function resolveDefaultTodoList(boardId) {
  let list = await TaskBoardList.findOne({
    boardId,
    isArchived: false,
    isDefault: true,
  }).lean();
  if (!list) {
    list = await TaskBoardList.findOne({
      boardId,
      isArchived: false,
      statusKey: 'todo',
    }).lean();
  }
  if (!list) {
    list = await TaskBoardList.findOne({ boardId, isArchived: false }).sort({ order: 1 }).lean();
  }
  return list;
}

async function legacyCanCreateCards(userId, board) {
  if (String(board.createdBy) === String(userId)) return true;
  const userOid = parseOid(userId);
  if (!userOid) return false;
  const member = await TaskBoardMember.findOne({ boardId: board._id, userId: userOid })
    .select('canEdit role')
    .lean();
  if (member) {
    return Boolean(member.canEdit) || member.role === 'owner' || member.role === 'editor';
  }
  if (board.projectId) {
    const pm = await ProjectMembership.findOne({ projectId: board.projectId, userId: userOid }).lean();
    if (pm) return true;
  }
  return false;
}

/**
 * Board viewer + project developer membership for every distinct assignee (set-based reads).
 */
async function ensureAssigneesBoardAccess({ board, assigneeIds, actorId }) {
  const oids = [...new Set([...(assigneeIds || [])].map(String))].map(parseOid).filter(Boolean);
  if (!board?._id || !oids.length) return;
  const boardId = board._id;
  const projectId = board.projectId || null;

  try {
    const existing = await TaskBoardMember.find({ boardId, userId: { $in: oids } })
      .select('userId')
      .lean();
    const have = new Set(existing.map((m) => String(m.userId)));
    const missing = oids.filter((oid) => !have.has(String(oid)));
    if (missing.length) {
      await TaskBoardMember.insertMany(
        missing.map((userId) => ({
          boardId,
          userId,
          role: 'viewer',
          canView: true,
          canEdit: false,
          addedBy: actorId,
        })),
        { ordered: false }
      );
    }
  } catch (err) {
    logger.warn('[requirement] ensure assignee board access failed: %s', err.message);
  }

  let haveMembership = new Set();
  try {
    const rows = await ProjectMembership.find(
      projectId ? { projectId, userId: { $in: oids } } : { boardId, userId: { $in: oids } }
    )
      .select('userId')
      .lean();
    haveMembership = new Set(rows.map((r) => String(r.userId)));
  } catch (err) {
    logger.warn('[requirement] ensure assignee project membership lookup failed: %s', err.message);
  }
  for (const oid of oids) {
    if (haveMembership.has(String(oid))) continue;
    try {
      await ensureProjectMembership({
        boardId,
        projectId: projectId || undefined,
        userId: String(oid),
        projectRoleKey: DEFAULT_PROJECT_ROLE_KEYS.DEVELOPER,
        addedBy: actorId,
      });
    } catch (err) {
      logger.warn('[requirement] ensure assignee project membership failed: %s', err.message);
    }
  }
}

async function logPackImportActivity({
  organizationId,
  projectId,
  boardId,
  actorId,
  title,
  payload,
}) {
  try {
    await TaskActivityLog.create({
      organizationId,
      projectId,
      boardId,
      taskId: null,
      actorId,
      type: 'project.work_imported',
      title: String(title || '').slice(0, 500),
      payload,
    });
  } catch (err) {
    logger.warn('[requirement] import activity log failed: %s', err.message);
  }
}

async function assertBoardCreateAccess({ userId, board }) {
  if (!board || !board.isActive) {
    const err = new Error('Board không hợp lệ');
    err.statusCode = 404;
    throw err;
  }
  if (isProjectRbacEnabled() && board.projectId) {
    const resolved = await resolveUserProjectPermissions({
      userId,
      projectId: board.projectId,
      boardId: board._id,
    });
    if (
      !hasPermission(resolved.permissions, 'task:create') &&
      !hasPermission(resolved.permissions, 'story:create') &&
      !hasPermission(resolved.permissions, 'bug:create')
    ) {
      const err = new Error('Không có quyền tạo thẻ');
      err.statusCode = 403;
      throw err;
    }
    const project = await Project.findById(board.projectId).lean();
    if (project) await assertProjectWritable(project);
    return board;
  }
  if (!(await legacyCanCreateCards(userId, board))) {
    const err = new Error('Không có quyền tạo thẻ');
    err.statusCode = 403;
    throw err;
  }
  if (board.projectId) {
    await assertProjectWritable(await Project.findById(board.projectId).lean());
  }
  return board;
}

async function preparePackImportContext({ userId, boardId, listId, projectId }) {
  const board = await TaskBoard.findById(boardId).lean();
  await assertBoardCreateAccess({ userId, board });

  const list =
    listId
      ? await TaskBoardList.findOne({ _id: listId, boardId, isArchived: false }).lean()
      : await resolveDefaultTodoList(boardId);
  if (!list) {
    const err = new Error('Board không có list để tạo thẻ');
    err.statusCode = 422;
    throw err;
  }

  const project = await Project.findById(projectId).lean();
  if (!project) {
    const err = new Error('Project không tồn tại');
    err.statusCode = 404;
    throw err;
  }

  const workTypeCfg = await loadWorkTypeConfigForProject(projectId);
  const lastCard = await Task.findOne({ boardId, isActive: true }).sort({ position: -1 }).lean();
  const planningSortByType = { epic: 0, feature: 0 };
  const assigneeIds = new Set();

  return {
    board,
    list,
    project,
    workTypeCfg,
    planningSortByType,
    nextCardPosition: Number(lastCard?.position) || 0,
    assigneeIds,
  };
}

function nestValidators(ctx) {
  return {
    validatePlanningNest(itemType, parentPlanningMeta) {
      if (!parentPlanningMeta || itemType !== 'feature') return;
      const parentType = String(parentPlanningMeta.planningType || 'epic');
      const check = assertNestByDepth(itemType, parentType, ctx.workTypeCfg);
      if (!check.ok) {
        const err = new Error(check.message || 'Planning nest denied');
        err.statusCode = 400;
        throw err;
      }
    },
    validateCardNest({ issueType, parentTaskMeta, featureId }) {
      const childCard = { issueType: normalizeIssueType(issueType) };
      if (parentTaskMeta) {
        const parentCard = { issueType: parentTaskMeta.issueType || 'task' };
        const childType = resolveCardWorkType(childCard, parentCard);
        const parentType = resolveCardWorkType(parentCard, null);
        assertChildUnderParentType(childType, parentType, ctx.workTypeCfg);
        return;
      }
      if (featureId) {
        const childType = resolveCardWorkType(childCard, null);
        assertChildUnderParentType(childType, 'feature', ctx.workTypeCfg);
      }
    },
  };
}

function buildPlanningDoc(ctx, userId, entry) {
  const assigneeOid = parseOid(entry.assigneeId);
  const startDate = toImportTaskDate(entry.startDate);
  const dueDate = toImportTaskDate(entry.dueDate);
  return {
    _id: entry.id,
    organizationId: ctx.project.organizationId,
    projectId: ctx.project._id,
    type: entry.planningType,
    title: String(entry.title || '').trim().slice(0, 240),
    description: String(entry.description || '').trim().slice(0, 4000),
    parentId: parseOid(entry.parentId),
    status: normalizePlanningStatus(),
    priority: normalizePlanningPriority(),
    sortOrder: entry.sortOrder,
    createdBy: userId,
    ...(assigneeOid ? { assigneeId: assigneeOid } : {}),
    ...(startDate ? { startDate } : {}),
    ...(dueDate ? { dueDate } : {}),
    ...(entry.blueprintTaskId
      ? { blueprintTaskId: String(entry.blueprintTaskId).trim().slice(0, 120) }
      : {}),
    ...traceDocFields(ctx.trace),
  };
}

/** Promotion lineage stamped on every doc of one Gate 2 promotion. */
function traceDocFields(trace) {
  if (!trace?.promotionId) return {};
  return {
    promotionId: parseOid(trace.promotionId),
    sourcePackId: parseOid(trace.sourcePackId),
    sourcePackHash: String(trace.sourcePackHash || '').slice(0, 64),
  };
}

function buildCardDoc(ctx, userId, entry) {
  const estimateHours =
    entry.estimateHours != null && Number.isFinite(Number(entry.estimateHours))
      ? normalizeHoursEstimate(entry.estimateHours)
      : null;
  const assigneeOid = parseOid(entry.assigneeId);
  const synced = syncPrimaryAssignment(assigneeOid ? String(assigneeOid) : null, []);
  const description = String(entry.description || '').trim();
  return {
    _id: entry.id,
    boardId: ctx.board._id,
    listId: ctx.list._id,
    projectId: ctx.board.projectId || null,
    parentTaskId: parseOid(entry.parentTaskId),
    organizationId: ctx.board.organizationId,
    teamId: null,
    departmentId: null,
    divisionId: null,
    title: String(entry.title || '').trim(),
    summary: description.slice(0, 500),
    description: description.slice(0, 12000),
    assigneeId: synced.assigneeId || null,
    assignments: synced.assignments,
    createdBy: userId,
    priority: 'medium',
    estimateHours,
    startDate: toImportTaskDate(entry.startDate),
    dueDate: toImportTaskDate(entry.dueDate),
    position: entry.position,
    epicId: parseOid(entry.epicId),
    featureId: parseOid(entry.featureId),
    issueType: normalizeIssueType(entry.issueType),
    sourceFrKey: String(entry.sourceFrKey || '').trim().slice(0, 120),
    sourceUcKey: String(entry.sourceUcKey || '').trim().slice(0, 120),
    blueprintTaskId: String(entry.blueprintTaskId || '').trim().slice(0, 120),
    ...traceDocFields(ctx.trace),
    aiGenerated: true,
    isActive: true,
    status: 'todo',
  };
}

/** @returns {Promise<Set<string>>} ids actually persisted */
async function insertDocs(Model, docs) {
  if (!docs.length) return new Set();
  try {
    const inserted = await Model.insertMany(docs, { ordered: false });
    return new Set(inserted.map((d) => String(d._id)));
  } catch (err) {
    logger.warn('[requirement] import insertMany %s partial: %s', Model.modelName, err.message);
    const rows = await Model.find({ _id: { $in: docs.map((d) => d._id) } })
      .select('_id')
      .lean();
    return new Set(rows.map((r) => String(r._id)));
  }
}

/**
 * Persist a bulkPlan wave by wave. Entries under a failed ancestor are not written.
 * Task / PlanningItem have no save middleware and this path emits no analytics, so
 * insertMany keeps the same side effects as the former per-row create.
 * @returns {Promise<{ insertedKeys: Set<string>, failed: Array<object> }>}
 */
async function persistPlanWaves(ctx, userId, plan) {
  const insertedKeys = new Set();
  const failedKeys = new Set();
  const failed = [];

  for (const wave of plan.waves) {
    const { ready, dropped } = partitionWaveByFailedAncestors(wave, failedKeys);
    for (const entry of dropped) failed.push({ entry, message: 'parent_insert_failed' });

    const planningEntries = ready.filter((e) => e.kind === 'planning');
    const cardEntries = ready.filter((e) => e.kind === 'task');
    const [okPlanning, okCards] = await Promise.all([
      insertDocs(
        PlanningItem,
        planningEntries.map((e) => buildPlanningDoc(ctx, userId, e))
      ),
      insertDocs(
        Task,
        cardEntries.map((e) => buildCardDoc(ctx, userId, e))
      ),
    ]);

    for (const entry of ready) {
      const okSet = entry.kind === 'planning' ? okPlanning : okCards;
      if (okSet.has(String(entry.id))) {
        insertedKeys.add(entry.key);
      } else {
        failedKeys.add(entry.key);
        failed.push({ entry, message: 'insert_failed' });
      }
    }
  }
  return { insertedKeys, failed };
}

function countInserted(plan, insertedKeys) {
  const out = { planningItems: 0, cards: 0, assigned: 0 };
  for (const entry of plan.entries) {
    if (!insertedKeys.has(entry.key)) continue;
    if (entry.kind === 'planning') out.planningItems += 1;
    else out.cards += 1;
    if (parseOid(entry.assigneeId)) out.assigned += 1;
  }
  return out;
}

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
async function importRequirementPackWorkItemsFast(input) {
  const startMs = Date.now();
  const {
    userId,
    pack,
    project,
    boardId,
    listId,
    leafAssignments = [],
  } = input;

  const projectId = String(project?._id || project?.projectId || '').trim();
  const boardIdStr = String(boardId || project?.defaultBoardId || '').trim();
  if (!projectId || !boardIdStr) {
    const err = new Error('projectId và boardId bắt buộc để import work');
    err.statusCode = 400;
    throw err;
  }

  const frList = pack?.functionalRequirements || [];
  if (frList.length > LARGE_PACK_WARN_ROWS) {
    logger.warn(
      '[requirement] import work large pack rows=%d pack=%s',
      frList.length,
      String(pack?._id || '')
    );
  }

  const ctx = await preparePackImportContext({
    userId,
    boardId: boardIdStr,
    listId,
    projectId,
  });

  const plan = planFrImport(frList, {
    ...nestValidators(ctx),
    leafAssignments,
    nextCardPosition: ctx.nextCardPosition,
    planningSortByType: ctx.planningSortByType,
  });

  await ensureAssigneesBoardAccess({
    board: ctx.board,
    assigneeIds: plan.assigneeIds,
    actorId: userId,
  });

  const { insertedKeys, failed } = await persistPlanWaves(ctx, userId, plan);
  const counts = countInserted(plan, insertedKeys);
  const warnings = [
    ...plan.warnings,
    ...failed.map(({ entry, message }) => `FR ${entry.key}: ${message}`),
  ];
  for (const msg of warnings) logger.warn('[requirement] import work skip: %s', msg);

  const stats = {
    planningItems: counts.planningItems,
    cards: counts.cards,
    assigned: counts.assigned,
    skipped: plan.skipped + failed.length,
    warnings,
    durationMs: Date.now() - startMs,
  };
  logger.info(
    '[requirement] import work fast pack=%s planning=%d cards=%d assigned=%d skipped=%d ms=%d',
    String(pack?._id || ''),
    stats.planningItems,
    stats.cards,
    stats.assigned,
    stats.skipped,
    stats.durationMs
  );

  await logPackImportActivity({
    organizationId: ctx.project.organizationId,
    projectId: ctx.project._id,
    boardId: ctx.board._id,
    actorId: userId,
    title: `Import ${stats.cards} work items từ requirement pack`,
    payload: {
      packId: String(pack?._id || ''),
      planningItems: stats.planningItems,
      cards: stats.cards,
      assigned: stats.assigned,
      skipped: stats.skipped,
      durationMs: stats.durationMs,
    },
  });

  return stats;
}

/**
 * W9 — import Blueprint HOW tasks onto board with WBS hierarchy:
 * epic/feature → PlanningItem; story/task → Task cards (epicId/featureId/parentTaskId).
 * @param {{
 *   userId: string,
 *   pack: object,
 *   project: object,
 *   boardId: string,
 *   listId?: string,
 *   blueprintPlan: { rows: Array },
 * }} input
 */
async function importBlueprintWorkItemsFast(input) {
  const startMs = Date.now();
  const { userId, pack, project, boardId, listId, blueprintPlan, trace = null } = input;
  const projectId = String(project?._id || project?.projectId || '').trim();
  const boardIdStr = String(boardId || project?.defaultBoardId || '').trim();
  if (!projectId || !boardIdStr) {
    const err = new Error('projectId và boardId bắt buộc để import blueprint');
    err.statusCode = 400;
    throw err;
  }

  const rows = Array.isArray(blueprintPlan?.rows) ? blueprintPlan.rows : [];
  const ctx = await preparePackImportContext({
    userId,
    boardId: boardIdStr,
    listId,
    projectId,
  });
  ctx.trace = trace;

  const plan = planBlueprintImport(rows, {
    ...nestValidators(ctx),
    nextCardPosition: ctx.nextCardPosition,
    planningSortByType: ctx.planningSortByType,
  });

  await ensureAssigneesBoardAccess({
    board: ctx.board,
    assigneeIds: plan.assigneeIds,
    actorId: userId,
  });

  const { insertedKeys, failed } = await persistPlanWaves(ctx, userId, plan);
  const counts = countInserted(plan, insertedKeys);
  const warnings = [
    ...plan.warnings,
    ...failed.map(({ entry, message }) => ({
      blueprintTaskId: entry.key,
      level: entry.kind === 'planning' ? entry.planningType : entry.issueType,
      message,
    })),
  ];
  for (const w of warnings) {
    logger.warn('[requirement] import blueprint skip %s: %s', w.blueprintTaskId, w.message);
  }

  const stats = {
    planningItems: counts.planningItems,
    cards: counts.cards,
    assigned: counts.assigned,
    skipped: plan.skipped + failed.length,
    failedCount: failed.length,
    warnings,
    durationMs: Date.now() - startMs,
    source: 'blueprint',
  };
  logger.info(
    '[requirement] import blueprint pack=%s planning=%d cards=%d assigned=%d skipped=%d ms=%d',
    String(pack?._id || ''),
    stats.planningItems,
    stats.cards,
    stats.assigned,
    stats.skipped,
    stats.durationMs
  );

  await logPackImportActivity({
    organizationId: ctx.project.organizationId,
    projectId: ctx.project._id,
    boardId: ctx.board._id,
    actorId: userId,
    title: `Import ${stats.cards} blueprint tasks (${stats.planningItems} planning)`,
    payload: {
      packId: String(pack?._id || ''),
      source: 'blueprint',
      planningItems: stats.planningItems,
      cards: stats.cards,
      assigned: stats.assigned,
      skipped: stats.skipped,
      durationMs: stats.durationMs,
    },
  });

  // blueprintId → Mongo id (task or planning) for Gate2 sprint/dep materialize
  const blueprintIdMap = {};
  for (const [bpId, ref] of plan.idMap.entries()) {
    if (ref?.id && insertedKeys.has(bpId)) blueprintIdMap[String(bpId)] = String(ref.id);
  }
  stats.blueprintIdMap = blueprintIdMap;

  return stats;
}

module.exports = {
  IMPORT_HOURS_RATIONALE,
  LARGE_PACK_WARN_ROWS,
  importRequirementPackWorkItemsFast,
  importBlueprintWorkItemsFast,
  preparePackImportContext,
};
