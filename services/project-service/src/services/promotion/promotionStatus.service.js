/**
 * Read side of promotions for GET project (`executionPromotion`).
 */

const { logger } = require('@enterprise/shared');
const ProjectPromotion = require('../../models/ProjectPromotion');
const RequirementPack = require('../../models/RequirementPack');
const {
  PROMOTED_PROJECT_STATUSES,
  toPromotionSlim,
} = require('../../utils/promotion/promotionJobGraph');

const PROMOTION_SLIM_SELECT = '_id packId packVersion status jobs createdAt completedAt';

/**
 * Projects promoted before async promotion have no record; offer an assignment-only heal
 * (members from the Planning Pack) instead of a progress panel.
 */
async function healOfferForLegacyProject(projectId) {
  const pack = await RequirementPack.findOne({
    projectId,
    isActive: true,
    status: 'project_linked',
  })
    .select('_id')
    .lean();
  if (!pack) return null;
  return {
    promotionId: null,
    packId: String(pack._id),
    status: 'heal_available',
    progress: { done: 0, total: 0 },
    jobs: [],
  };
}

/**
 * Latest promotion of a project, slim; heal offer for legacy promoted projects;
 * null when none or on lookup failure.
 */
async function loadLatestPromotionSlim(projectId, { projectStatus = '' } = {}) {
  try {
    const row = await ProjectPromotion.findOne({ projectId })
      .sort({ createdAt: -1 })
      .select(PROMOTION_SLIM_SELECT)
      .lean();
    if (row) return toPromotionSlim(row);
    if (!PROMOTED_PROJECT_STATUSES.has(String(projectStatus))) return null;
    return await healOfferForLegacyProject(projectId);
  } catch (err) {
    logger.warn('[promotion] status lookup failed project=%s: %s', String(projectId), err.message);
    return null;
  }
}

module.exports = { loadLatestPromotionSlim };
