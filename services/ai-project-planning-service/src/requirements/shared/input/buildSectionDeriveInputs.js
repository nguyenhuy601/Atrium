/**
 * Per-section derive inputs — full semantic context (FR full + FR + evidence + locale).
 * Avoid aggressive FR slim that drops description/AC.
 */

const { buildBgDeriveInput } = require('../../business-goals/input/buildBgDeriveInput');
const { buildBrDeriveInput } = require('../../business-rules/input/buildBrDeriveInput');
const { buildUcDeriveInput } = require('../../use-cases/input/buildUcDeriveInput');
const { buildBpmDeriveInput } = require('../../processes/input/buildBpmDeriveInput');
const { buildDataDeriveInput } = require('../../data-entities/input/buildDataDeriveInput');
const { buildNfrDeriveInput } = require('../../non-functional/input/buildNfrDeriveInput');
const { buildScopeDeriveInput } = require('../../scope/input/buildScopeDeriveInput');
const { buildActorsDeriveInput } = require('../../actors/input/buildActorsDeriveInput');
const {
  buildSemanticDeriveContext,
  takeFrFull,
  takeBrqFull,
} = require('./buildSemanticDeriveContext');
const { overviewBits } = require('./sectionInputHelpers');

/**
 * @param {string} engineId
 * @param {object} pack
 * @param {object} [opts]
 */
function buildDeriveInputForSection(engineId, pack, opts = {}) {
  const id = String(engineId || '').toLowerCase();
  if (id === 'bg') {
    // BG keeps its own slim V2 contract — do not attach frFull (would duplicate requirements[]).
    const base = buildBgDeriveInput(pack, opts);
    const sem = buildSemanticDeriveContext(pack, opts);
    return {
      ...base,
      locale: sem.locale,
      languageInstruction: sem.languageInstruction,
      deriveInstruction: [base.deriveInstruction, sem.languageInstruction].filter(Boolean).join(' '),
      requirementUnderstanding: sem.requirementUnderstanding || undefined,
      retrievedContext: sem.retrievedContext,
    };
  }
  if (id === 'br') return buildBrDeriveInput(pack, opts);
  if (id === 'uc') return buildUcDeriveInput(pack, opts);
  if (id === 'bpm') return buildBpmDeriveInput(pack, opts);
  if (id === 'data') return buildDataDeriveInput(pack, opts);
  if (id === 'nfr') return buildNfrDeriveInput(pack, opts);
  if (id === 'scope') return buildScopeDeriveInput(pack, opts);
  if (id === 'actors') return buildActorsDeriveInput(pack, opts);
  const sem = buildSemanticDeriveContext(pack, opts);
  return {
    engineId: id,
    mode: 'raw_derive_v2',
    overview: overviewBits(pack),
    ...sem,
    frSlim: sem.frFull,
    brqSlim: sem.brqFull,
  };
}

module.exports = {
  buildDeriveInputForSection,
  buildBrDeriveInput,
  buildUcDeriveInput,
  buildBpmDeriveInput,
  buildDataDeriveInput,
  buildNfrDeriveInput,
  buildScopeDeriveInput,
  buildActorsDeriveInput,
  takeFrFull,
  takeBrqFull,
};
