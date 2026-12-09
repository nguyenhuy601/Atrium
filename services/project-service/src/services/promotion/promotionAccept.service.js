/**
 * Gate 2 promote — synchronous part (Part A). No AI, no re-analysis:
 * phase_how gate → permission → pack validity → Promotion record + frozen snapshot →
 * phase transition → outbox (one transaction) → respond. Materialization runs in jobs.
 */

const { logger } = require('@enterprise/shared');
const Project = require('../../models/Project');
const RequirementPack = require('../../models/RequirementPack');
const TaskBoard = require('../../models/TaskBoard');
const Task = require('../../models/Task');
const ProjectPromotion = require('../../models/ProjectPromotion');
const {
  assertGate2ProjectPlanConfirmed,
} = require('../../utils/tools/assertGate2ProjectPlanConfirmed');
const {
  assertGate2FeasibilityOrOverride,
} = require('../../utils/tools/assertGate2FeasibilityOrOverride');
const { attachPlanningReadiness } = require('../../utils/requirement/requirementPlanningReadiness');
const { isPhaseHowConfirmed } = require('../../utils/aiAnalysis/phaseGate2');
const { buildPromotionSnapshot } = require('../../utils/promotion/promotionSnapshot');
const {
  PROMOTION_JOB_KEYS,
  PROMOTED_PROJECT_STATUSES,
  buildInitialJobs,
  toPromotionSlim,
} = require('../../utils/promotion/promotionJobGraph');
const { assertRequirementPermission } = require('../requirementAccess.service');
const { runInTransaction, enqueueReadyJobs, requeueFailedJobs } = require('./promotionStore.service');
const { emitPromotionUpdate } = require('./promotionRealtime.service');
const { invalidateResolveCacheForProject } = require('../projectAccess.service');

const HEAL_JOB_KEYS = Object.freeze(['assignment']);

function httpError(message, statusCode, errorCode) {
  const err = new Error(message);
  err.statusCode = statusCode;
  if (errorCode) err.errorCode = errorCode;
  return err;
}

function sanitizeJobKeys(keys) {
  const allowed = new Set(PROMOTION_JOB_KEYS);
  return (Array.isArray(keys) ? keys : []).map((k) => String(k || '').trim()).filter((k) => allowed.has(k));
}

function defaultIdempotencyKey(packId) {
  return `gate2-phase2:${String(packId)}`;
}

/**
 * Org create-project OR Gate2 PO (planning:po_review) when HOW already confirmed.
 * Avoids false 403 for Product Owner who may activate delivery after Gate2.
 */
async function assertMayPromoteGate2Pack({
  userId,
  organizationId,
  pack,
  skipCreateProjectPermission = false,
} = {}) {
  if (skipCreateProjectPermission) return { via: 'trusted_gate2_po_approve' };

  try {
    await assertRequirementPermission({
      userId,
      organizationId,
      permission: 'requirement:create-project',
    });
    return { via: 'requirement:create-project' };
  } catch (createErr) {
    if (Number(createErr?.statusCode) !== 403) throw createErr;

    const projectId = pack?.projectId ? String(pack.projectId) : '';
    if (!projectId || !isPhaseHowConfirmed(pack?.aiAnalysis || pack)) {
      throw createErr;
    }

    const { resolveUserProjectPermissions } = require('../projectAccess.service');
    const { hasPermission } = require('../../utils/project/projectPermissionMatrix');
    const resolved = await resolveUserProjectPermissions({ userId, projectId });
    if (hasPermission(resolved.permissions, 'planning:po_review')) {
      return { via: 'planning:po_review' };
    }
    throw createErr;
  }
}

async function applyFeasibilityOverride({ pack, userId, packId, forceApprove, overrideReason }) {
  const gate = assertGate2FeasibilityOrOverride({
    pack: pack.toObject(),
    forceApprove,
    overrideReason,
  });
  if (!gate.override) return;
  const shell = pack.aiAnalysis && typeof pack.aiAnalysis === 'object' ? { ...pack.aiAnalysis } : {};
  shell.gate2Override = {
    forceApprove: true,
    reason: gate.override.reason,
    missingFeasibility: Boolean(gate.override.missingFeasibility),
    failures: gate.override.failures || null,
    by: userId,
    at: new Date().toISOString(),
  };
  pack.aiAnalysis = shell;
  pack.markModified('aiAnalysis');
  logger.warn('[promotion] Gate2 feasibility forceApprove pack=%s user=%s', String(packId), String(userId));
  await pack.save();
}

async function resolveBoardId(project) {
  if (project.defaultBoardId) return String(project.defaultBoardId);
  const board = await TaskBoard.findOne({ projectId: project._id, isActive: { $ne: false } })
    .select('_id')
    .sort({ createdAt: 1 })
    .lean();
  return board?._id ? String(board._id) : '';
}

/**
 * Promoted before async promotion existed: lifecycle already past Phase 1 AND the board was
 * materialized. A project moved to development by hand (no blueprint rows) still gets a full promote.
 */
async function isLegacyPromotedProject(project) {
  if (!PROMOTED_PROJECT_STATUSES.has(project.status)) return false;
  const hasBlueprintRows = await Task.exists({
    projectId: project._id,
    isActive: true,
    blueprintTaskId: { $nin: [null, ''] },
  });
  return Boolean(hasBlueprintRows);
}

function toProjectSlim(project) {
  return {
    _id: String(project._id),
    organizationId: project.organizationId ? String(project.organizationId) : null,
    title: project.title || '',
    status: project.status,
    deliveryPhase: project.deliveryPhase || null,
    defaultBoardId: project.defaultBoardId ? String(project.defaultBoardId) : null,
  };
}

async function buildAcceptResponse({ promotion, packId, projectId, idempotentReplay }) {
  const [pack, project] = await Promise.all([
    RequirementPack.findById(packId).lean(),
    Project.findById(projectId).select('_id organizationId title status deliveryPhase defaultBoardId').lean(),
  ]);
  return {
    accepted: true,
    promoted: true,
    idempotentReplay,
    project: project ? toProjectSlim(project) : { _id: String(projectId) },
    pack: pack ? attachPlanningReadiness(pack) : null,
    promotion: toPromotionSlim(promotion),
  };
}

/** Replay: same key → same promotion; failed jobs are re-queued (retry per job). */
async function replayPromotion(existing, retryJobKeys = []) {
  const requeued = await requeueFailedJobs(existing._id, sanitizeJobKeys(retryJobKeys));
  const promotion = await ProjectPromotion.findById(existing._id).select('-snapshot').lean();
  if (requeued.length) await emitPromotionUpdate(promotion);
  return buildAcceptResponse({
    promotion,
    packId: existing.packId,
    projectId: existing.projectId,
    idempotentReplay: true,
  });
}

async function createPromotion({
  pack,
  project,
  userId,
  organizationId,
  boardId,
  idempotencyKey,
  source,
  jobKeys,
  options,
}) {
  const { snapshot, packContentHash, packVersion } = buildPromotionSnapshot(pack);
  const promotion = await runInTransaction(async (session) => {
    const [doc] = await ProjectPromotion.create(
      [
        {
          organizationId,
          projectId: project._id,
          packId: pack._id,
          boardId: boardId || null,
          actorUserId: userId,
          idempotencyKey,
          source,
          packVersion,
          packContentHash,
          snapshot,
          options,
          status: 'accepted',
          jobs: buildInitialJobs(jobKeys),
        },
      ],
      { session }
    );

    const projectSet = { status: 'in_development', deliveryPhase: 'development' };
    if (boardId && !project.defaultBoardId) projectSet.defaultBoardId = boardId;
    if (source === 'promote') {
      await Project.updateOne({ _id: project._id }, { $set: projectSet }, { session });
    }

    const packSet = {
      'aiAnalysis.gate2Promote': {
        promotionId: String(doc._id),
        idempotencyKey,
        projectId: String(project._id),
        packContentHash,
        packVersion,
        source,
        promotedAt: new Date().toISOString(),
      },
    };
    if (pack.status === 'approved') packSet.status = 'project_linked';
    await RequirementPack.updateOne({ _id: pack._id }, { $set: packSet }, { session });

    await enqueueReadyJobs(doc._id, { session });
    return doc;
  });
  // Hub GET / permission caches still hold the Phase 1 lifecycle — the client refetches right after.
  invalidateResolveCacheForProject(project._id);
  return ProjectPromotion.findById(promotion._id).select('-snapshot').lean();
}

/**
 * @returns {Promise<object>} 202 body: { accepted, promoted, idempotentReplay, project, pack, promotion }
 */
async function acceptGate2Promotion({
  userId,
  organizationId,
  packId,
  importWorkItems = true,
  taskIds = null,
  idempotencyKey = null,
  retryJobKeys = [],
  forceApprove = false,
  overrideReason = '',
  skipCreateProjectPermission = false,
} = {}) {
  const pack = await RequirementPack.findOne({ _id: packId, organizationId, isActive: true });
  if (!pack) throw httpError('Requirement pack không tồn tại', 404);

  assertGate2ProjectPlanConfirmed(pack.toObject());
  await assertMayPromoteGate2Pack({ userId, organizationId, pack, skipCreateProjectPermission });
  if (pack.status !== 'approved' && pack.status !== 'project_linked') {
    throw httpError('Pack phải approved (Gate 1) trước khi promote', 409, 'REQ_INVALID_STATUS_TRANSITION');
  }
  if (!pack.projectId) {
    throw httpError('Pack chưa gắn Project draft — dùng create-project legacy', 409, 'REQ_PACK_NO_DRAFT_PROJECT');
  }
  const project = await Project.findOne({
    _id: pack.projectId,
    organizationId,
    isArchived: { $ne: true },
  }).lean();
  if (!project) throw httpError('Project draft không tồn tại', 404);

  const key = String(idempotencyKey || '').trim() || defaultIdempotencyKey(packId);
  const existing = await ProjectPromotion.findOne({ packId: pack._id, idempotencyKey: key })
    .select('_id packId projectId')
    .lean();
  if (existing) return replayPromotion(existing, retryJobKeys);

  const isHeal = await isLegacyPromotedProject(project);
  if (isHeal && (await ProjectPromotion.exists({ projectId: project._id, source: 'promote' }))) {
    throw httpError('Dự án đã được promote', 409, 'PROMOTION_ALREADY_EXISTS');
  }

  if (!isHeal) {
    await applyFeasibilityOverride({ pack, userId, packId, forceApprove, overrideReason });
  }

  const boardId = await resolveBoardId(project);
  if (!isHeal && importWorkItems && !boardId) {
    throw httpError('Project chưa có board mặc định để import work items', 409, 'PROMOTE_BOARD_REQUIRED');
  }

  let promotion;
  try {
    promotion = await createPromotion({
      pack,
      project,
      userId,
      organizationId,
      boardId,
      idempotencyKey: key,
      source: isHeal ? 'heal' : 'promote',
      jobKeys: isHeal ? HEAL_JOB_KEYS : undefined,
      options: { importWorkItems: importWorkItems !== false, taskIds: taskIds || null },
    });
  } catch (err) {
    if (err?.code !== 11000) throw err;
    const raced = await ProjectPromotion.findOne({ packId: pack._id, idempotencyKey: key })
      .select('_id packId projectId')
      .lean();
    if (!raced) throw err;
    return replayPromotion(raced, retryJobKeys);
  }

  logger.info(
    '[promotion] accepted promotion=%s project=%s source=%s',
    String(promotion._id),
    String(project._id),
    promotion.source
  );
  await emitPromotionUpdate(promotion);
  return buildAcceptResponse({
    promotion,
    packId: pack._id,
    projectId: project._id,
    idempotentReplay: false,
  });
}

module.exports = {
  acceptGate2Promotion,
  assertMayPromoteGate2Pack,
  defaultIdempotencyKey,
};
