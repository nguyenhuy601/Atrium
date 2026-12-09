const mongoose = require('../db');
const { PROMOTION_JOB_KEYS } = require('../utils/promotion/promotionJobGraph');

/**
 * Transactional outbox for promotion jobs: written in the same transaction as the
 * promotion / job state, relayed to RabbitMQ (or run in-process) by promotionWorker.
 */
const promotionOutboxSchema = new mongoose.Schema(
  {
    promotionId: { type: mongoose.Schema.Types.ObjectId, required: true, index: true },
    jobKey: { type: String, enum: PROMOTION_JOB_KEYS, required: true },
    /** Job attempt this dispatch belongs to — (promotionId, jobKey, attempt) is unique. */
    attempt: { type: Number, required: true, min: 1 },
    status: {
      type: String,
      enum: ['pending', 'dispatching', 'dispatched', 'failed'],
      default: 'pending',
      index: true,
    },
    relayAttempts: { type: Number, default: 0, min: 0 },
    nextAttemptAt: { type: Date, default: () => new Date(), index: true },
    lockedAt: { type: Date, default: null },
    dispatchedAt: { type: Date, default: null },
    lastError: { type: String, trim: true, default: '', maxlength: 500 },
  },
  { timestamps: true, collection: 'project_promotion_outbox' }
);

promotionOutboxSchema.index({ promotionId: 1, jobKey: 1, attempt: 1 }, { unique: true });
promotionOutboxSchema.index({ status: 1, nextAttemptAt: 1 });

module.exports =
  mongoose.models.PromotionOutbox || mongoose.model('PromotionOutbox', promotionOutboxSchema);
