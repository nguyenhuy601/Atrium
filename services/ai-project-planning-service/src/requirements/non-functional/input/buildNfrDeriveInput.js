const { overviewBits, takeNfrRows, withSemantic } = require('../../shared/input/sectionInputHelpers');
const { NFR_DERIVE_INSTRUCTION } = require('../prompt/nfrDeriveInstruction');

function buildNfrDeriveInput(pack, opts = {}) {
  const ov = overviewBits(pack);
  return withSemantic(
    {
      engineId: 'nfr',
      mode: 'raw_derive_v2',
      focus: 'non_functional_requirements',
      task: 'derive_nfr_candidates',
      deriveInstruction: NFR_DERIVE_INSTRUCTION,
      projectContext: {
        projectName: ov.projectName,
        objective: ov.objective,
        scope: ov.scope,
        platform: ov.platform,
      },
      nfrSlim: takeNfrRows(pack, 12),
    },
    pack,
    { ...opts, profile: 'WHAT_DERIVE_NFR' }
  );
}

module.exports = { buildNfrDeriveInput };
