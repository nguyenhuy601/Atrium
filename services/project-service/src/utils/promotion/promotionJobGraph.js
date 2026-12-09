/**
 * Gate 2 promotion job graph — pure, shared by accept / runner / UI slim / tests.
 * Board builds the execution tree the other jobs attach to; risk is standalone.
 */

const PROMOTION_JOB_KEYS = Object.freeze([
  'board',
  'assignment',
  'schedule',
  'sprint',
  'dependency',
  'risk',
]);

const PROMOTION_JOB_DEPENDENCIES = Object.freeze({
  board: Object.freeze([]),
  assignment: Object.freeze(['board']),
  schedule: Object.freeze(['board']),
  sprint: Object.freeze(['board']),
  dependency: Object.freeze(['board']),
  risk: Object.freeze([]),
});

const PROMOTION_JOB_STATUSES = Object.freeze([
  'pending',
  'queued',
  'running',
  'completed',
  'failed',
]);

const PROMOTION_STATUSES = Object.freeze(['accepted', 'running', 'completed', 'needs_attention']);

/** Project lifecycle states reached through Gate 2 promote. */
const PROMOTED_PROJECT_STATUSES = new Set(['in_development', 'qa_uat', 'release_handover']);

const SETTLED_JOB_STATUSES = new Set(['completed']);
const ACTIVE_JOB_STATUSES = new Set(['queued', 'running']);

function buildInitialJobs(keys = PROMOTION_JOB_KEYS) {
  const wanted = new Set(keys);
  return PROMOTION_JOB_KEYS.filter((k) => wanted.has(k)).map((key) => ({
    key,
    status: 'pending',
    attempts: 0,
    errorCode: '',
    error: '',
    queuedAt: null,
    startedAt: null,
    completedAt: null,
    stats: {},
  }));
}

/** Pending jobs whose in-promotion dependencies are all completed. */
function readyJobKeys(jobs = []) {
  const byKey = new Map(jobs.map((j) => [j.key, j]));
  return jobs
    .filter((j) => j.status === 'pending')
    .filter((j) =>
      (PROMOTION_JOB_DEPENDENCIES[j.key] || []).every((dep) => {
        const d = byKey.get(dep);
        return !d || SETTLED_JOB_STATUSES.has(d.status);
      })
    )
    .map((j) => j.key);
}

function derivePromotionStatus(jobs = []) {
  if (!jobs.length) return 'completed';
  if (jobs.every((j) => j.status === 'completed')) return 'completed';
  if (jobs.some((j) => ACTIVE_JOB_STATUSES.has(j.status))) return 'running';
  if (readyJobKeys(jobs).length) return 'running';
  if (jobs.some((j) => j.status === 'failed')) return 'needs_attention';
  return 'accepted';
}

function jobProgress(jobs = []) {
  return {
    done: jobs.filter((j) => j.status === 'completed').length,
    total: jobs.length,
  };
}

function failedJobKeys(jobs = []) {
  return jobs.filter((j) => j.status === 'failed').map((j) => j.key);
}

const SLIM_STAT_KEYS = Object.freeze([
  'planningItems',
  'cards',
  'membersSeeded',
  'membersFailed',
  'alreadyMembers',
  'assigned',
  'scheduled',
  'sprintsCreated',
  'tasksSprintLinked',
  'dependenciesSeeded',
  'risksSeeded',
]);

function slimStats(stats) {
  if (!stats || typeof stats !== 'object') return {};
  const out = {};
  for (const k of SLIM_STAT_KEYS) {
    if (Number.isFinite(Number(stats[k]))) out[k] = Number(stats[k]);
  }
  return out;
}

/** Response / GET-project projection — no snapshot, no actor, no options. */
function toPromotionSlim(promotion) {
  if (!promotion) return null;
  const jobs = Array.isArray(promotion.jobs) ? promotion.jobs : [];
  return {
    promotionId: String(promotion._id),
    packId: promotion.packId ? String(promotion.packId) : null,
    packVersion: Number(promotion.packVersion || 0),
    status: promotion.status || derivePromotionStatus(jobs),
    progress: jobProgress(jobs),
    jobs: jobs.map((j) => ({
      key: j.key,
      status: j.status,
      attempts: Number(j.attempts || 0),
      errorCode: j.errorCode || '',
      stats: slimStats(j.stats),
    })),
    createdAt: promotion.createdAt || null,
    completedAt: promotion.completedAt || null,
  };
}

module.exports = {
  PROMOTION_JOB_KEYS,
  PROMOTION_JOB_DEPENDENCIES,
  PROMOTION_JOB_STATUSES,
  PROMOTION_STATUSES,
  PROMOTED_PROJECT_STATUSES,
  buildInitialJobs,
  readyJobKeys,
  derivePromotionStatus,
  jobProgress,
  failedJobKeys,
  toPromotionSlim,
};
