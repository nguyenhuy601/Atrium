/**
 * In-memory AI HITL workspace.
 * Monitor ↔ Review changes the URL (/ai-hitl ↔ /ai-hitl/review), which remounts
 * the page. This keeps the last pack so that remount does not replay the loader.
 */

let snapshot = null;

export function readHitlWorkspaceSnapshot(projectId, organizationId = '') {
  if (!snapshot?.pack || !snapshot.packId) return null;
  if (String(snapshot.projectId || '') !== String(projectId || '')) return null;
  const org = String(organizationId || '').trim();
  const snapOrg = String(snapshot.organizationId || '').trim();
  if (org && snapOrg && org !== snapOrg) return null;
  return snapshot;
}

export function writeHitlWorkspaceSnapshot(next) {
  const projectId = String(next?.projectId || '').trim();
  const packId = String(next?.packId || '').trim();
  if (!projectId || !packId || !next?.pack) return;
  snapshot = {
    projectId,
    organizationId: String(next.organizationId || '').trim(),
    packId,
    pack: next.pack,
    liveRun: next.liveRun ?? null,
    gate1Decisions:
      next.gate1Decisions && typeof next.gate1Decisions === 'object'
        ? { ...next.gate1Decisions }
        : {},
    gate2Decisions:
      next.gate2Decisions && typeof next.gate2Decisions === 'object'
        ? { ...next.gate2Decisions }
        : {},
    gate1SeedKey: next.gate1SeedKey ?? null,
    gate2SeedKey: next.gate2SeedKey ?? null,
  };
}

/** Test-only reset. */
export function clearHitlWorkspaceSnapshot() {
  snapshot = null;
}
