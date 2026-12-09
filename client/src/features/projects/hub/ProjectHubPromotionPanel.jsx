import { useEffect, useState } from 'react';
import { AlertTriangle, Check, Circle, Loader2, RotateCcw } from 'lucide-react';
import toast from 'react-hot-toast';
import { useQueryClient } from '@tanstack/react-query';
import { useAppStrings } from '../../../locales/appStrings';
import { useSocket } from '../../../context/SocketContext';
import { requirementAPI } from '../../../services/api/requirementAPI';
import { resolveApiErrorMessage } from '../../../utils/resolveApiErrorMessage';
import { queryKeys } from '../../../lib/queryKeys';
import { patchHubProjectPromotion } from './useProjectPromotionRealtime';

const JOB_ORDER = Object.freeze(['board', 'assignment', 'schedule', 'sprint', 'dependency', 'risk']);
const POLL_WHEN_OFFLINE_MS = 5000;
const KNOWN_ERROR_CODES = new Set([
  'ACTOR_LACKS_MEMBERS_MANAGE',
  'PROMOTION_MEMBER_SEED_PARTIAL',
  'PROMOTE_BOARD_REQUIRED',
]);

const STATUS_TONE = Object.freeze({
  completed: 'text-primary',
  failed: 'text-destructive',
  running: 'text-foreground',
  queued: 'text-muted-foreground',
  pending: 'text-muted-foreground',
});

function JobStatusIcon({ status }) {
  if (status === 'completed') return <Check size={14} aria-hidden />;
  if (status === 'failed') return <AlertTriangle size={14} aria-hidden />;
  if (status === 'running' || status === 'queued') {
    return <Loader2 size={14} className="animate-spin" aria-hidden />;
  }
  return <Circle size={14} aria-hidden />;
}

function sortJobs(jobs) {
  return [...jobs].sort((a, b) => JOB_ORDER.indexOf(a.key) - JOB_ORDER.indexOf(b.key));
}

/**
 * Phase 2 initialization progress (Gate 2 promote jobs). Hidden once every job completed.
 */
export default function ProjectHubPromotionPanel({
  projectId,
  organizationId = '',
  promotion = null,
  canRetry = false,
}) {
  const { t } = useAppStrings();
  const queryClient = useQueryClient();
  const { connected } = useSocket();
  const [retryingKey, setRetryingKey] = useState('');
  const isHealOffer = promotion?.status === 'heal_available';
  const isActive = Boolean(promotion) && promotion.status !== 'completed' && !isHealOffer;

  useEffect(() => {
    if (!isActive || connected || !projectId) return undefined;
    const timer = setInterval(() => {
      queryClient.invalidateQueries({ queryKey: queryKeys.projectHub.project(projectId) });
    }, POLL_WHEN_OFFLINE_MS);
    return () => clearInterval(timer);
  }, [isActive, connected, projectId, queryClient]);

  const submitPromotion = async (retryJobKeys, busyKey) => {
    if (!promotion?.packId || !organizationId) return;
    setRetryingKey(busyKey);
    try {
      const res = await requirementAPI.createProjectFromPack(organizationId, promotion.packId, {
        importWorkItems: true,
        applyAssignees: true,
        idempotencyKey: `gate2-phase2:${promotion.packId}`,
        retryJobKeys,
      });
      const next = res?.data?.data?.promotion || res?.data?.promotion || null;
      if (next) patchHubProjectPromotion(queryClient, projectId, next);
    } catch (err) {
      toast.error(resolveApiErrorMessage(err, t('workspace.promotionRetryFail')));
    } finally {
      setRetryingKey('');
    }
  };

  if (isHealOffer && canRetry) {
    return (
      <section
        className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-b border-border bg-surface px-3 py-2 sm:px-4"
        aria-label={t('workspace.promotionPanelAria')}
      >
        <p className="min-w-0 flex-1 text-xs text-muted-foreground">
          {t('workspace.promotionHealHint')}
        </p>
        <button
          type="button"
          onClick={() => submitPromotion([], 'heal')}
          disabled={Boolean(retryingKey)}
          className="inline-flex shrink-0 items-center gap-1 rounded-md border border-border px-2.5 py-1 text-xs font-medium text-foreground hover:bg-muted disabled:opacity-50"
        >
          <RotateCcw size={12} className={retryingKey ? 'animate-spin' : ''} aria-hidden />
          {t('workspace.promotionHealAction')}
        </button>
      </section>
    );
  }

  if (!isActive) return null;

  const jobs = sortJobs(Array.isArray(promotion.jobs) ? promotion.jobs : []);
  const done = promotion.progress?.done ?? jobs.filter((j) => j.status === 'completed').length;
  const total = promotion.progress?.total ?? jobs.length;

  const errorText = (job) =>
    KNOWN_ERROR_CODES.has(job.errorCode)
      ? t(`workspace.promotionError_${job.errorCode}`)
      : t('workspace.promotionErrorGeneric');

  return (
    <section
      className="shrink-0 border-b border-border bg-surface px-3 py-2.5 sm:px-4"
      aria-label={t('workspace.promotionPanelAria')}
      aria-live="polite"
    >
      <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
        <h3 className="text-sm font-semibold text-foreground">
          {t('workspace.promotionPanelTitle', { done, total })}
        </h3>
        <p className="text-xs text-muted-foreground">{t('workspace.promotionPanelHint')}</p>
      </div>
      <ul className="mt-2 grid grid-cols-1 gap-1.5 sm:grid-cols-2 lg:grid-cols-3">
        {jobs.map((job) => (
          <li
            key={job.key}
            className="flex min-w-0 items-center gap-2 rounded-md border border-border px-2.5 py-1.5"
          >
            <span className={`shrink-0 ${STATUS_TONE[job.status] || STATUS_TONE.pending}`}>
              <JobStatusIcon status={job.status} />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-xs font-medium text-foreground">
                {t(`workspace.promotionJob_${job.key}`)}
              </span>
              <span
                className={`block truncate text-[11px] ${STATUS_TONE[job.status] || STATUS_TONE.pending}`}
              >
                {job.status === 'failed' ? errorText(job) : t(`workspace.promotionStatus_${job.status}`)}
              </span>
            </span>
            {job.status === 'failed' && canRetry ? (
              <button
                type="button"
                onClick={() => submitPromotion([job.key], job.key)}
                disabled={Boolean(retryingKey)}
                className="inline-flex shrink-0 items-center gap-1 rounded-md border border-border px-2 py-1 text-[11px] font-medium text-foreground hover:bg-muted disabled:opacity-50"
              >
                <RotateCcw
                  size={12}
                  className={retryingKey === job.key ? 'animate-spin' : ''}
                  aria-hidden
                />
                {t('workspace.promotionRetry')}
              </button>
            ) : null}
          </li>
        ))}
      </ul>
    </section>
  );
}
