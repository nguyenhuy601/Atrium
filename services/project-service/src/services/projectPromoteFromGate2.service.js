/**
 * Gate 2 promote entry points. Acceptance is synchronous; board / assignment / schedule /
 * sprint / dependency / risk materialize asynchronously from the frozen pack snapshot.
 */

const RequirementPack = require('../models/RequirementPack');
const {
  acceptGate2Promotion,
  assertMayPromoteGate2Pack,
  defaultIdempotencyKey,
} = require('./promotion/promotionAccept.service');

async function promoteProjectFromGate2({
  userId,
  organizationId,
  packId,
  importWorkItems = true,
  taskIds = null,
  idempotencyKey = null,
  retryJobKeys = [],
  forceApprove = false,
  overrideReason = '',
  /** When true — caller already passed Gate2 PO authz (planning:po_review). */
  skipCreateProjectPermission = false,
} = {}) {
  return acceptGate2Promotion({
    userId,
    organizationId,
    packId,
    importWorkItems,
    taskIds,
    idempotencyKey,
    retryJobKeys,
    forceApprove,
    overrideReason,
    skipCreateProjectPermission,
  });
}

/**
 * Legacy helper — no longer called from confirmAiAnalysisJob (approve ≠ promote).
 * Prefer POST create-project with idempotencyKey `gate2-phase2:{packId}`.
 * Prefer draft project promote; legacy pack without projectId uses create-from-pack.
 */
async function autoPromoteAfterGate2PoApprove({
  userId,
  organizationId,
  packId,
  forceApprove = false,
  overrideReason = '',
} = {}) {
  const pack = await RequirementPack.findOne({
    _id: packId,
    organizationId,
    isActive: true,
  }).lean();
  if (!pack) {
    const err = new Error('Requirement pack không tồn tại');
    err.statusCode = 404;
    throw err;
  }

  const promoteArgs = {
    userId,
    organizationId,
    packId,
    importWorkItems: true,
    applyAssignees: true,
    forceApprove,
    overrideReason,
    skipCreateProjectPermission: true,
    idempotencyKey: defaultIdempotencyKey(packId),
  };

  if (pack.projectId) {
    return promoteProjectFromGate2(promoteArgs);
  }

  const { createProjectFromRequirementPack } = require('./requirementPack.service');
  return createProjectFromRequirementPack(promoteArgs);
}

module.exports = {
  promoteProjectFromGate2,
  autoPromoteAfterGate2PoApprove,
  assertMayPromoteGate2Pack,
};
