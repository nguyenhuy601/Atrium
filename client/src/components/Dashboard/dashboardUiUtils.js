import {
  AlertTriangle,
  Bell,
  Building2,
  CalendarClock,
  CheckCircle2,
  FolderKanban,
  ListTodo,
  MessageCircle,
  Timer,
  Users,
} from 'lucide-react';

export const METRIC_ICON_MAP = {
  org: Building2,
  tasks: CheckCircle2,
  friends: Users,
  notify: Bell,
  comms: MessageCircle,
  personnel: Users,
  ontime: CheckCircle2,
  response: Timer,
  overdue: AlertTriangle,
  dueWeek: CalendarClock,
  myOpen: ListTodo,
  open: FolderKanban,
};

export const METRIC_COLOR_MAP = {
  org: { color: '#2563EB', bg: 'rgba(37,99,235,0.08)' },
  tasks: { color: '#F97316', bg: 'rgba(249,115,22,0.08)' },
  friends: { color: '#10B981', bg: 'rgba(16,185,129,0.08)' },
  notify: { color: '#06B6D4', bg: 'rgba(6,182,212,0.08)' },
  comms: { color: '#2563EB', bg: 'rgba(37,99,235,0.08)' },
  personnel: { color: '#10B981', bg: 'rgba(16,185,129,0.08)' },
  ontime: { color: '#8B5CF6', bg: 'rgba(139,92,246,0.08)' },
  response: { color: '#F59E0B', bg: 'rgba(245,158,11,0.08)' },
  overdue: { color: '#EF4444', bg: 'rgba(239,68,68,0.08)' },
  dueWeek: { color: '#F59E0B', bg: 'rgba(245,158,11,0.08)' },
  myOpen: { color: '#2563EB', bg: 'rgba(37,99,235,0.08)' },
  open: { color: '#8B5CF6', bg: 'rgba(139,92,246,0.08)' },
};

export function hashColorForSeed(seed) {
  const palette = ['#2563EB', '#10B981', '#06B6D4', '#8B5CF6', '#F59E0B', '#EF4444'];
  const text = String(seed || '');
  let hash = 0;
  for (let i = 0; i < text.length; i += 1) {
    hash = text.charCodeAt(i) + ((hash << 5) - hash);
  }
  return palette[Math.abs(hash) % palette.length];
}

export function getInitials(name) {
  const parts = String(name || '')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (!parts.length) return '?';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0] || ''}${parts[parts.length - 1][0] || ''}`.toUpperCase();
}

export function dayKeyFromDate(value) {
  const d = value ? new Date(value) : null;
  if (!d || Number.isNaN(d.getTime())) return '';
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export function buildDashboardRange(period, now = new Date()) {
  const year = now.getFullYear();
  const month = now.getMonth();
  let start = new Date(year, month, 1);
  let end = new Date(year, month + 1, 1);
  if (period === 'week') {
    const offset = (now.getDay() + 6) % 7;
    start = new Date(year, month, now.getDate() - offset);
    end = new Date(year, month, now.getDate() - offset + 7);
  } else if (period === 'year') {
    start = new Date(year, 0, 1);
    end = new Date(year + 1, 0, 1);
  }
  return {
    from: start.toISOString(),
    to: end.toISOString(),
    timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone,
  };
}

export function buildDashboardActivitySeries({ from, to }, period, locale, messages, meetings) {
  const monthly = period === 'year';
  const end = new Date(to);
  const dateLocale = locale === 'en' ? 'en-US' : 'vi-VN';
  const format = new Intl.DateTimeFormat(
    dateLocale,
    monthly ? { month: 'short' } : { day: 'numeric', month: 'numeric' }
  );
  const buckets = new Map();
  for (const day = new Date(from); day < end;) {
    const key = dayKeyFromDate(day).slice(0, monthly ? 7 : 10);
    buckets.set(key, {
      day: format.format(day),
      messages: Array.isArray(messages) ? 0 : null,
      meetings: Array.isArray(meetings) ? 0 : null,
    });
    if (monthly) day.setMonth(day.getMonth() + 1);
    else day.setDate(day.getDate() + 1);
  }
  for (const [field, rows] of [['messages', messages], ['meetings', meetings]]) {
    for (const row of rows || []) {
      const bucket = buckets.get(String(row._id).slice(0, monthly ? 7 : 10));
      if (bucket) bucket[field] += Number(row.count) || 0;
    }
  }
  return [...buckets.values()];
}
