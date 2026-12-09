const { overviewBits, withSemantic } = require('../../shared/input/sectionInputHelpers');
const { BR_DERIVE_INSTRUCTION } = require('../prompt/brDeriveInstruction');

function buildBrDeriveInput(pack, opts = {}) {
  return withSemantic(
    {
      engineId: 'br',
      mode: 'raw_derive_v2',
      focus: 'business_rules',
      task: 'derive_business_rules',
      deriveInstruction: BR_DERIVE_INSTRUCTION,
      overview: overviewBits(pack),
    },
    pack,
    opts
  );
}

module.exports = { buildBrDeriveInput };
