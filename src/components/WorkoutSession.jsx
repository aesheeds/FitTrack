import { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { useApp } from '../context/AppContext';
import { getTodayISO, formatDuration } from '../utils/helpers';
import './WorkoutSession.css';

// ── Helpers ────────────────────────────────────────────────────────────────

function initExerciseState(ex) {
  if (ex.type === 'reps')  return { setsCompleted: 0, reps: 0, done: false };
  if (ex.type === 'timed') return { seconds: ex.duration || 0, running: false, done: false };
  /* cardio */             return { seconds: 0, running: false, done: false };
}

// ── Main Component ─────────────────────────────────────────────────────────

export default function WorkoutSession({ plan, onFinish, onCancel }) {
  const { addLog } = useApp();
  const exercises = plan.exercises ?? [];

  const [currentIdx, setCurrentIdx] = useState(0);
  const [states, setStates] = useState(() => exercises.map(initExerciseState));
  const [elapsed, setElapsed] = useState(0);
  const [finished, setFinished] = useState(false);
  const [finishedElapsed, setFinishedElapsed] = useState(0);
  const startRef = useRef(Date.now());

  // Global session timer — stops once user hits Finish
  useEffect(() => {
    const id = setInterval(() => {
      if (!finished)
        setElapsed(Math.floor((Date.now() - startRef.current) / 1000));
    }, 1000);
    return () => clearInterval(id);
  }, [finished]);

  // Per-exercise interval — only runs when current exercise timer is active
  const currentRunning = states[currentIdx]?.running ?? false;
  useEffect(() => {
    if (!currentRunning) return;
    const ex = exercises[currentIdx];
    const id = setInterval(() => {
      setStates(prev => {
        const next = [...prev];
        const st = { ...next[currentIdx] };
        if (ex.type === 'timed' && ex.duration > 0) {
          st.seconds = Math.max(0, st.seconds - 1);
          if (st.seconds === 0) { st.running = false; st.done = true; }
        } else {
          st.seconds = st.seconds + 1;
        }
        next[currentIdx] = st;
        return next;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [currentIdx, currentRunning]); // eslint-disable-line react-hooks/exhaustive-deps

  function updateState(idx, patch) {
    setStates(prev => prev.map((s, i) => i === idx ? { ...s, ...patch } : s));
  }

  // Show summary screen — don't log yet
  function handleFinish() {
    setFinishedElapsed(elapsed);
    setFinished(true);
  }

  // Called from summary screen — log and navigate
  function handleSaveAndClose() {
    const durationMins = Math.max(1, Math.round(finishedElapsed / 60));
    addLog({
      planId:   plan.id,
      planName: plan.name,
      date:     getTodayISO(),
      status:   'Completed',
      category: plan.category,
      duration: durationMins,
      notes:    '',
    });
    onFinish();
  }

  // ── No exercises edge case ─────────────────────────────────────────────
  if (exercises.length === 0) {
    return createPortal(
      <div className="ws-overlay">
        <header className="ws-header">
          <button className="btn btn-ghost" onClick={onCancel}>✕ Cancel</button>
          <span className="ws-plan-name">{plan.name}</span>
          <span />
        </header>
        <div className="ws-empty">
          <span style={{ fontSize: '2rem' }}>📋</span>
          <p>This plan has no exercises.</p>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-dim)' }}>
            Add exercises in the Plans page first.
          </p>
          <button className="btn btn-secondary" onClick={onCancel}>Close</button>
        </div>
      </div>,
      document.body
    );
  }

  const ex       = exercises[currentIdx];
  const st       = states[currentIdx];
  const isFirst  = currentIdx === 0;
  const isLast   = currentIdx === exercises.length - 1;
  const doneCount = states.filter(s => s.done).length;

  // ── Summary screen ────────────────────────────────────────────────────────
  if (finished) {
    return createPortal(
      <div className="ws-overlay">
        <div className="ws-summary">
          <span className="ws-summary-icon">🏁</span>
          <h2 className="ws-summary-title">Workout Complete!</h2>
          <p className="ws-summary-plan">{plan.name}</p>
          <div className="ws-summary-stats">
            <div className="ws-summary-stat">
              <span className="ws-summary-value">{formatDuration(finishedElapsed)}</span>
              <span className="ws-summary-label">Total Time</span>
            </div>
            <div className="ws-summary-divider" />
            <div className="ws-summary-stat">
              <span className="ws-summary-value">{doneCount}/{exercises.length}</span>
              <span className="ws-summary-label">Exercises Done</span>
            </div>
          </div>
          <button className="btn btn-success btn-lg" onClick={handleSaveAndClose}>
            Save &amp; Go to Log
          </button>
          <button className="btn btn-ghost btn-sm" onClick={onCancel}>
            Discard &amp; Exit
          </button>
        </div>
      </div>,
      document.body
    );
  }

  return createPortal(
    <div className="ws-overlay">

      {/* ── Header ── */}
      <header className="ws-header">
        <button className="btn btn-ghost btn-sm" onClick={onCancel}>✕ Cancel</button>
        <span className="ws-plan-name">{plan.name}</span>
        <span className="ws-elapsed">{formatDuration(elapsed)}</span>
      </header>

      {/* ── Progress ── */}
      <div className="ws-progress-bar">
        <div
          className="ws-progress-fill"
          style={{ width: `${((currentIdx + 1) / exercises.length) * 100}%` }}
        />
      </div>
      <div className="ws-progress-label">
        Exercise {currentIdx + 1} of {exercises.length}
        {doneCount > 0 && (
          <span className="ws-done-count"> · {doneCount} done</span>
        )}
      </div>

      {/* ── Scrollable body ── */}
      <div className="ws-body">
        <div className="ws-exercise-card card">
          <div className="ws-ex-header">
            <div>
              <h2 className="ws-ex-name">{ex.name}</h2>
              {ex.notes && <p className="ws-ex-notes">{ex.notes}</p>}
            </div>
            {st.done && <span className="badge badge-green">✓ Done</span>}
          </div>

          {ex.type === 'reps' && (
            <RepsTracker
              ex={ex}
              st={st}
              onUpdate={patch => updateState(currentIdx, patch)}
            />
          )}
          {ex.type === 'cardio' && (
            <CardioTracker
              ex={ex}
              st={st}
              onUpdate={patch => updateState(currentIdx, patch)}
            />
          )}
          {ex.type === 'timed' && (
            <TimedTracker
              ex={ex}
              st={st}
              onUpdate={patch => updateState(currentIdx, patch)}
            />
          )}
        </div>
      </div>

      {/* ── Navigation ── */}
      <div className="ws-nav">
        <button
          className="btn btn-secondary"
          onClick={() => setCurrentIdx(i => i - 1)}
          disabled={isFirst}
        >
          ← Previous
        </button>

        {isLast ? (
          <button className="btn btn-success btn-lg" onClick={handleFinish}>
            🏁 Finish Workout
          </button>
        ) : (
          <button
            className="btn btn-primary"
            onClick={() => setCurrentIdx(i => i + 1)}
          >
            Next →
          </button>
        )}
      </div>

    </div>,
    document.body
  );
}

// ── Reps Tracker ───────────────────────────────────────────────────────────

function RepsTracker({ ex, st, onUpdate }) {
  const totalSets = ex.sets || 3;
  const allDone   = st.setsCompleted >= totalSets;

  if (allDone) {
    return (
      <div className="ws-tracker ws-tracker-complete">
        <span className="ws-complete-icon">✓</span>
        <p>{totalSets} set{totalSets !== 1 ? 's' : ''} completed!</p>
        <button
          className="btn btn-ghost btn-sm"
          onClick={() => onUpdate({ setsCompleted: 0, reps: 0, done: false })}
        >
          Reset
        </button>
      </div>
    );
  }

  return (
    <div className="ws-tracker">
      <div className="ws-reps-set-label">
        Set {st.setsCompleted + 1} of {totalSets}
      </div>

      <button
        className="ws-reps-tap"
        onClick={() => onUpdate({ reps: st.reps + 1 })}
        title="Tap to count rep"
      >
        <span className="ws-reps-count">{st.reps}</span>
        <span className="ws-reps-sub">reps · tap to count</span>
      </button>

      <div className="ws-reps-target">
        Target: {ex.reps} reps{ex.weight ? ` @ ${ex.weight}` : ''}
      </div>

      <div className="ws-tracker-actions">
        <button
          className="btn btn-ghost btn-sm"
          onClick={() => onUpdate({ reps: 0 })}
        >
          Reset reps
        </button>
        <button
          className="btn btn-primary btn-sm"
          onClick={() => {
            const next = st.setsCompleted + 1;
            onUpdate({ setsCompleted: next, reps: 0, done: next >= totalSets });
          }}
        >
          Complete Set →
        </button>
      </div>
    </div>
  );
}

// ── Cardio Tracker ─────────────────────────────────────────────────────────

function CardioTracker({ ex, st, onUpdate }) {
  const targetSecs = (ex.duration || 0) * 60;
  const progress   = targetSecs > 0 ? Math.min(1, st.seconds / targetSecs) : null;
  const startLabel = st.running ? '⏸ Pause' : st.seconds > 0 ? '▶ Resume' : '▶ Start';

  return (
    <div className="ws-tracker">
      <div className="ws-timer-display">{formatDuration(st.seconds)}</div>

      {progress !== null && (
        <div className="ws-timer-progress-track">
          <div className="ws-timer-progress-fill" style={{ width: `${progress * 100}%` }} />
        </div>
      )}
      {targetSecs > 0 && (
        <div className="ws-timer-target">Target: {ex.duration} min</div>
      )}

      <div className="ws-tracker-actions">
        <button
          className={`btn ${st.running ? 'btn-secondary' : 'btn-primary'}`}
          onClick={() => onUpdate({ running: !st.running })}
        >
          {startLabel}
        </button>
        <button
          className="btn btn-success btn-sm"
          onClick={() => onUpdate({ running: false, done: true })}
        >
          ✓ Done
        </button>
        {!st.running && st.seconds > 0 && (
          <button
            className="btn btn-ghost btn-sm"
            onClick={() => onUpdate({ seconds: 0, running: false, done: false })}
          >
            Reset
          </button>
        )}
      </div>
    </div>
  );
}

// ── Timed Tracker ──────────────────────────────────────────────────────────

function TimedTracker({ ex, st, onUpdate }) {
  const isCountdown = ex.duration > 0;
  const initialSecs = isCountdown ? ex.duration : 0;
  const progress    = isCountdown
    ? (ex.duration - st.seconds) / ex.duration
    : null;

  const startLabel = st.seconds === initialSecs ? '▶ Start' : '▶ Resume';

  return (
    <div className="ws-tracker">
      <div className={`ws-timer-display${st.done ? ' ws-timer-done' : ''}`}>
        {formatDuration(st.seconds)}
      </div>

      {isCountdown && progress !== null && (
        <div className="ws-timer-progress-track">
          <div
            className="ws-timer-progress-fill"
            style={{ width: `${Math.max(0, progress) * 100}%` }}
          />
        </div>
      )}
      {isCountdown && (
        <div className="ws-timer-target">Target: {ex.duration}s</div>
      )}

      <div className="ws-tracker-actions">
        {!st.done && (
          <button
            className={`btn ${st.running ? 'btn-secondary' : 'btn-primary'}`}
            onClick={() => onUpdate({ running: !st.running })}
          >
            {st.running ? '⏸ Pause' : startLabel}
          </button>
        )}
        <button
          className="btn btn-success btn-sm"
          onClick={() => onUpdate({ running: false, done: true })}
        >
          ✓ Done
        </button>
        {!st.running && (
          <button
            className="btn btn-ghost btn-sm"
            onClick={() => onUpdate({ seconds: initialSecs, running: false, done: false })}
          >
            Reset
          </button>
        )}
      </div>
    </div>
  );
}
