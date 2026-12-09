/**
 * Project role keys for an assignee seeded at Gate 2 promote.
 * Pure — caller passes the org's enabled master-data keys (null = master data off).
 */

const { resolveCanonicalProjectRoleKey } = require('@enterprise/shared/config/masterData');

const DELIVERY_FALLBACK_ROLE_KEY = 'backend_developer';
const LAST_RESORT_ROLE_KEY = 'observer';

/**
 * @param {Iterable<string>} suggestedKeys — planning task suggestedRoleKey values
 * @param {Set<string>|null} enabledKeys
 * @returns {{ roleKeys: string[], fallback: null|'delivery'|'observer' }}
 */
function resolveAssigneeProjectRoleKeys(suggestedKeys, enabledKeys = null) {
  const canonical = [
    ...new Set(
      [...(suggestedKeys || [])]
        .map((k) => {
          const raw = String(k || '').trim().toLowerCase();
          return raw ? resolveCanonicalProjectRoleKey(raw) || raw : '';
        })
        .filter(Boolean)
    ),
  ];
  if (!enabledKeys) {
    return canonical.length
      ? { roleKeys: canonical, fallback: null }
      : { roleKeys: [DELIVERY_FALLBACK_ROLE_KEY], fallback: 'delivery' };
  }
  const allowed = canonical.filter((k) => enabledKeys.has(k));
  if (allowed.length) return { roleKeys: allowed, fallback: null };
  if (enabledKeys.has(DELIVERY_FALLBACK_ROLE_KEY)) {
    return { roleKeys: [DELIVERY_FALLBACK_ROLE_KEY], fallback: 'delivery' };
  }
  return { roleKeys: [LAST_RESORT_ROLE_KEY], fallback: 'observer' };
}

/**
 * userId → suggested role keys from the frozen HOW plan.
 * @param {{ planning?: { tasks?: object[] }, resource?: { assignments?: object[] } }} container
 * @returns {Map<string, Set<string>>}
 */
function suggestedRolesByAssignee(container) {
  const roleByTask = new Map(
    (container?.planning?.tasks || []).map((t) => [
      String(t.id),
      String(t.suggestedRoleKey || '').trim().toLowerCase(),
    ])
  );
  const out = new Map();
  for (const a of container?.resource?.assignments || []) {
    const uid = String(a?.userId || '').trim();
    if (!uid) continue;
    if (!out.has(uid)) out.set(uid, new Set());
    const roleKey = roleByTask.get(String(a.taskId)) || '';
    if (roleKey) out.get(uid).add(roleKey);
  }
  return out;
}

module.exports = {
  DELIVERY_FALLBACK_ROLE_KEY,
  LAST_RESORT_ROLE_KEY,
  resolveAssigneeProjectRoleKeys,
  suggestedRolesByAssignee,
};
