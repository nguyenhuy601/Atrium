import { useAppStrings } from '../../locales/appStrings';
import { useLocale } from '../../context/LocaleContext';

const PERIODS = ['week', 'month', 'year'];

export default function DashboardPeriodFilter({ period, range, onChange, loading }) {
  const { t } = useAppStrings();
  const { locale } = useLocale();
  const formatter = new Intl.DateTimeFormat(locale === 'en' ? 'en-US' : 'vi-VN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
  const dates = formatter.formatRange(new Date(range.from), new Date(Date.parse(range.to) - 1));

  return (
    <div className="mb-4 flex flex-wrap items-center justify-between gap-2.5">
      <span className="text-sm font-medium text-foreground" aria-live="polite" aria-busy={loading}>
        {dates}
      </span>
      <div
        role="group"
        aria-label={t('dashboard.period.label')}
        className="inline-flex rounded-xl border border-border bg-background p-1"
      >
        {PERIODS.map((option) => (
          <button
            key={option}
            type="button"
            aria-pressed={period === option}
            onClick={() => onChange(option)}
            className={`min-h-9 rounded-lg px-3.5 text-sm font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${period === option ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:bg-muted hover:text-foreground'}`}
          >
            {t(`dashboard.period.${option}`)}
          </button>
        ))}
      </div>
    </div>
  );
}
