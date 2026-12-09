/**
 * Gate1 Wave A — atomic decision batch (revision + projection + audit pointers).
 * Persist via injectable stores (default: Mongoose models). Fail-closed ordered writes.
 */

const {
  listProposalItems,
  projectGeneratedEdit,
  computeReviewSummary,
  assertNeedsConfirmationAccept,
  DECISION_ACCEPT,
  DECISION_EDIT,
  DECISION_REJECT,
  DECISION_CREATE,
} = require('./review');
const {
  ORIGIN_AI,
  ORIGIN_BA_EDIT,
  ORIGIN_BA_CREATED,
  ORIGIN_LEGACY,
  extractRevisionContent,
  buildRevisionDoc,
  assertExpectedRevisionId,
  applyEditToContent,
  sectionToArtifactType,
  newRevisionId,
} = require('./artifactRevision');

/** BA create — mirror FE GATE1_ADDABLE_SECTIONS. */
const GATE1_CREATE_ALLOWED_SECTIONS = Object.freeze([
  'functionalRequirements',
  'nonFunctionalRequirements',
  'businessRules',
  'businessGoals',
  'processes',
  'useCases',
  'entities',
  'actors',
  'scope',
]);
const {
  newReviewId,
  buildGateSubmissionDoc,
  buildManifestFromDecisions,
} = require('./gateSubmissionManifest');

const GATE1_AUDIT_ACTIONS = Object.freeze({
  REVIEW_STARTED: 'REVIEW_STARTED',
  REVIEW_ACCEPTED: 'REVIEW_ACCEPTED',
  REVIEW_EDITED: 'REVIEW_EDITED',
  REVIEW_CREATED: 'REVIEW_CREATED',
  REVIEW_REJECTED: 'REVIEW_REJECTED',
  REVIEW_SUBMITTED: 'REVIEW_SUBMITTED',
  REVIEW_WITHDRAWN: 'REVIEW_WITHDRAWN',
  LEGACY_BASELINE_IMPORTED: 'LEGACY_BASELINE_IMPORTED',
});

const REVIEW_POLICY_VERSION = 'GATE1-SOP-1.0';

function actionToAuditEvent(action) {
  const a = String(action || '').toLowerCase();
  if (a === DECISION_ACCEPT) return GATE1_AUDIT_ACTIONS.REVIEW_ACCEPTED;
  if (a === DECISION_EDIT) return GATE1_AUDIT_ACTIONS.REVIEW_EDITED;
  if (a === DECISION_CREATE) return GATE1_AUDIT_ACTIONS.REVIEW_CREATED;
  if (a === DECISION_REJECT) return GATE1_AUDIT_ACTIONS.REVIEW_REJECTED;
  return null;
}

function resolveCreateTitle(editedPayload) {
  const payload = editedPayload && typeof editedPayload === 'object' ? editedPayload : {};
  return String(payload.title || payload.name || '').trim();
}

function cloneProposal(proposal) {
  return JSON.parse(JSON.stringify(proposal));
}

/** logicalId → proposal row (first wins, same as listProposalItems().find). */
function buildItemIndex(proposal) {
  const index = new Map();
  for (const row of listProposalItems(proposal)) {
    const id = String(row.logicalId);
    if (!index.has(id)) index.set(id, row);
  }
  return index;
}

function ensureDraftReview(draft) {
  draft.review = draft.review || { decisions: {}, locks: {}, summary: {} };
  draft.review.decisions = draft.review.decisions || {};
}

/**
 * BA create: insert new proposal item + baseline revision (no prior tip).
 */
function applyCreateDecisionPure(args) {
  const draft = cloneProposal(args.proposal);
  const result = applyCreateDecisionToDraft({
    ...args,
    draft,
    itemIndex: buildItemIndex(draft),
  });
  draft.review.summary = computeReviewSummary(draft);
  return { proposal: draft, ...result };
}

/**
 * Mutates `draft` + `itemIndex`; caller owns cloning and summary recompute.
 */
function applyCreateDecisionToDraft({
  draft,
  itemIndex,
  logicalId,
  decision,
  userId,
  organizationId,
  pack,
  reviewId,
  expectedReviewVersion,
}) {
  if (
    expectedReviewVersion != null &&
    Number(draft.reviewVersion || 0) !== Number(expectedReviewVersion)
  ) {
    const err = new Error('Stale reviewVersion');
    err.statusCode = 409;
    err.errorCode = 'STALE_REVIEW_VERSION';
    throw err;
  }

  const section = String(decision?.section || '').trim();
  if (!GATE1_CREATE_ALLOWED_SECTIONS.includes(section)) {
    const err = new Error(`Create not allowed for section: ${section || '(missing)'}`);
    err.statusCode = 400;
    err.errorCode = 'GATE1_CREATE_SECTION_NOT_ALLOWED';
    throw err;
  }

  const id = String(logicalId || '').trim();
  if (!id) {
    const err = new Error('logicalId required for create');
    err.statusCode = 400;
    err.errorCode = 'GATE1_CREATE_LOGICAL_ID_REQUIRED';
    throw err;
  }

  if (itemIndex.has(id)) {
    const err = new Error(`Proposal item already exists: ${id}`);
    err.statusCode = 409;
    err.errorCode = 'PROPOSAL_ITEM_ALREADY_EXISTS';
    throw err;
  }

  const title = resolveCreateTitle(decision?.editedPayload);
  if (!title) {
    const err = new Error('Create requires editedPayload.title (or name)');
    err.statusCode = 400;
    err.errorCode = 'GATE1_CREATE_TITLE_REQUIRED';
    throw err;
  }

  const payload =
    decision.editedPayload && typeof decision.editedPayload === 'object'
      ? { ...decision.editedPayload }
      : {};
  if (!payload.title) payload.title = title;
  if (section === 'actors' && !payload.name) payload.name = title;

  const newItem = {
    logicalId: id,
    id,
    ...payload,
    title,
    status: 'PROPOSED',
    provenance: {
      type: 'BA_ADDED',
      producer: 'ba_manual',
      derivedFrom: [],
      rule: null,
    },
    origin: { type: 'BA_ADDED' },
  };

  const content = extractRevisionContent(newItem);
  const newRevision = buildRevisionDoc({
    revisionId: newRevisionId(),
    organizationId,
    projectId: pack.projectId ? String(pack.projectId) : null,
    packId: String(pack._id || pack.id || pack.packId),
    reviewId,
    artifactType: sectionToArtifactType(section),
    logicalId: id,
    section,
    revisionNo: 1,
    parentRevisionId: null,
    origin: ORIGIN_BA_CREATED,
    content,
    snapshotId: resolveSnapshotId(pack),
    createdBy: userId || null,
    createdByType: 'HUMAN',
  });

  draft.generated = draft.generated || {};
  if (!draft.generated[section] || typeof draft.generated[section] !== 'object') {
    draft.generated[section] = { items: [] };
  }
  if (!Array.isArray(draft.generated[section].items)) {
    draft.generated[section].items = [];
  }
  draft.generated[section].items.push(newItem);
  itemIndex.set(id, {
    section,
    logicalId: id,
    status: newItem.status,
    blocking: section === 'functionalRequirements',
    item: newItem,
  });

  ensureDraftReview(draft);
  draft.review.decisions[id] = {
    action: DECISION_CREATE,
    note: decision.note || null,
    resolution: decision.resolution || null,
    editedPayload: payload,
    section,
    revisionId: newRevision.revisionId,
    at: new Date().toISOString(),
    by: userId || null,
  };
  draft.reviewVersion = Number(draft.reviewVersion || 0) + 1;

  const audit = {
    action: GATE1_AUDIT_ACTIONS.REVIEW_CREATED,
    logicalId: id,
    fromRevisionId: null,
    toRevisionId: newRevision.revisionId,
    note: decision.note || 'ba_create',
    reasonCode: decision.reasonCode || null,
  };

  return {
    newRevision,
    tipRevision: newRevision,
    audit,
  };
}

function resolveSnapshotId(pack) {
  return (
    pack?.aiAnalysisActiveSnapshotId ||
    pack?.aiAnalysis?.activeSnapshotId ||
    pack?.aiAnalysis?.snapshotId ||
    null
  );
}

/**
 * In-memory tip index: logicalId → revision doc
 * @param {object[]} revisions
 */
function tipMapFromRevisions(revisions) {
  const byLogical = new Map();
  for (const r of revisions || []) {
    const id = String(r.logicalId);
    const prev = byLogical.get(id);
    if (!prev || Number(r.revisionNo) > Number(prev.revisionNo)) {
      byLogical.set(id, r);
    }
  }
  return byLogical;
}

/**
 * Ensure baseline REV-001 for every proposal item missing a tip.
 * Pure + store.insertRevision; emits LEGACY_BASELINE_IMPORTED / AI baseline audits via callback list.
 */
async function ensureBaselineRevisions({ store, ...args }) {
  const baseline = buildBaselineRevisions(args);
  await insertRevisionsInOrder(store, baseline.created);
  return baseline;
}

/** In-memory baseline docs + audits for items missing a tip (no persistence). */
function buildBaselineRevisions({
  pack,
  proposal,
  reviewId,
  userId,
  organizationId,
  existingTips,
}) {
  const items = listProposalItems(proposal);
  const tips = existingTips || new Map();
  const created = [];
  const audits = [];
  const snapshotId = resolveSnapshotId(pack);
  const packId = String(pack._id || pack.id || pack.packId);
  const projectId = pack.projectId ? String(pack.projectId) : null;

  for (const row of items) {
    const logicalId = String(row.logicalId);
    if (tips.has(logicalId)) continue;

    const hasPriorDecision = Boolean(proposal?.review?.decisions?.[logicalId]?.action);
    const origin = hasPriorDecision ? ORIGIN_LEGACY : ORIGIN_AI;
    const content = extractRevisionContent(row.item);
    const doc = buildRevisionDoc({
      revisionId: newRevisionId(),
      organizationId,
      projectId,
      packId,
      reviewId,
      artifactType: sectionToArtifactType(row.section),
      logicalId,
      section: row.section,
      revisionNo: 1,
      parentRevisionId: null,
      origin,
      content,
      snapshotId,
      createdBy: userId || null,
      createdByType: origin === ORIGIN_AI ? 'AI' : 'SYSTEM',
    });
    tips.set(logicalId, doc);
    created.push(doc);
    audits.push({
      action:
        origin === ORIGIN_LEGACY
          ? GATE1_AUDIT_ACTIONS.LEGACY_BASELINE_IMPORTED
          : GATE1_AUDIT_ACTIONS.REVIEW_STARTED,
      logicalId,
      fromRevisionId: null,
      toRevisionId: doc.revisionId,
      note: origin === ORIGIN_LEGACY ? 'legacy_baseline' : 'ai_baseline',
    });
  }

  return { tips, created, audits };
}

/** Fail-closed: a failed insert aborts the submit before any later write. */
async function insertRevisionsInOrder(store, docs) {
  if (!docs.length) return;
  if (typeof store.insertRevisions === 'function') {
    await store.insertRevisions(docs);
    return;
  }
  for (const doc of docs) {
    await store.insertRevision(doc);
  }
}

/**
 * Apply one decision against tip map + proposal (returns next proposal + revision ops).
 * Does not persist — caller persists via store.
 */
function applyOneDecisionPure(args) {
  const draft = cloneProposal(args.proposal);
  const result = applyDecisionToDraft({
    ...args,
    draft,
    itemIndex: buildItemIndex(draft),
  });
  draft.review.summary = computeReviewSummary(draft);
  return { proposal: draft, ...result };
}

/**
 * Mutates `draft` (+ `itemIndex` on create); caller owns cloning and summary recompute.
 */
function applyDecisionToDraft({
  draft,
  itemIndex,
  logicalId,
  decision,
  tips,
  expectedRevisionId,
  userId,
  organizationId,
  pack,
  reviewId,
  expectedReviewVersion,
}) {
  const actionEarly = String(decision?.action || '').toLowerCase();
  if (actionEarly === DECISION_CREATE) {
    return applyCreateDecisionToDraft({
      draft,
      itemIndex,
      logicalId,
      decision,
      userId,
      organizationId,
      pack,
      reviewId,
      expectedReviewVersion,
    });
  }

  if (
    expectedReviewVersion != null &&
    Number(draft.reviewVersion || 0) !== Number(expectedReviewVersion)
  ) {
    const err = new Error('Stale reviewVersion');
    err.statusCode = 409;
    err.errorCode = 'STALE_REVIEW_VERSION';
    throw err;
  }

  const row = itemIndex.get(String(logicalId));
  if (!row) {
    const err = new Error(`Unknown proposal item: ${logicalId}`);
    err.statusCode = 404;
    err.errorCode = 'PROPOSAL_ITEM_NOT_FOUND';
    throw err;
  }

  assertNeedsConfirmationAccept(decision, row.item);

  const tip = tips.get(String(logicalId));
  if (!tip) {
    const err = new Error(`Missing baseline revision for ${logicalId}`);
    err.statusCode = 409;
    err.errorCode = 'REVISION_BASELINE_MISSING';
    throw err;
  }

  assertExpectedRevisionId(tip.revisionId, expectedRevisionId);

  const action = String(decision.action || '').toLowerCase();
  let toRevision = tip;
  let newRevision = null;
  const fromRevisionId = tip.revisionId;

  if (action === DECISION_EDIT) {
    const nextContent = applyEditToContent(tip.content, decision.editedPayload || {});
    newRevision = buildRevisionDoc({
      revisionId: newRevisionId(),
      organizationId,
      projectId: pack.projectId ? String(pack.projectId) : null,
      packId: String(pack._id || pack.id || pack.packId),
      reviewId,
      artifactType: sectionToArtifactType(row.section),
      logicalId: String(logicalId),
      section: row.section,
      revisionNo: Number(tip.revisionNo) + 1,
      parentRevisionId: tip.revisionId,
      origin: ORIGIN_BA_EDIT,
      content: nextContent,
      snapshotId: resolveSnapshotId(pack),
      createdBy: userId || null,
      createdByType: 'HUMAN',
    });
    toRevision = newRevision;
  }

  ensureDraftReview(draft);

  // Apply content edit onto generated items or Epic/Story rows (projection of tip content)
  if (action === DECISION_EDIT && decision.editedPayload && row.section) {
    projectGeneratedEdit(draft.generated, row.section, logicalId, decision.editedPayload);
  }

  draft.review.decisions[logicalId] = {
    action,
    note: decision.note || null,
    resolution: decision.resolution || null,
    editedPayload: action === DECISION_EDIT ? decision.editedPayload || null : null,
    revisionId: toRevision.revisionId,
    at: new Date().toISOString(),
    by: userId || null,
  };
  draft.reviewVersion = Number(draft.reviewVersion || 0) + 1;

  const auditAction = actionToAuditEvent(action);
  const audit = auditAction
    ? {
        action: auditAction,
        logicalId: String(logicalId),
        fromRevisionId,
        toRevisionId: toRevision.revisionId,
        note: decision.note || null,
        reasonCode: decision.reasonCode || null,
      }
    : null;

  return { newRevision, tipRevision: toRevision, audit };
}

/**
 * Normalize reviewDecisions array | map → entries
 */
function normalizeDecisionEntries(reviewDecisions) {
  if (!reviewDecisions || typeof reviewDecisions !== 'object') return [];
  if (Array.isArray(reviewDecisions)) {
    return reviewDecisions
      .filter((e) => e && e.logicalId)
      .map((e) => {
        const { logicalId, ...decision } = e;
        return { logicalId: String(logicalId), decision };
      });
  }
  return Object.entries(reviewDecisions).map(([logicalId, decision]) => ({
    logicalId: String(logicalId),
    decision: decision || {},
  }));
}

/**
 * Core batch: baseline → decisions → updated proposal + revision inserts + audits.
 * All decisions are validated in memory first, so a rejected decision persists nothing;
 * revisions then audits are written in bulk (first submit touches every proposal item).
 * Audit via recordGate1AuditBatch when provided, else recordGate1Audit per entry.
 */
async function applyGate1DecisionBatch({
  pack,
  proposal,
  reviewDecisions,
  expectedRevisionIds = null,
  expectedReviewVersion = null,
  userId,
  organizationId,
  reviewId,
  store,
  recordGate1Audit,
  recordGate1AuditBatch,
  requestId = '',
}) {
  if (!store || typeof store.insertRevision !== 'function') {
    const err = new Error('revision store required');
    err.statusCode = 500;
    throw err;
  }

  const packId = String(pack._id || pack.id || pack.packId);
  const existing =
    typeof store.listTipsByPack === 'function' ? await store.listTipsByPack(packId) : [];

  const baseline = buildBaselineRevisions({
    pack,
    proposal,
    reviewId,
    userId,
    organizationId,
    existingTips: tipMapFromRevisions(existing),
  });
  const { tips } = baseline;
  const pendingRevisions = [...baseline.created];
  const pendingAudits = [...baseline.audits];

  const nextProposal = cloneProposal(proposal);
  const itemIndex = buildItemIndex(nextProposal);
  const entries = normalizeDecisionEntries(reviewDecisions);
  const expMap =
    expectedRevisionIds && typeof expectedRevisionIds === 'object'
      ? expectedRevisionIds
      : {};

  // First entry may check reviewVersion once
  let versionCas = expectedReviewVersion;

  for (const { logicalId, decision } of entries) {
    if (!decision?.action) continue;
    const result = applyDecisionToDraft({
      draft: nextProposal,
      itemIndex,
      logicalId,
      decision,
      tips,
      expectedRevisionId: expMap[logicalId],
      userId,
      organizationId,
      pack,
      reviewId,
      expectedReviewVersion: versionCas,
    });
    versionCas = null; // only first decision enforces session CAS
    if (result.newRevision) {
      pendingRevisions.push(result.newRevision);
      tips.set(String(logicalId), result.newRevision);
    } else {
      tips.set(String(logicalId), result.tipRevision);
    }
    if (result.audit) pendingAudits.push(result.audit);
  }

  await insertRevisionsInOrder(store, pendingRevisions);

  const snapshotId = resolveSnapshotId(pack);
  const auditEntries = pendingAudits.map((a) => ({
    organizationId,
    actorUserId: userId,
    action: a.action,
    reviewId,
    packId,
    logicalId: a.logicalId,
    fromRevisionId: a.fromRevisionId,
    toRevisionId: a.toRevisionId,
    note: a.note,
    reasonCode: a.reasonCode || null,
    snapshotId,
    requestId,
  }));
  if (recordGate1AuditBatch) {
    await recordGate1AuditBatch(auditEntries);
  } else if (recordGate1Audit) {
    for (const entry of auditEntries) {
      await recordGate1Audit(entry);
    }
  }

  ensureDraftReview(nextProposal);
  nextProposal.review.summary = computeReviewSummary(nextProposal);

  const tipRevisionByLogicalId = {};
  for (const [k, v] of tips.entries()) {
    tipRevisionByLogicalId[k] = v.revisionId;
    // Ensure every tip has a decision projection with revisionId when decided
    const d = nextProposal.review.decisions?.[k];
    if (d && !d.revisionId) {
      nextProposal.review.decisions[k] = { ...d, revisionId: v.revisionId };
    }
  }

  return {
    proposal: nextProposal,
    tips,
    tipRevisionByLogicalId,
    reviewId,
  };
}

/**
 * Build immutable GateSubmission from current decisions + tips.
 */
function buildSubmissionFromBatchResult({
  pack,
  proposal,
  reviewId,
  sequenceNo,
  userId,
  organizationId,
  tipRevisionByLogicalId,
}) {
  const manifest = buildManifestFromDecisions(
    proposal?.review?.decisions || {},
    tipRevisionByLogicalId
  );
  // Include baseline tips even without decision (for blocking FR completeness PO view)
  const seen = new Set(manifest.map((m) => m.logicalId));
  for (const [logicalId, revisionId] of Object.entries(tipRevisionByLogicalId || {})) {
    if (seen.has(logicalId)) continue;
    const d = proposal?.review?.decisions?.[logicalId];
    if (!d?.action) continue;
    manifest.push({ logicalId, revisionId, action: d.action });
  }

  return buildGateSubmissionDoc({
    organizationId,
    projectId: pack.projectId ? String(pack.projectId) : null,
    packId: String(pack._id || pack.id || pack.packId),
    reviewId,
    sequenceNo,
    revisionManifest: manifest,
    snapshotId: resolveSnapshotId(pack),
    reviewPolicyVersion: REVIEW_POLICY_VERSION,
    submittedBy: userId,
  });
}

function createMemoryRevisionStore() {
  const rows = [];
  return {
    rows,
    async insertRevision(doc) {
      rows.push(JSON.parse(JSON.stringify(doc)));
      return doc;
    },
    async insertRevisions(docs) {
      for (const doc of docs) rows.push(JSON.parse(JSON.stringify(doc)));
      return docs;
    },
    async listTipsByPack(packId) {
      return rows.filter((r) => String(r.packId) === String(packId));
    },
  };
}

/**
 * Mongoose-backed store for ArtifactRevision (fail-closed insert).
 */
function toArtifactRevisionRecord(doc) {
  return {
    revisionId: doc.revisionId,
    organizationId: doc.organizationId,
    projectId: doc.projectId || null,
    packId: doc.packId,
    reviewId: doc.reviewId || null,
    artifactType: doc.artifactType,
    logicalId: doc.logicalId,
    section: doc.section || '',
    revisionNo: doc.revisionNo,
    parentRevisionId: doc.parentRevisionId || null,
    origin: doc.origin,
    content: doc.content,
    contentHash: doc.contentHash,
    snapshotId: doc.snapshotId || null,
    createdBy: doc.createdBy || null,
    createdByType: doc.createdByType || 'SYSTEM',
  };
}

function createMongooseRevisionStore(ArtifactRevisionModel) {
  return {
    async insertRevision(doc) {
      const created = await ArtifactRevisionModel.create(toArtifactRevisionRecord(doc));
      return created.toObject ? created.toObject() : created;
    },
    async insertRevisions(docs) {
      return ArtifactRevisionModel.insertMany(docs.map(toArtifactRevisionRecord), {
        ordered: true,
      });
    },
    async listTipsByPack(packId) {
      // Latest revisionNo per logicalId
      const rows = await ArtifactRevisionModel.find({ packId })
        .sort({ logicalId: 1, revisionNo: -1 })
        .lean();
      const seen = new Set();
      const tips = [];
      for (const r of rows) {
        const id = String(r.logicalId);
        if (seen.has(id)) continue;
        seen.add(id);
        tips.push(r);
      }
      return tips;
    },
  };
}

module.exports = {
  GATE1_AUDIT_ACTIONS,
  GATE1_CREATE_ALLOWED_SECTIONS,
  REVIEW_POLICY_VERSION,
  actionToAuditEvent,
  resolveSnapshotId,
  tipMapFromRevisions,
  ensureBaselineRevisions,
  buildBaselineRevisions,
  applyOneDecisionPure,
  applyCreateDecisionPure,
  normalizeDecisionEntries,
  applyGate1DecisionBatch,
  buildSubmissionFromBatchResult,
  createMemoryRevisionStore,
  createMongooseRevisionStore,
  newReviewId,
};
