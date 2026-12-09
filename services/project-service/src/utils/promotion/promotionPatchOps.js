/**
 * Bulk patch ops for the assignment / schedule promotion jobs (pure).
 * Only fills empty fields, so a retry or a heal never overwrites edits made after promote.
 */

const { toImportTaskDate } = require('../requirement/importTaskDate');

function isObjectIdLike(raw) {
  return /^[a-f0-9]{24}$/i.test(String(raw || '').trim());
}

/**
 * @param {Array<{ blueprintTaskId: string, assigneeUserId?: string|null }>} rows
 * @param {object} baseFilter — promotedRowsFilter(ctx)
 */
function buildAssigneePatchOps(rows = [], baseFilter = {}) {
  const cardOps = [];
  const planningOps = [];
  for (const row of rows) {
    const bp = String(row?.blueprintTaskId || '').trim();
    const uid = String(row?.assigneeUserId || '').trim();
    if (!bp || !isObjectIdLike(uid)) continue;
    const filter = { ...baseFilter, blueprintTaskId: bp, assigneeId: null };
    cardOps.push({
      updateOne: {
        filter,
        update: {
          $set: { assigneeId: uid },
          $push: { assignments: { userId: uid, slot: 'primary', projectRoleId: null } },
        },
      },
    });
    planningOps.push({ updateOne: { filter, update: { $set: { assigneeId: uid } } } });
  }
  return { cardOps, planningOps };
}

/**
 * @param {Array<{ blueprintTaskId: string, startDate?: string|null, dueDate?: string|null }>} rows
 */
function buildSchedulePatchOps(rows = [], baseFilter = {}) {
  const ops = [];
  for (const row of rows) {
    const bp = String(row?.blueprintTaskId || '').trim();
    if (!bp) continue;
    const startDate = toImportTaskDate(row.startDate);
    const dueDate = toImportTaskDate(row.dueDate);
    if (startDate) {
      ops.push({
        updateOne: {
          filter: { ...baseFilter, blueprintTaskId: bp, startDate: null },
          update: { $set: { startDate } },
        },
      });
    }
    if (dueDate) {
      ops.push({
        updateOne: {
          filter: { ...baseFilter, blueprintTaskId: bp, dueDate: null },
          update: { $set: { dueDate } },
        },
      });
    }
  }
  return ops;
}

module.exports = { buildAssigneePatchOps, buildSchedulePatchOps };
