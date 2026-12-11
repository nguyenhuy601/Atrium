import api from './api';
import { unwrapApiData } from '../utils/helpers';

/** GET /api/reports/v1/dashboard/me — report-service dashboard read model. */
export async function fetchDashboardSummary(range, signal) {
  const params = range?.from && range?.to
    ? { from: range.from, to: range.to, timeZone: range.timeZone }
    : undefined;
  const config = { params, signal, skipGlobalErrorHandling: true };
  const [res, messageRes] = await Promise.all([
    api.get('/reports/v1/dashboard/me', config),
    params
      ? api.get('/messages/stats/summary', config).catch(() => null)
      : null,
  ]);
  const data = unwrapApiData(res) ?? res;
  if (data && typeof data === 'object') {
    const rm = res?.headers?.['x-dashboard-rm'] || res?.headers?.['X-Dashboard-Rm'];
    if (rm) data._rm = String(rm).toUpperCase();
    if (params) data.messagesDaily = unwrapApiData(messageRes)?.daily ?? null;
  }
  return data;
}
