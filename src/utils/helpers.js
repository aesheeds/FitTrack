import { CATEGORY_COLORS } from './constants';

export function generateId() {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

// Parse a YYYY-MM-DD string as LOCAL midnight, not UTC midnight.
// new Date("2026-04-29") → UTC midnight → wrong day for UTC- timezones.
// new Date("2026-04-29T00:00:00") → local midnight → correct.
function localDate(isoString) {
  return new Date(isoString + 'T00:00:00');
}

export function formatDate(isoString) {
  if (!isoString) return '';
  return localDate(isoString).toLocaleDateString('en-US', {
    month: 'short', day: 'numeric', year: 'numeric',
  });
}

export function formatDuration(seconds) {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = seconds % 60;
  if (h > 0) return `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

// Always returns today's date in the LOCAL timezone as YYYY-MM-DD.
// new Date().toISOString() gives UTC date — wrong after 8pm EST.
export function getTodayISO() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getCategoryBadgeClass(category) {
  return `badge badge-${CATEGORY_COLORS[category] ?? 'gray'}`;
}

export function calcStreak(logs) {
  if (!logs.length) return 0;
  const completed = [...new Set(
    logs.filter(l => l.status === 'Completed').map(l => l.date)
  )].sort((a, b) => b.localeCompare(a));

  if (!completed.length) return 0;

  const today = getTodayISO();
  // Compute yesterday using local date arithmetic, not UTC subtraction.
  const yd = new Date();
  yd.setDate(yd.getDate() - 1);
  const yesterday = `${yd.getFullYear()}-${String(yd.getMonth() + 1).padStart(2, '0')}-${String(yd.getDate()).padStart(2, '0')}`;

  if (completed[0] !== today && completed[0] !== yesterday) return 0;

  let streak = 1;
  for (let i = 1; i < completed.length; i++) {
    // Use noon to avoid DST transitions shifting the diff by ±1 hour.
    const prev = new Date(completed[i - 1] + 'T12:00:00');
    const curr = new Date(completed[i]     + 'T12:00:00');
    const diff = (prev - curr) / 86400000;
    if (diff === 1) streak++;
    else break;
  }
  return streak;
}
