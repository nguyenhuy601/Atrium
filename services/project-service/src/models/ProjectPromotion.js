const mongoose = require('../db');
const {
  PROMOTION_JOB_KEYS,
  PROMOTION_JOB_STATUSES,
  PROMOTION_STATUSES,
} = require('../utils/promotion/promotionJobGraph');

const promotionJobSchema = new mongoose.Schema(
  {
    key: { type: String, enum: PROMOTION_JOB_KEYS, required: true },
    status: { type: String, enum: PROMOTION_JOB_STATUSES, default: 'pending' },
    attempts: { type: Number, default: 0, min: 0 },
    errorCode: { type: String, trim: true, default: '', maxlength: 64 },
    error: { type: String, trim: true, default: '', maxlength: 500 },
    queuedAt: { type: Date, default: null },
    startedAt: { type: Date, default: null },
    /** Liveness of a running job — stale reclaim compares against this. */
    heartbeatAt: { type: Date, default: null },
    completedAt: { type: Date, default: null },
    /** Counters for the UI and resume hints — never pack content. */
    stats: { type: mongoose.Schema.Types.Mixed, default: () => ({}) },
  },
  { _id: false }
);

/**
 * One Gate 2 promote (Phase 1 → Phase 2). Jobs read only `snapshot` — later pack edits
 * never leak into a running promotion.
 */
const projectPromotionSchema = new mongoose.Schema(
  {
    organizationId: { type: mongoose.Schema.Types.ObjectId, required: true, index: true },
    projectId: { type: mongoose.Schema.Types.ObjectId, required: true, index: true },
    packId: { type: mongoose.Schema.Types.ObjectId, required: true, index: true },
    boardId: { type: mongoose.Schema.Types.ObjectId, default: null },
    actorUserId: { type: mongoose.Schema.Types.ObjectId, required: true },
    idempotencyKey: { type: String, trim: true, default: '', maxlength: 160 },
    source: { type: String, enum: ['promote', 'heal'], default: 'promote' },
    packVersion: { type: Number, default: 0, min: 0 },
    packContentHash: { type: String, trim: true, required: true, maxlength: 64 },
    snapshot: { type: mongoose.Schema.Types.Mixed, required: true },
    options: { type: mongoose.Schema.Types.Mixed, default: () => ({}) },
    status: { type: String, enum: PROMOTION_STATUSES, default: 'accepted', index: true },
    jobs: { type: [promotionJobSchema], default: [] },
    completedAt: { type: Date, default: null },
  },
  { timestamps: true, collection: 'project_promotions' }
);

projectPromotionSchema.index({ projectId: 1, createdAt: -1 });
projectPromotionSchema.index(
  { packId: 1, idempotencyKey: 1 },
  { unique: true, partialFilterExpression: { idempotencyKey: { $gt: '' } } }
);

module.exports =
  mongoose.models.ProjectPromotion || mongoose.model('ProjectPromotion', projectPromotionSchema);
