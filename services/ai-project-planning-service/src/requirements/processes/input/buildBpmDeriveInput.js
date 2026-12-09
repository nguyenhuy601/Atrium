const { overviewBits, withSemantic } = require('../../shared/input/sectionInputHelpers');
const { BPM_DERIVE_INSTRUCTION } = require('../prompt/bpmDeriveInstruction');

function buildBpmDeriveInput(pack, opts = {}) {
  return withSemantic(
    {
      engineId: 'bpm',
      mode: 'raw_derive_v2',
      focus: 'business_processes',
      task: 'derive_business_processes',
      deriveInstruction: BPM_DERIVE_INSTRUCTION,
      overview: overviewBits(pack),
    },
    pack,
    opts
  );
}

module.exports = { buildBpmDeriveInput };
