/**
 * Shared inputs for promotion materializers — built from the frozen snapshot only.
 */

const Project = require('../../../models/Project');
const Task = require('../../../models/Task');
const PlanningItem = require('../../../models/PlanningItem');
const { containerForMaterialize } = require('../../gate2PromoteMaterialize.service');

function jobError(message, errorCode) {
  const err = new Error(message);
  err.errorCode = errorCode;
  return err;
}

async function buildPromotionJobContext(promotion) {
  const project = await Project.findById(promotion.projectId).lean();
  if (!project || project.isArchived) {
    throw jobError('Project không tồn tại hoặc đã lưu trữ', 'PROMOTION_PROJECT_MISSING');
  }
  return {
    promotion,
    project,
    snapshot: promotion.snapshot,
    container: containerForMaterialize(promotion.snapshot),
    options: promotion.options || {},
    actorUserId: String(promotion.actorUserId),
    organizationId: String(promotion.organizationId),
    projectId: String(promotion.projectId),
    packId: String(promotion.packId),
    boardId: promotion.boardId ? String(promotion.boardId) : null,
    trace: {
      promotionId: promotion._id,
      sourcePackId: promotion.packId,
      sourcePackHash: promotion.packContentHash,
    },
  };
}

/**
 * Execution entities this promotion's jobs patch. Heal promotions target the legacy
 * (pre-promotion) blueprint rows of the project.
 */
function promotedRowsFilter(ctx) {
  const base = { projectId: ctx.projectId, isActive: true, blueprintTaskId: { $nin: [null, ''] } };
  if (ctx.promotion.source === 'heal') return base;
  return { ...base, promotionId: ctx.promotion._id };
}

/** blueprintTaskId → Mongo id (cards override planning items with the same id). */
async function loadBlueprintIdMap(ctx) {
  const filter = promotedRowsFilter(ctx);
  const [planning, cards] = await Promise.all([
    PlanningItem.find(filter).select('_id blueprintTaskId').lean(),
    Task.find(filter).select('_id blueprintTaskId').lean(),
  ]);
  const map = {};
  for (const row of [...planning, ...cards]) {
    const bp = String(row.blueprintTaskId || '').trim();
    if (bp) map[bp] = String(row._id);
  }
  return map;
}

module.exports = {
  jobError,
  buildPromotionJobContext,
  promotedRowsFilter,
  loadBlueprintIdMap,
};
