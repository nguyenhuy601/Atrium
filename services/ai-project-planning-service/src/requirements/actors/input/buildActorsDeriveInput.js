const { takeFrFull } = require('../../shared/input/buildSemanticDeriveContext');
const { overviewBits, withSemantic } = require('../../shared/input/sectionInputHelpers');
const { ACTORS_DERIVE_INSTRUCTION } = require('../prompt/actorsDeriveInstruction');

/**
 * Actors — LLM when deterministic extract empty; grounded on FR.actor + semantic actors + expectedUsers.
 */
function buildActorsDeriveInput(pack, opts = {}) {
  const ov = overviewBits(pack);
  const fr = takeFrFull(pack, opts, 40);
  const actorsFromFr = [];
  const seen = new Set();
  for (const row of fr) {
    const a = String(row.actor || '').trim();
    if (!a) continue;
    const key = a.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    actorsFromFr.push({ name: a, relatedFrIds: row.id ? [row.id] : [] });
  }
  return withSemantic(
    {
      engineId: 'actors',
      mode: 'raw_derive_v2',
      focus: 'actors',
      task: 'derive_actors',
      deriveInstruction: ACTORS_DERIVE_INSTRUCTION,
      overview: ov,
      actorSignals: actorsFromFr,
      expectedUsers: ov.expectedUsers,
    },
    pack,
    opts
  );
}

module.exports = { buildActorsDeriveInput };
