/**
 * HOW planning revision / impact / WBS checkpoint + WHAT FR checkpoint (additive).
 */

module.exports = {
  ...require('./artifact/revisionIds'),
  ...require('./artifact/artifactRevision'),
  ...require('./human-edit/changeEvent'),
  ...require('./impact/impactAssessment'),
  ...require('./manifest/planManifest'),
  ...require('./wbs-pin/wbsCheckpoint'),
  ...require('./fr-pin/frCheckpoint'),
  ...require('./human-edit/humanEditPipeline'),
};
