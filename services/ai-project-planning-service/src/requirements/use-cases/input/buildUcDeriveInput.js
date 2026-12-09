const { overviewBits, withSemantic } = require('../../shared/input/sectionInputHelpers');
const { UC_DERIVE_INSTRUCTION } = require('../prompt/ucDeriveInstruction');

function buildUcDeriveInput(pack, opts = {}) {
  return withSemantic(
    {
      engineId: 'uc',
      mode: 'raw_derive_v2',
      focus: 'use_cases',
      task: 'derive_use_cases',
      deriveInstruction: UC_DERIVE_INSTRUCTION,
      overview: overviewBits(pack),
    },
    pack,
    opts
  );
}

module.exports = { buildUcDeriveInput };
