const {
  buildSemanticDeriveContext,
  takeFrFull,
} = require('../../shared/input/buildSemanticDeriveContext');
const { overviewBits, uniqueModules, withSemantic } = require('../../shared/input/sectionInputHelpers');
const { DATA_DERIVE_INSTRUCTION } = require('../prompt/dataDeriveInstruction');

function buildDataDeriveInput(pack, opts = {}) {
  const sem = buildSemanticDeriveContext(pack, opts);
  const ov = overviewBits(pack);
  const frForModules = takeFrFull(pack, opts, 32);
  return withSemantic(
    {
      engineId: 'data',
      mode: 'raw_derive_v2',
      focus: 'domain_entities',
      task: 'derive_domain_entities',
      deriveInstruction: DATA_DERIVE_INSTRUCTION,
      projectContext: {
        projectName: ov.projectName,
        objective: ov.objective,
        scope: ov.scope,
      },
      modules: uniqueModules(frForModules),
      forbidNames: String(ov.expectedUsers || '')
        .split(/[,;/|]+/)
        .map((s) => s.trim())
        .filter(Boolean)
        .slice(0, 16),
    },
    pack,
    { ...opts, _sem: sem }
  );
}

module.exports = { buildDataDeriveInput };
