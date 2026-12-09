/**
 * Socket.IO fan-out for promotion progress (`project:promotion`) to project members.
 */

const { logger } = require('@enterprise/shared');
const ProjectMember = require('../../models/ProjectMember');
const { emitRealtimeEvent } = require('../../clients/realtime.client');
const { toPromotionSlim } = require('../../utils/promotion/promotionJobGraph');

const PROMOTION_EVENT = 'project:promotion';

async function emitPromotionUpdate(promotion) {
  if (!promotion?._id) return;
  try {
    const members = await ProjectMember.find({ projectId: promotion.projectId, status: 'active' })
      .select('userId')
      .lean();
    const userIds = [
      ...new Set([String(promotion.actorUserId), ...members.map((m) => String(m.userId))]),
    ].filter(Boolean);
    await emitRealtimeEvent({
      event: PROMOTION_EVENT,
      userIds,
      payload: { projectId: String(promotion.projectId), promotion: toPromotionSlim(promotion) },
    });
  } catch (err) {
    logger.warn('[promotion] realtime emit failed promotion=%s: %s', String(promotion._id), err.message);
  }
}

module.exports = { PROMOTION_EVENT, emitPromotionUpdate };
