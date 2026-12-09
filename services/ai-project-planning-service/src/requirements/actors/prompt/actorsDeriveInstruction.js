const ACTORS_DERIVE_INSTRUCTION =
  'Propose distinct human/system actors from FR.actor fields, requirementUnderstanding.actors, ' +
  'expectedUsers, and BRQ stakeholders. Do not invent unrelated roles. ' +
  'JSON: actors[] with id, name, type(human|system), relatedFrIds, sourceRefs. Max 10.';

module.exports = { ACTORS_DERIVE_INSTRUCTION };
