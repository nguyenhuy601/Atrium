const BR_DERIVE_INSTRUCTION =
  'Extract enforceable business rules from FR + requirementUnderstanding + BRQ + evidence. ' +
  'Include formulas when present in Input. Do not invent unrelated policies. ' +
  'JSON: rules[] with id, statement, sourceRefs. Max 10.';

module.exports = { BR_DERIVE_INSTRUCTION };
