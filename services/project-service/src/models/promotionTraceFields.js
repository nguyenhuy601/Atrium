const mongoose = require('../db');

/** Gate 2 promotion lineage on execution entities materialized from a Planning Pack. */
function promotionTraceFields() {
  return {
    promotionId: {
      type: mongoose.Schema.Types.ObjectId,
      default: null,
      index: true,
    },
    sourcePackId: {
      type: mongoose.Schema.Types.ObjectId,
      default: null,
    },
    sourcePackHash: {
      type: String,
      trim: true,
      default: '',
      maxlength: 64,
    },
  };
}

module.exports = { promotionTraceFields };
