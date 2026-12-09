/** Blueprint dateKey (YYYY-MM-DD) or Date → Mongo Date (UTC noon). */
function toImportTaskDate(value) {
  if (value == null || value === '') return null;
  if (value instanceof Date && !Number.isNaN(value.getTime())) return value;
  const key = String(value).trim().match(/^(\d{4}-\d{2}-\d{2})/)?.[1];
  if (key) return new Date(`${key}T12:00:00.000Z`);
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? null : d;
}

module.exports = { toImportTaskDate };
