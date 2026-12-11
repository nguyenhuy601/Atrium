import DashboardAIHero from './DashboardAIHero';
import DashboardBoardHealth from './DashboardBoardHealth';
import DashboardOverdueList from './DashboardOverdueList';
import DashboardPendingBanner from './DashboardPendingBanner';
import DashboardRoleBanner from './DashboardRoleBanner';
import CommunicateOverviewCharts from './CommunicateOverviewCharts';
import {
  FIGMA_DASH_INNER,
  FIGMA_DASH_LEVEL_1,
  FIGMA_DASH_LEVEL_3,
  FIGMA_DASH_PAGE,
  FIGMA_DASH_TWO_COL,
} from './figmaDashboardClasses';
import { useAppStrings } from '../../locales/appStrings';
import { AdminLoadErrorState } from '../adminUsers/adminPanelStates';
import { buildProjectsPickerPath } from '../../utils/suitePathUtils';

/**
 * Tổng quan suite Giao tiếp: cùng dữ liệu dashboard, đọc bằng biểu đồ.
 * Suite Cộng tác tiếp tục dùng DashboardFigmaView.
 */
export default function CommunicateOverviewView({
  isGuest,
  isPersonal,
  greetingShort,
  displayName,
  aiInsights,
  periodKey,
  periodFilter,
  periodSummary,
  heroStats,
  metricCards,
  performanceStats,
  performanceMiniStats,
  hideRoleBanner = false,
  loadError = '',
  onRetry,
  retryBusy = false,
  roleTitle = '',
  roleHint = '',
  showWorkAnalytics = false,
  boardHealth = [],
  overdueItems = [],
  onBoardClick,
  onOverdueClick,
  insightPreview = false,
  onNavigate,
  pendingBannerLabel,
  onPendingClick,
  activitySeries = [],
  metricsLoading = false,
  tasksUnavailable = false,
}) {
  const { t } = useAppStrings();

  return (
    <div className={FIGMA_DASH_PAGE}>
      <div className={FIGMA_DASH_INNER}>
        {loadError ? (
          <AdminLoadErrorState
            message={loadError}
            onRetry={onRetry}
            disabled={retryBusy}
            className="motion-safe:animate-fade-in-fast"
          />
        ) : null}
        <section className={FIGMA_DASH_LEVEL_1} aria-label={t('dashboard.ariaOverview')}>
          {!hideRoleBanner && (isGuest || isPersonal || roleHint) && (
            <DashboardRoleBanner isGuest={isGuest} title={roleTitle} hint={roleHint} />
          )}
          <DashboardAIHero
            key={periodKey}
            greeting={greetingShort}
            userName={displayName}
            insights={aiInsights}
            periodSummary={periodSummary}
            heroStats={heroStats}
            insightPreview={insightPreview}
          />
        </section>

        {periodFilter}

        <section aria-label={t('dashboard.ariaKpi')}>
          <CommunicateOverviewCharts
            metricCards={metricCards}
            activitySeries={activitySeries}
            performanceStats={performanceStats}
            performanceMiniStats={performanceMiniStats}
            showWorkAnalytics={showWorkAnalytics}
            metricsLoading={metricsLoading}
          />
        </section>

        <section className={FIGMA_DASH_LEVEL_3} aria-label={t('dashboard.ariaAnalytics')}>
          {showWorkAnalytics && (
            <div
              className={
                boardHealth?.length > 0 ? FIGMA_DASH_TWO_COL : undefined
              }
            >
              <DashboardOverdueList items={overdueItems} onItemClick={onOverdueClick} loading={metricsLoading} unavailable={tasksUnavailable} />
              {boardHealth?.length > 0 ? (
                <DashboardBoardHealth
                  boards={boardHealth}
                  onBoardClick={onBoardClick}
                  onViewAll={() => onNavigate(buildProjectsPickerPath(''))}
                />
              ) : null}
            </div>
          )}

          <DashboardPendingBanner label={pendingBannerLabel} onClick={onPendingClick} />
        </section>
      </div>
    </div>
  );
}
