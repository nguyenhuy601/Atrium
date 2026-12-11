const MAX_RANGE_MS = 367 * 24 * 60 * 60 * 1000;

function parseDashboardDateRange({ from, to, timeZone } = {}) {
  if (from === undefined && to === undefined && timeZone === undefined) return null;
  if (typeof from !== 'string' || typeof to !== 'string') return false;

  const start = new Date(from);
  const end = new Date(to);
  const duration = end - start;
  if (!Number.isFinite(duration) || duration <= 0 || duration > MAX_RANGE_MS) return false;
  if (timeZone !== undefined && typeof timeZone !== 'string') return false;
  try {
    const zone = new Intl.DateTimeFormat('en', { timeZone: timeZone || 'UTC' }).resolvedOptions().timeZone;
    return { start, end, timeZone: zone };
  } catch {
    return false;
  }
}

function dashboardDayCounts(dateField, timeZone) {
  return {
    $group: {
      _id: { $dateToString: { date: dateField, format: '%Y-%m-%d', timezone: timeZone } },
      count: { $sum: 1 },
    },
  };
}

module.exports = { parseDashboardDateRange, dashboardDayCounts };
