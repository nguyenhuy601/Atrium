const { overviewBits, withSemantic } = require('../../shared/input/sectionInputHelpers');
const { SCOPE_DERIVE_INSTRUCTION } = require('../prompt/scopeDeriveInstruction');

function buildScopeDeriveInput(pack, opts = {}) {
  const ov = overviewBits(pack);
  return withSemantic(
    {
      engineId: 'scope',
      mode: 'raw_derive_v2',
      focus: 'scope_in_out',
      task: 'derive_scope_items',
      deriveInstruction: SCOPE_DERIVE_INSTRUCTION,
      projectContext: {
        projectName: ov.projectName,
        objective: ov.objective,
        scope: ov.scope,
      },
    },
    pack,
    opts
  );
}

module.exports = { buildScopeDeriveInput };
