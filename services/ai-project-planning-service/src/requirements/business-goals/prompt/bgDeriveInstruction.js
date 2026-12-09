const BG_DERIVE_INSTRUCTION =
  'Derive business goal CANDIDATES. Prefer BRQ.businessGoal as primary signal; use themes + FR id/name only to enrich/split/normalize. Do not invent FR ids. Max 7 goals. Compact JSON: goals[] with goalId, statement, relatedFrIds, sourceRefs (short).';

module.exports = { BG_DERIVE_INSTRUCTION };
