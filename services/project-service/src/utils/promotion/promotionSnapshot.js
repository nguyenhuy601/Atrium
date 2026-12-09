/**
 * Frozen Planning Pack snapshot for one Gate 2 promotion (pure).
 * All materializers read this copy, so every job sees the same pack version.
 */

const crypto = require('crypto');

/** Fields that change because of promotion itself (or bookkeeping) — excluded from the hash. */
const VOLATILE_PACK_FIELDS = Object.freeze(['createdAt', 'updatedAt', '__v', 'status']);
const VOLATILE_AI_FIELDS = Object.freeze(['gate2Promote']);

function toPlainJson(value) {
  return JSON.parse(JSON.stringify(value ?? null));
}

function stableStringify(value) {
  if (Array.isArray(value)) return `[${value.map(stableStringify).join(',')}]`;
  if (value && typeof value === 'object') {
    const keys = Object.keys(value).sort();
    return `{${keys.map((k) => `${JSON.stringify(k)}:${stableStringify(value[k])}`).join(',')}}`;
  }
  return JSON.stringify(value);
}

/**
 * @param {object} pack — RequirementPack doc or lean object
 * @returns {{ snapshot: object, packContentHash: string, packVersion: number }}
 */
function buildPromotionSnapshot(pack) {
  const raw = pack?.toObject ? pack.toObject() : pack;
  if (!raw || typeof raw !== 'object') {
    throw new TypeError('buildPromotionSnapshot: pack is required');
  }
  const snapshot = toPlainJson(raw);
  for (const f of VOLATILE_PACK_FIELDS) delete snapshot[f];
  if (snapshot.aiAnalysis && typeof snapshot.aiAnalysis === 'object') {
    for (const f of VOLATILE_AI_FIELDS) delete snapshot.aiAnalysis[f];
  }
  const packContentHash = crypto.createHash('sha256').update(stableStringify(snapshot)).digest('hex');
  return {
    snapshot,
    packContentHash,
    packVersion: Number.isFinite(Number(raw.__v)) ? Number(raw.__v) : 0,
  };
}

module.exports = {
  buildPromotionSnapshot,
  stableStringify,
  VOLATILE_PACK_FIELDS,
};
