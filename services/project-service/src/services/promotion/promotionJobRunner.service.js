/**
 * Executes one promotion job: claim → materialize from snapshot → complete/fail →
 * enqueue unblocked jobs → realtime update. Safe under duplicate delivery (claim is atomic).
 */

const { logger } = require('@enterprise/shared');
const RequirementPack = require('../../models/RequirementPack');
const Task = require('../../models/Task');
const { claimJob, touchJobHeartbeat, completeJob, failJob } = require('./promotionStore.service');

const HEARTBEAT_MS = 60 * 1000;
const { emitPromotionUpdate } = require('./promotionRealtime.service');
const { invalidateHubGetCacheForProject } = require('../../utils/project/projectHubGetCache');
const { buildPromotionJobContext } = require('./materializers/promotionJobContext');
const { runBoardJob } = require('./materializers/boardMaterializer');
const { runAssignmentJob } = require('./materializers/assignmentMaterializer');
const { runScheduleJob } = require('./materializers/scheduleMaterializer');
const {
  runSprintJob,
  runDependencyJob,
  runRiskJob,
} = require('./materializers/planArtifactMaterializers');

const JOB_HANDLERS = Object.freeze({
  board: runBoardJob,
  assignment: runAssignmentJob,
  schedule: runScheduleJob,
  sprint: runSprintJob,
  dependency: runDependencyJob,
  risk: runRiskJob,
});

/** Runs once per promotion, after the last job completes. */
async function finalizePromotion(promotion) {
  if (promotion.source !== 'heal') {
    try {
      const { snapshotBaselinesBulk } = require('../executionControl.service');
      const promotedTasks = await Task.find({
        projectId: promotion.projectId,
        promotionId: promotion._id,
        isActive: true,
      })
        .select('_id startDate dueDate estimateHours assigneeId sprintId baselineVersion')
        .lean();
      await snapshotBaselinesBulk(promotedTasks, { source: 'gate2_promote', promotedAt: new Date() });
    } catch (err) {
      logger.warn('[promotion] baseline snapshot failed promotion=%s: %s', String(promotion._id), err.message);
    }
  }
  await RequirementPack.updateOne(
    { _id: promotion.packId, 'aiAnalysis.gate2Promote.promotionId': String(promotion._id) },
    { $set: { 'aiAnalysis.gate2Promote.completedAt': new Date().toISOString() } }
  ).catch((err) =>
    logger.warn('[promotion] pack stamp failed promotion=%s: %s', String(promotion._id), err.message)
  );
}

async function runPromotionJob({ promotionId, jobKey }) {
  const handler = JOB_HANDLERS[jobKey];
  if (!handler) {
    logger.warn('[promotion] unknown job key=%s promotion=%s', jobKey, String(promotionId));
    return { ran: false };
  }
  const claimed = await claimJob(promotionId, jobKey);
  if (!claimed) return { ran: false };
  await emitPromotionUpdate({ ...claimed, snapshot: undefined });

  const startedMs = Date.now();
  const heartbeat = setInterval(() => {
    touchJobHeartbeat(promotionId, jobKey).catch((err) =>
      logger.warn('[promotion] heartbeat failed job=%s: %s', jobKey, err.message)
    );
  }, HEARTBEAT_MS);
  let outcome;
  try {
    const ctx = await buildPromotionJobContext(claimed);
    const stats = await handler(ctx);
    outcome = await completeJob(promotionId, jobKey, { ...stats, durationMs: Date.now() - startedMs });
    logger.info('[promotion] job=%s promotion=%s ok ms=%d', jobKey, String(promotionId), Date.now() - startedMs);
  } catch (err) {
    logger.warn(
      '[promotion] job=%s promotion=%s failed code=%s: %s',
      jobKey,
      String(promotionId),
      err?.errorCode || '',
      err?.message || err
    );
    outcome = await failJob(promotionId, jobKey, err);
  } finally {
    clearInterval(heartbeat);
  }

  invalidateHubGetCacheForProject(String(claimed.projectId));
  if (outcome?.justCompleted && outcome.promotion) await finalizePromotion(outcome.promotion);
  if (outcome?.promotion) await emitPromotionUpdate(outcome.promotion);
  return { ran: true };
}

module.exports = { runPromotionJob, JOB_HANDLERS };
