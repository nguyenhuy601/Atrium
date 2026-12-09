/**
 * Promotion job state transitions + outbox writes. Every transition is a conditional
 * update on the job's current status, so duplicate deliveries are no-ops.
 */

const mongoose = require('../../db');
const { logger } = require('@enterprise/shared');
const ProjectPromotion = require('../../models/ProjectPromotion');
const PromotionOutbox = require('../../models/PromotionOutbox');
const { readyJobKeys, derivePromotionStatus } = require('../../utils/promotion/promotionJobGraph');

const MAX_AUTO_ATTEMPTS = 5;

function isTransactionUnsupported(err) {
  const msg = String(err?.message || '');
  return (
    err?.code === 20 ||
    /Transaction numbers are only allowed|replica set|does not support transactions/i.test(msg)
  );
}

/** Runs `fn(session)` in a transaction; standalone Mongo (no replica set) runs it without one. */
async function runInTransaction(fn) {
  let session = null;
  try {
    session = await mongoose.startSession();
  } catch (err) {
    logger.warn('[promotion] startSession unavailable: %s', err.message);
    return fn(null);
  }
  try {
    let result;
    await session.withTransaction(async () => {
      result = await fn(session);
    });
    return result;
  } catch (err) {
    if (!isTransactionUnsupported(err)) throw err;
    logger.warn('[promotion] transactions unsupported — writing without transaction');
    return fn(null);
  } finally {
    await session.endSession().catch(() => {});
  }
}

/**
 * pending → queued (+attempt) for every job whose dependencies completed, plus one
 * outbox row per queued job in the same session.
 * @returns {Promise<string[]>} queued job keys
 */
async function enqueueReadyJobs(promotionId, { session = null } = {}) {
  const promotion = await ProjectPromotion.findById(promotionId)
    .select('jobs')
    .session(session)
    .lean();
  if (!promotion) return [];
  const queued = [];
  for (const key of readyJobKeys(promotion.jobs)) {
    const now = new Date();
    const updated = await ProjectPromotion.findOneAndUpdate(
      { _id: promotionId, jobs: { $elemMatch: { key, status: 'pending' } } },
      {
        $set: {
          'jobs.$.status': 'queued',
          'jobs.$.queuedAt': now,
          'jobs.$.errorCode': '',
          'jobs.$.error': '',
        },
        $inc: { 'jobs.$.attempts': 1 },
      },
      { returnDocument: 'after', session, projection: { jobs: 1 } }
    ).lean();
    if (!updated) continue;
    const job = updated.jobs.find((j) => j.key === key);
    await PromotionOutbox.create(
      [{ promotionId, jobKey: key, attempt: Number(job?.attempts || 1) }],
      { session }
    );
    queued.push(key);
  }
  return queued;
}

/** queued → running. Returns the promotion (with snapshot) or null when already claimed. */
async function claimJob(promotionId, jobKey) {
  return ProjectPromotion.findOneAndUpdate(
    { _id: promotionId, jobs: { $elemMatch: { key: jobKey, status: 'queued' } } },
    {
      $set: {
        'jobs.$.status': 'running',
        'jobs.$.startedAt': new Date(),
        'jobs.$.heartbeatAt': new Date(),
        status: 'running',
      },
    },
    { returnDocument: 'after' }
  ).lean();
}

/**
 * Re-derive promotion status. Returns `{ promotion, justCompleted }` — justCompleted is true
 * for exactly one caller (conditional status flip), which runs the finalize step.
 */
async function refreshPromotionStatus(promotionId) {
  const current = await ProjectPromotion.findById(promotionId).select('-snapshot').lean();
  if (!current) return { promotion: null, justCompleted: false };
  const next = derivePromotionStatus(current.jobs);
  if (next === current.status) return { promotion: current, justCompleted: false };
  const set = { status: next };
  if (next === 'completed') set.completedAt = new Date();
  const updated = await ProjectPromotion.findOneAndUpdate(
    { _id: promotionId, status: current.status },
    { $set: set },
    { returnDocument: 'after', projection: { snapshot: 0 } }
  ).lean();
  if (!updated) {
    const latest = await ProjectPromotion.findById(promotionId).select('-snapshot').lean();
    return { promotion: latest, justCompleted: false };
  }
  return { promotion: updated, justCompleted: next === 'completed' };
}

async function touchJobHeartbeat(promotionId, jobKey) {
  await ProjectPromotion.updateOne(
    { _id: promotionId, jobs: { $elemMatch: { key: jobKey, status: 'running' } } },
    { $set: { 'jobs.$.heartbeatAt': new Date() } }
  );
}

async function completeJob(promotionId, jobKey, stats = {}) {
  await runInTransaction(async (session) => {
    const res = await ProjectPromotion.updateOne(
      { _id: promotionId, jobs: { $elemMatch: { key: jobKey, status: 'running' } } },
      {
        $set: {
          'jobs.$.status': 'completed',
          'jobs.$.completedAt': new Date(),
          'jobs.$.stats': stats,
          'jobs.$.errorCode': '',
          'jobs.$.error': '',
        },
      },
      { session }
    );
    if (res.modifiedCount) await enqueueReadyJobs(promotionId, { session });
  });
  return refreshPromotionStatus(promotionId);
}

async function failJob(promotionId, jobKey, err) {
  await ProjectPromotion.updateOne(
    { _id: promotionId, jobs: { $elemMatch: { key: jobKey, status: 'running' } } },
    {
      $set: {
        'jobs.$.status': 'failed',
        'jobs.$.completedAt': new Date(),
        'jobs.$.errorCode': String(err?.errorCode || 'PROMOTION_JOB_FAILED').slice(0, 64),
        'jobs.$.error': String(err?.message || err).slice(0, 500),
      },
    }
  );
  return refreshPromotionStatus(promotionId);
}

/** failed → pending → queued. `jobKeys` empty = every failed job. */
async function requeueFailedJobs(promotionId, jobKeys = []) {
  const promotion = await ProjectPromotion.findById(promotionId).select('jobs').lean();
  if (!promotion) return [];
  const wanted = new Set(jobKeys);
  const targets = promotion.jobs
    .filter((j) => j.status === 'failed' && (!wanted.size || wanted.has(j.key)))
    .map((j) => j.key);
  if (!targets.length) return [];
  const queued = await runInTransaction(async (session) => {
    for (const key of targets) {
      await ProjectPromotion.updateOne(
        { _id: promotionId, jobs: { $elemMatch: { key, status: 'failed' } } },
        { $set: { 'jobs.$.status': 'pending' } },
        { session }
      );
    }
    return enqueueReadyJobs(promotionId, { session });
  });
  await refreshPromotionStatus(promotionId);
  return queued;
}

/**
 * Checkpoint recovery: jobs stuck in queued/running (crash, lost message) go back to
 * pending and are re-enqueued; after MAX_AUTO_ATTEMPTS they are marked failed for manual retry.
 */
async function reclaimStaleJobs({ staleMs }) {
  const cutoff = new Date(Date.now() - staleMs);
  const rows = await ProjectPromotion.find({
    status: { $in: ['accepted', 'running'] },
    jobs: {
      $elemMatch: {
        $or: [
          { status: 'running', heartbeatAt: { $lt: cutoff } },
          { status: 'queued', queuedAt: { $lt: cutoff } },
        ],
      },
    },
  })
    .select('jobs')
    .limit(50)
    .lean();

  let reclaimed = 0;
  for (const p of rows) {
    for (const j of p.jobs) {
      const stamp = j.status === 'running' ? j.heartbeatAt : j.status === 'queued' ? j.queuedAt : null;
      if (!stamp || new Date(stamp) >= cutoff) continue;
      const exhausted = Number(j.attempts || 0) >= MAX_AUTO_ATTEMPTS;
      const res = await ProjectPromotion.updateOne(
        { _id: p._id, jobs: { $elemMatch: { key: j.key, status: j.status } } },
        {
          $set: exhausted
            ? {
                'jobs.$.status': 'failed',
                'jobs.$.errorCode': 'PROMOTION_JOB_STALLED',
                'jobs.$.error': 'Job stalled after automatic retries',
              }
            : { 'jobs.$.status': 'pending' },
        }
      );
      reclaimed += Number(res.modifiedCount || 0);
    }
    await runInTransaction((session) => enqueueReadyJobs(p._id, { session }));
    await refreshPromotionStatus(p._id);
  }
  return { reclaimed };
}

module.exports = {
  MAX_AUTO_ATTEMPTS,
  runInTransaction,
  enqueueReadyJobs,
  claimJob,
  touchJobHeartbeat,
  completeJob,
  failJob,
  requeueFailedJobs,
  reclaimStaleJobs,
  refreshPromotionStatus,
};
