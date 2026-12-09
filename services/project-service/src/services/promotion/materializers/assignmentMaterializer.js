/**
 * Assignment job — Resource Assignments → card / planning assignees + project members.
 * Membership needs members:manage on the promoting actor (PO has it by default).
 */

const { logger } = require('@enterprise/shared');
const Task = require('../../../models/Task');
const PlanningItem = require('../../../models/PlanningItem');
const { mapBlueprintTasksToImportPlan } = require('../../../utils/aiAnalysis/aiAnalysisBlueprintImport');
const { buildAssigneePatchOps } = require('../../../utils/promotion/promotionPatchOps');
const { seedProjectMembersFromAssignees } = require('../../requirementPackWorkImport.service');
const { jobError, promotedRowsFilter } = require('./promotionJobContext');

async function recomputeForecast(ctx, userIds) {
  if (!userIds.length) return;
  try {
    const { recomputeForecastForUsers } = require('../../forecastCapacity.service');
    await recomputeForecastForUsers({ organizationId: ctx.organizationId, userIds });
  } catch (err) {
    logger.warn('[promotion] forecast recompute failed project=%s: %s', ctx.projectId, err.message);
  }
}

async function runAssignmentJob(ctx) {
  const plan = mapBlueprintTasksToImportPlan(ctx.container, {
    applyAssignees: true,
    applySchedule: false,
    taskIds: ctx.options.taskIds || null,
    useCases: ctx.snapshot?.useCases || [],
  });
  const { cardOps, planningOps } = buildAssigneePatchOps(plan.rows, promotedRowsFilter(ctx));
  const [cards, planning] = await Promise.all([
    cardOps.length ? Task.bulkWrite(cardOps, { ordered: false }) : null,
    planningOps.length ? PlanningItem.bulkWrite(planningOps, { ordered: false }) : null,
  ]);

  const seed = await seedProjectMembersFromAssignees({
    userId: ctx.actorUserId,
    projectId: ctx.projectId,
    boardId: ctx.boardId,
    pack: ctx.snapshot,
    leafAssignments: [],
    skipForecast: true,
  });
  if (seed.skippedReason) {
    throw jobError(
      'Người promote chưa có quyền members:manage — cấp quyền rồi chạy lại bước này',
      seed.skippedReason
    );
  }
  if (seed.failed?.length) {
    throw jobError(
      `Không thêm được ${seed.failed.length} thành viên vào dự án`,
      'PROMOTION_MEMBER_SEED_PARTIAL'
    );
  }

  const assigneeIds = [...new Set(plan.rows.map((r) => r.assigneeUserId).filter(Boolean).map(String))];
  await recomputeForecast(ctx, assigneeIds);

  return {
    assigned: Number(cards?.modifiedCount || 0) + Number(planning?.modifiedCount || 0),
    membersSeeded: Number(seed.membersSeeded || 0),
    alreadyMembers: Number(seed.alreadyMembers || 0),
    membersFailed: 0,
  };
}

module.exports = { runAssignmentJob };
