/**
 * Promotion worker: relays PromotionOutbox → RabbitMQ and consumes promotion jobs.
 * Without RABBITMQ_URL the relay runs jobs in-process (dev / single replica).
 */

const amqp = require('amqplib');
const { logger } = require('@enterprise/shared');
const { assertQuorumQueue } = require('@enterprise/shared/messaging/rabbitQuorum');
const { runWithReconnect, waitForAmqpClose } = require('@enterprise/shared/messaging/rabbitReconnect');
const PromotionOutbox = require('../models/PromotionOutbox');
const { runPromotionJob } = require('../services/promotion/promotionJobRunner.service');
const { reclaimStaleJobs } = require('../services/promotion/promotionStore.service');

const QUEUE = process.env.RABBITMQ_PROJECT_PROMOTION_QUEUE || 'atrium.project.promotion';

function intEnv(name, fallback, min) {
  const n = parseInt(process.env[name] || '', 10);
  return Number.isFinite(n) && n >= min ? n : fallback;
}

const RELAY_POLL_MS = intEnv('PROMOTION_RELAY_POLL_MS', 1000, 200);
const RELAY_BATCH = intEnv('PROMOTION_RELAY_BATCH', 20, 1);
const CONCURRENCY = intEnv('PROMOTION_WORKER_CONCURRENCY', 3, 1);
const JOB_STALE_MS = intEnv('PROMOTION_JOB_STALE_MS', 15 * 60 * 1000, 60 * 1000);
const RECLAIM_EVERY_MS = 60 * 1000;
const DISPATCH_LOCK_MS = 60 * 1000;

let stopped = true;
let relayTimer = null;
let reclaimTimer = null;
let amqpHandle = null;
let localRunning = 0;

function isPromotionWorkerEnabled() {
  const v = String(process.env.PROMOTION_WORKER ?? '1').trim().toLowerCase();
  return v !== '0' && v !== 'false' && v !== 'off';
}

function usesRabbit() {
  return Boolean(process.env.RABBITMQ_URL);
}

async function claimOutboxRow() {
  const now = new Date();
  await PromotionOutbox.updateMany(
    { status: 'dispatching', lockedAt: { $lt: new Date(now.getTime() - DISPATCH_LOCK_MS) } },
    { $set: { status: 'pending' } }
  );
  return PromotionOutbox.findOneAndUpdate(
    { status: 'pending', nextAttemptAt: { $lte: now } },
    { $set: { status: 'dispatching', lockedAt: now }, $inc: { relayAttempts: 1 } },
    { sort: { nextAttemptAt: 1 }, returnDocument: 'after' }
  ).lean();
}

async function markDispatched(row) {
  await PromotionOutbox.updateOne(
    { _id: row._id },
    { $set: { status: 'dispatched', dispatchedAt: new Date(), lastError: '' } }
  );
}

async function markRelayFailed(row, err) {
  const backoffMs = Math.min(60000, 1000 * 2 ** Math.min(6, Number(row.relayAttempts || 1)));
  await PromotionOutbox.updateOne(
    { _id: row._id },
    {
      $set: {
        status: 'pending',
        nextAttemptAt: new Date(Date.now() + backoffMs),
        lastError: String(err?.message || err).slice(0, 500),
      },
    }
  );
}

function runLocally(message) {
  localRunning += 1;
  runPromotionJob(message)
    .catch((err) => logger.error('[promotionWorker] local job error: %s', err.message))
    .finally(() => {
      localRunning -= 1;
    });
}

async function relayOnce() {
  let relayed = 0;
  for (let i = 0; i < RELAY_BATCH; i += 1) {
    if (usesRabbit() && !amqpHandle) break;
    if (!usesRabbit() && localRunning >= CONCURRENCY) break;
    const row = await claimOutboxRow();
    if (!row) break;
    const message = { promotionId: String(row.promotionId), jobKey: row.jobKey, attempt: row.attempt };
    try {
      if (usesRabbit()) {
        amqpHandle.ch.sendToQueue(QUEUE, Buffer.from(JSON.stringify(message)), {
          persistent: true,
          contentType: 'application/json',
        });
      } else {
        runLocally(message);
      }
      await markDispatched(row);
      relayed += 1;
    } catch (err) {
      logger.warn('[promotionWorker] relay failed promotion=%s job=%s: %s', message.promotionId, message.jobKey, err.message);
      await markRelayFailed(row, err);
    }
  }
  return relayed;
}

function scheduleRelay() {
  if (stopped) return;
  relayTimer = setTimeout(async () => {
    try {
      await relayOnce();
    } catch (err) {
      logger.error('[promotionWorker] relay error: %s', err.message);
    } finally {
      scheduleRelay();
    }
  }, RELAY_POLL_MS);
}

function scheduleReclaim() {
  if (stopped) return;
  reclaimTimer = setTimeout(async () => {
    try {
      const r = await reclaimStaleJobs({ staleMs: JOB_STALE_MS });
      if (r.reclaimed) logger.info('[promotionWorker] reclaimed stale jobs=%d', r.reclaimed);
    } catch (err) {
      logger.error('[promotionWorker] reclaim error: %s', err.message);
    } finally {
      scheduleReclaim();
    }
  }, RECLAIM_EVERY_MS);
}

async function startConsumerSession() {
  if (stopped || !usesRabbit()) return null;
  const conn = await amqp.connect(process.env.RABBITMQ_URL);
  const ch = await conn.createChannel();
  await assertQuorumQueue(ch, QUEUE);
  await ch.prefetch(CONCURRENCY);
  const { consumerTag } = await ch.consume(
    QUEUE,
    async (msg) => {
      if (!msg) return;
      try {
        const payload = JSON.parse(msg.content.toString('utf8'));
        await runPromotionJob({ promotionId: payload.promotionId, jobKey: payload.jobKey });
      } catch (err) {
        // Job state stays queued/running; the stale reclaim re-enqueues it.
        logger.error('[promotionWorker] consume error: %s', err.message);
      }
      ch.ack(msg);
    },
    { noAck: false }
  );
  conn.on('error', (err) => logger.error('[promotionWorker] conn: %s', err.message));
  amqpHandle = { conn, ch, consumerTag };
  logger.info('[promotionWorker] consuming %s concurrency=%d', QUEUE, CONCURRENCY);
  await waitForAmqpClose(conn);
  amqpHandle = null;
  return undefined;
}

function runPromotionWorkerLoop() {
  if (!isPromotionWorkerEnabled()) {
    logger.info('[promotionWorker] disabled (PROMOTION_WORKER)');
    return;
  }
  stopped = false;
  logger.info('[promotionWorker] started mode=%s', usesRabbit() ? 'rabbitmq' : 'in-process');
  scheduleRelay();
  scheduleReclaim();
  if (usesRabbit()) {
    void runWithReconnect('promotionWorker', startConsumerSession, { shouldRun: () => !stopped });
  }
}

async function stopPromotionWorker() {
  stopped = true;
  if (relayTimer) clearTimeout(relayTimer);
  if (reclaimTimer) clearTimeout(reclaimTimer);
  relayTimer = null;
  reclaimTimer = null;
  const handle = amqpHandle;
  amqpHandle = null;
  if (!handle) return;
  try {
    await handle.ch.cancel(handle.consumerTag);
  } catch {
    /* channel already closed */
  }
  try {
    await handle.conn.close();
  } catch {
    /* connection already closed */
  }
}

module.exports = {
  runPromotionWorkerLoop,
  stopPromotionWorker,
  relayOnce,
  isPromotionWorkerEnabled,
};
