/**
 * Board job — Blueprint → Epic / Feature (PlanningItem) + Task cards, RA artifacts seed,
 * P3/P4 skeleton. Assignees and dates are left to their own jobs.
 */

const { logger } = require('@enterprise/shared');
const Task = require('../../../models/Task');
const PlanningItem = require('../../../models/PlanningItem');
const { importRequirementPackWorkItems } = require('../../requirementPackWorkImport.service');
const { seedPhase34FromPlan } = require('../../seedPhase34FromPlan.service');
const { jobError, loadBlueprintIdMap } = require('./promotionJobContext');

async function seedAnalysisArtifacts(ctx) {
  const { seedArtifactsFromRequirementPack, linkPackDocumentsToProject } = require('../../analysis.service');
  const out = { linkedDocumentCount: 0 };
  try {
    await seedArtifactsFromRequirementPack({
      userId: ctx.actorUserId,
      projectId: ctx.projectId,
      pack: ctx.snapshot,
    });
  } catch (err) {
    logger.warn('[promotion] analysis seed failed project=%s: %s', ctx.projectId, err.message);
  }
  try {
    const linked = await linkPackDocumentsToProject({
      organizationId: ctx.organizationId,
      packId: ctx.packId,
      projectId: ctx.projectId,
    });
    out.linkedDocumentCount = Number(linked?.modified || 0);
  } catch (err) {
    logger.warn('[promotion] link pack documents failed project=%s: %s', ctx.projectId, err.message);
  }
  return out;
}

/** A failed earlier attempt may have left a partial tree — remove it before re-importing. */
async function clearPartialImport(ctx) {
  const filter = { projectId: ctx.projectId, promotionId: ctx.promotion._id };
  const [cards, planning] = await Promise.all([Task.deleteMany(filter), PlanningItem.deleteMany(filter)]);
  return Number(cards.deletedCount || 0) + Number(planning.deletedCount || 0);
}

async function hasLegacyBlueprintRows(ctx) {
  return Task.exists({
    projectId: ctx.projectId,
    isActive: true,
    blueprintTaskId: { $nin: [null, ''] },
    promotionId: { $ne: ctx.promotion._id },
  });
}

async function runPhase34(ctx, blueprintIdMap) {
  try {
    const raw = await seedPhase34FromPlan({
      organizationId: ctx.organizationId,
      projectId: ctx.projectId,
      userId: ctx.actorUserId,
      pack: ctx.snapshot,
      blueprintIdMap,
    });
    return { testCasesCreated: Number(raw?.testCases?.created || 0) };
  } catch (err) {
    logger.warn('[promotion] phase34 seed failed project=%s: %s', ctx.projectId, err.message);
    return { testCasesCreated: 0 };
  }
}

async function runBoardJob(ctx) {
  if (!ctx.boardId) {
    throw jobError('Project chưa có board mặc định để import work items', 'PROMOTE_BOARD_REQUIRED');
  }
  const analysis = await seedAnalysisArtifacts(ctx);
  if (ctx.options.importWorkItems === false) {
    return { planningItems: 0, cards: 0, ...analysis, importSkipped: true };
  }

  if (await hasLegacyBlueprintRows(ctx)) {
    return { planningItems: 0, cards: 0, reusedExisting: true, ...analysis };
  }

  const cleared = await clearPartialImport(ctx);
  const imported = await importRequirementPackWorkItems({
    userId: ctx.actorUserId,
    organizationId: ctx.organizationId,
    pack: ctx.snapshot,
    project: ctx.project,
    boardId: ctx.boardId,
    leafAssignments: [],
    applyAssignees: false,
    applySchedule: false,
    taskIds: ctx.options.taskIds || null,
    trace: ctx.trace,
  });
  const failed = Number(imported?.failedCount || 0);
  if (failed) {
    throw jobError(`Import board thiếu ${failed} mục`, 'PROMOTION_BOARD_PARTIAL');
  }
  const phase34 = await runPhase34(ctx, imported?.blueprintIdMap || (await loadBlueprintIdMap(ctx)));
  return {
    planningItems: Number(imported?.planningItems || 0),
    cards: Number(imported?.cards || 0),
    clearedPartial: cleared,
    ...analysis,
    ...phase34,
  };
}

module.exports = { runBoardJob };
