/**
 * Helpers shared by per-section derive inputs (BR, UC, BPM, Data, NFR, Scope, Actors).
 */

const { buildSemanticDeriveContext } = require('./buildSemanticDeriveContext');

function asArray(value) {
  return Array.isArray(value) ? value : [];
}

function clip(value, max = 160) {
  const t = String(value ?? '').trim();
  if (t.length <= max) return t;
  return `${t.slice(0, max)}…`;
}

function overviewBits(pack) {
  const ov = pack?.overview && typeof pack.overview === 'object' ? pack.overview : {};
  return {
    projectName: clip(ov.requirementName || ov.projectName || ov.name, 120),
    objective: clip(ov.projectObjective || ov.problemStatement || ov.summary, 400),
    scope: clip(ov.businessScope || ov.scope, 400),
    constraint: clip(ov.constraint, 280),
    assumption: clip(ov.assumption, 280),
    platform: clip(ov.platform || ov.existingSystem, 120),
    existingSystem: clip(ov.existingSystem, 160),
    integration: clip(ov.integration, 200),
    expectedUsers: clip(ov.expectedUsers || ov.targetUsers, 200),
  };
}

function takeNfrRows(pack, max = 20) {
  return asArray(pack?.nonFunctionalRequirements)
    .slice(0, max)
    .map((r) => ({
      id: String(r.id || r.externalId || '').trim(),
      category: clip(r.category, 80),
      statement: clip(r.statement || r.description || r.name, 400),
      target: clip(r.target || r.metric || '', 120),
    }));
}

function uniqueModules(frRows) {
  const out = [];
  const seen = new Set();
  for (const r of frRows) {
    const m = String(r.module || '').trim();
    if (!m) continue;
    const key = m.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(m);
  }
  return out.slice(0, 16);
}

function withSemantic(base, pack, opts) {
  const sem = buildSemanticDeriveContext(pack, opts);
  return {
    ...base,
    locale: sem.locale,
    languageInstruction: sem.languageInstruction,
    deriveInstruction: [base.deriveInstruction, sem.languageInstruction].filter(Boolean).join(' '),
    frFull: sem.frFull,
    brqFull: sem.brqFull,
    requirementUnderstanding: sem.requirementUnderstanding,
    evidenceRefs: sem.evidenceRefs,
    retrievedContext: sem.retrievedContext,
    // Keep frSlim alias as frFull for older prompt/quality paths that still read frSlim
    frSlim: sem.frFull,
    brqSlim: sem.brqFull,
  };
}

module.exports = {
  overviewBits,
  takeNfrRows,
  uniqueModules,
  withSemantic,
};
