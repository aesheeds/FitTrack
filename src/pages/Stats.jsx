import { useMemo } from 'react';
import { useApp } from '../context/AppContext';
import { CATEGORIES, CATEGORY_COLORS } from '../utils/constants';
import { calcStreak, getCategoryBadgeClass } from '../utils/helpers';
import './Stats.css';

// ── Helpers ────────────────────────────────────────────────────────────────

function formatTime(minutes) {
  if (!minutes) return '0m';
  if (minutes < 60) return `${minutes}m`;
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return m > 0 ? `${h}h ${m}m` : `${h}h`;
}

function getWeeklyData(logs) {
  const completed = logs.filter(l => l.status === 'Completed');
  const now = new Date();
  const dayOfWeek = now.getDay() || 7; // 1 = Mon, 7 = Sun

  return Array.from({ length: 8 }, (_, i) => {
    const weeksAgo = 7 - i;
    const monday = new Date(now);
    monday.setDate(now.getDate() - dayOfWeek + 1 - weeksAgo * 7);
    monday.setHours(0, 0, 0, 0);
    const sunday = new Date(monday);
    sunday.setDate(monday.getDate() + 6);
    sunday.setHours(23, 59, 59, 999);

    const count = completed.filter(l => {
      const d = new Date(l.date + 'T12:00:00');
      return d >= monday && d <= sunday;
    }).length;

    const label = weeksAgo === 0
      ? 'Now'
      : monday.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });

    return { label, count, isCurrent: weeksAgo === 0 };
  });
}

// ── Component ──────────────────────────────────────────────────────────────

export default function Stats() {
  const { logs } = useApp();

  const stats = useMemo(() => {
    const total      = logs.length;
    const completed  = logs.filter(l => l.status === 'Completed').length;
    const skipped    = logs.filter(l => l.status === 'Skipped').length;
    const streak     = calcStreak(logs);
    const totalMins  = logs.reduce((sum, l) => sum + (l.duration || 0), 0);
    const rate       = total > 0 ? Math.round((completed / total) * 100) : 0;
    return { total, completed, skipped, streak, totalMins, rate };
  }, [logs]);

  const weeklyData  = useMemo(() => getWeeklyData(logs), [logs]);
  const maxWeekly   = Math.max(...weeklyData.map(w => w.count), 1);

  const categoryData = useMemo(() =>
    CATEGORIES
      .map(cat => ({ cat, count: logs.filter(l => l.category === cat).length }))
      .filter(d => d.count > 0)
      .sort((a, b) => b.count - a.count),
  [logs]);
  const maxCategory = Math.max(...categoryData.map(d => d.count), 1);

  if (logs.length === 0) {
    return (
      <div className="page fade-in">
        <div className="page-header">
          <div>
            <h1 className="page-title">Stats</h1>
            <p className="page-subtitle">Your progress overview</p>
          </div>
        </div>
        <div className="empty-state">
          <span className="icon">📊</span>
          <h3>No data yet</h3>
          <p>Log some workouts and your stats will appear here.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="page fade-in">
      <div className="page-header">
        <div>
          <h1 className="page-title">Stats</h1>
          <p className="page-subtitle">Your progress overview</p>
        </div>
      </div>

      {/* ── Summary Cards ── */}
      <div className="stats-grid">
        <div className="stat-card card">
          <span className="stat-icon">📅</span>
          <span className="stat-value">{stats.total}</span>
          <span className="stat-label">Total Sessions</span>
          {stats.skipped > 0 && (
            <span className="stat-sub">{stats.skipped} skipped</span>
          )}
        </div>

        <div className="stat-card card">
          <span className="stat-icon">✅</span>
          <span className="stat-value">{stats.completed}</span>
          <span className="stat-label">Completed</span>
          <span className="stat-sub">{stats.rate}% completion</span>
        </div>

        <div className="stat-card card">
          <span className="stat-icon">🔥</span>
          <span className="stat-value">{stats.streak}</span>
          <span className="stat-label">Day Streak</span>
          <span className="stat-sub">
            {stats.streak === 0 ? 'Log today to start!' : `${stats.streak} day${stats.streak !== 1 ? 's' : ''} in a row`}
          </span>
        </div>

        <div className="stat-card card">
          <span className="stat-icon">⏱️</span>
          <span className="stat-value">{formatTime(stats.totalMins)}</span>
          <span className="stat-label">Total Time</span>
          {stats.totalMins > 0 && (
            <span className="stat-sub">
              ~{Math.round(stats.totalMins / stats.completed || 0)} min avg
            </span>
          )}
        </div>
      </div>

      {/* ── Charts Row ── */}
      <div className="stats-charts">

        {/* Weekly bar chart */}
        <div className="card stats-chart-card">
          <h2 className="chart-title">Weekly Activity</h2>
          <p className="chart-subtitle">Completed sessions per week (last 8 weeks)</p>
          <div className="bar-chart-wrap">
            <div className="bar-chart">
              {weeklyData.map((w, i) => (
                <div key={i} className={`bar-col${w.isCurrent ? ' bar-col-current' : ''}`}>
                  <span className="bar-count-label">{w.count > 0 ? w.count : ''}</span>
                  <div className="bar-track">
                    <div
                      className="bar"
                      style={{ height: `${(w.count / maxWeekly) * 100}%` }}
                    />
                  </div>
                  <span className="bar-label">{w.label}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Category breakdown */}
        <div className="card stats-chart-card">
          <h2 className="chart-title">By Category</h2>
          <p className="chart-subtitle">Sessions per category</p>
          <div className="category-breakdown">
            {categoryData.map(({ cat, count }) => (
              <div key={cat} className="category-row">
                <span className={`${getCategoryBadgeClass(cat)} category-badge`}>{cat}</span>
                <div className="category-bar-track">
                  <div
                    className={`category-bar category-bar-${CATEGORY_COLORS[cat] ?? 'gray'}`}
                    style={{ width: `${(count / maxCategory) * 100}%` }}
                  />
                </div>
                <span className="category-count">{count}</span>
              </div>
            ))}
          </div>
        </div>

      </div>
    </div>
  );
}
