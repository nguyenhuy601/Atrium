import { useEffect, useRef } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { useSocket } from '../../../context/SocketContext';
import { queryKeys } from '../../../lib/queryKeys';

export const PROJECT_PROMOTION_EVENT = 'project:promotion';

/** Hub queries a completed promotion job makes stale. */
function staleKeysForJob(jobKey, pid) {
  const members = [...queryKeys.projectHub.all, 'members', pid];
  const boards = [...queryKeys.projectHub.all, 'boards', pid];
  const boardDetails = [...queryKeys.projectHub.all, 'board'];
  switch (jobKey) {
    case 'board':
      return [boards, boardDetails, queryKeys.projectHub.planningItems(pid), queryKeys.projectHub.overview(pid)];
    case 'assignment':
      return [members, boardDetails, queryKeys.projectHub.planningItems(pid)];
    case 'schedule':
      return [boardDetails, queryKeys.projectHub.planningItems(pid)];
    case 'sprint':
      return [queryKeys.projectHub.sprints(pid), boardDetails];
    case 'dependency':
      return [boardDetails];
    case 'risk':
      return [queryKeys.projectHub.overview(pid)];
    default:
      return [];
  }
}

export function patchHubProjectPromotion(queryClient, projectId, promotion) {
  const pid = String(projectId || '').trim();
  if (!pid || !promotion) return;
  queryClient.setQueryData(queryKeys.projectHub.project(pid), (prev) =>
    prev && typeof prev === 'object' ? { ...prev, executionPromotion: promotion } : prev
  );
}

/**
 * Live Phase 2 initialization: patches `executionPromotion` on the hub project and refreshes
 * only the areas whose job just completed.
 */
export function useProjectPromotionRealtime(projectId) {
  const queryClient = useQueryClient();
  const { on, off, connected } = useSocket();
  const completedRef = useRef(new Set());
  const pid = String(projectId || '').trim();

  useEffect(() => {
    completedRef.current = new Set();
  }, [pid]);

  useEffect(() => {
    if (!connected || !pid) return undefined;
    const onPromotion = (payload = {}) => {
      if (String(payload.projectId || '') !== pid || !payload.promotion) return;
      patchHubProjectPromotion(queryClient, pid, payload.promotion);
      const jobs = Array.isArray(payload.promotion.jobs) ? payload.promotion.jobs : [];
      for (const job of jobs) {
        const mark = `${payload.promotion.promotionId}:${job.key}:${job.attempts}`;
        if (job.status !== 'completed' || completedRef.current.has(mark)) continue;
        completedRef.current.add(mark);
        for (const queryKey of staleKeysForJob(job.key, pid)) {
          queryClient.invalidateQueries({ queryKey });
        }
      }
    };
    on(PROJECT_PROMOTION_EVENT, onPromotion);
    return () => off(PROJECT_PROMOTION_EVENT, onPromotion);
  }, [connected, on, off, pid, queryClient]);
}
