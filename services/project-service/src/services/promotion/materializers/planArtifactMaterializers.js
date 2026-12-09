/**
 * Sprint / Dependency / Risk jobs — thin adapters over gate2PromoteMaterialize.
 */

const {
  materializeGate2Sprints,
  materializeGate2Dependencies,
  materializeGate2Risks,
} = require('../../gate2PromoteMaterialize.service');
const { loadBlueprintIdMap } = require('./promotionJobContext');

function baseArgs(ctx) {
  return {
    userId: ctx.actorUserId,
    organizationId: ctx.organizationId,
    projectId: ctx.projectId,
    container: ctx.container,
    trace: ctx.trace,
  };
}

async function runSprintJob(ctx) {
  const stats = await materializeGate2Sprints({
    ...baseArgs(ctx),
    boardId: ctx.boardId,
    packId: ctx.packId,
    blueprintIdMap: await loadBlueprintIdMap(ctx),
  });
  return { ...stats, warnings: stats.warnings.slice(0, 20) };
}

async function runDependencyJob(ctx) {
  return materializeGate2Dependencies({
    ...baseArgs(ctx),
    blueprintIdMap: await loadBlueprintIdMap(ctx),
  });
}

async function runRiskJob(ctx) {
  return materializeGate2Risks(baseArgs(ctx));
}

module.exports = { runSprintJob, runDependencyJob, runRiskJob };
