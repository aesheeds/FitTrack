import { useMemo } from 'react';
import { useApp } from '../context/AppContext';
import { DAYS_OF_WEEK } from '../utils/constants';
import { calcStreak, getCategoryBadgeClass } from '../utils/helpers';
import LogCard from '../components/LogCard';
import './Dashboard.css';

function getTodayDayName() {
  const day = new Date().getDay(); // 0 = Sun
  return day === 0 ? 'Sunday' : DAYS_OF_WEEK[day - 1];
}

function getThisWeekCount(logs) {
  const now = new Date();
  const dayOfWeek = now.getDay() || 7;
  const monday = new Date(now);
  monday.setDate(now.getDate() - dayOfWeek + 1);
  monday.setHours(0, 0, 0, 0);
  return logs.filter(l => {
    if (l.status !== 'Completed') return false;
    return new Date(l.date + 'T12:00:00') >= monday;
  }).length;
}

export default function Dashboard({ onStartWorkout }) {
  const { plans, logs } = useApp();

  const todayDayName = getTodayDayName();
  const todayLabel = new Date().toLocaleDateString('en-US', {
    weekday: 'long', month: 'long', day: 'numeric',
  });

  const streak      = useMemo(() => calcStreak(logs), [logs]);
  const weekCount   = useMemo(() => getThisWeekCount(logs), [logs]);
  const rate        = useMemo(() => {
    if (!logs.length) return 0;
    return Math.round((logs.filter(l => l.status === 'Completed').length / logs.length) * 100);
  }, [logs]);

  const todayPlans  = useMemo(() =>
    plans.filter(p => p.day === todayDayName),
  [plans, todayDayName]);

  const recentLogs  = useMemo(() =>
    [...logs].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 5),
  [logs]);

  return (
    <div className="page fade-in">

      {/* ── Header ── */}
      <div className="page-header">
        <div>
          <h1 className="page-title">Dashboard</h1>
          <p className="page-subtitle">{todayLabel}</p>
        </div>
      </div>

      {/* ── Today's Workout ── */}
      {todayPlans.length > 0 ? (
        <div className="db-today-plans">
          {todayPlans.map((plan, i) => {
            const exercises = plan.exercises ?? [];
            return (
              <div key={plan.id} className="card db-today-card">
                <div className="db-today-header">
                  <div className="db-today-info">
                    <span className="db-today-label">
                      Today's Workout{todayPlans.length > 1 ? ` ${i + 1} of ${todayPlans.length}` : ''}
                    </span>
                    <h2 className="db-today-name">{plan.name}</h2>
                    <div className="db-today-meta">
                      <span className={getCategoryBadgeClass(plan.category)}>{plan.category}</span>
                      <span className="db-exercise-count">
                        {exercises.length} exercise{exercises.length !== 1 ? 's' : ''}
                      </span>
                    </div>
                  </div>
                  <button
                    className="btn btn-primary btn-lg db-start-btn"
                    onClick={() => onStartWorkout(plan)}
                  >
                    ▶ Start Workout
                  </button>
                </div>

                {exercises.length > 0 && (
                  <div className="db-ex-chips">
                    {exercises.slice(0, 4).map(ex => (
                      <span key={ex.id} className="db-ex-chip">{ex.name}</span>
                    ))}
                    {exercises.length > 4 && (
                      <span className="db-ex-chip db-ex-more">+{exercises.length - 4} more</span>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      ) : (
        <div className="card db-today-card db-rest-card">
          <span className="db-rest-icon">😴</span>
          <div>
            <span className="db-today-label">Today's Workout</span>
            <h2 className="db-today-name">Rest Day</h2>
            <p className="db-rest-sub">No plan assigned for {todayDayName}. Enjoy the recovery!</p>
          </div>
        </div>
      )}

      {/* ── Quick Stats ── */}
      <div className="db-stats-row">
        <div className="card db-stat-card">
          <span className="db-stat-icon">🔥</span>
          <span className="db-stat-value">{streak}</span>
          <span className="db-stat-label">Day Streak</span>
        </div>
        <div className="card db-stat-card">
          <span className="db-stat-icon">📅</span>
          <span className="db-stat-value">{weekCount}</span>
          <span className="db-stat-label">This Week</span>
        </div>
        <div className="card db-stat-card">
          <span className="db-stat-icon">✅</span>
          <span className="db-stat-value">{rate}%</span>
          <span className="db-stat-label">Completion Rate</span>
        </div>
      </div>

      {/* ── Recent Activity ── */}
      <div className="db-section">
        <h2 className="db-section-title">Recent Activity</h2>
        {recentLogs.length === 0 ? (
          <div className="empty-state">
            <span className="icon">📅</span>
            <h3>No workouts logged yet</h3>
            <p>Head to the Log page to record your first session.</p>
          </div>
        ) : (
          <div className="log-list">
            {recentLogs.map(log => (
              <LogCard key={log.id} log={log} readOnly />
            ))}
          </div>
        )}
      </div>

    </div>
  );
}
