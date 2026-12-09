/**
 * Schedule job — Blueprint / resource schedule → start & due dates on cards and planning items.
 */

const Task = require('../../../models/Task');
const PlanningItem = require('../../../models/PlanningItem');
const { mapBlueprintTasksToImportPlan } = require('../../../utils/aiAnalysis/aiAnalysisBlueprintImport');
const { buildSchedulePatchOps } = require('../../../utils/promotion/promotionPatchOps');
const { promotedRowsFilter } = require('./promotionJobContext');

async function runScheduleJob(ctx) {
  const plan = mapBlueprintTasksToImportPlan(ctx.container, {
    applyAssignees: false,
    applySchedule: true,
    taskIds: ctx.options.taskIds || null,
    useCases: ctx.snapshot?.useCases || [],
  });
  const ops = buildSchedulePatchOps(plan.rows, promotedRowsFilter(ctx));
  if (!ops.length) return { scheduled: 0 };
  const [cards, planning] = await Promise.all([
    Task.bulkWrite(ops, { ordered: false }),
    PlanningItem.bulkWrite(ops, { ordered: false }),
  ]);
  return { scheduled: Number(cards.modifiedCount || 0) + Number(planning.modifiedCount || 0) };
}

module.exports = { runScheduleJob };
