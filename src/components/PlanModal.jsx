import { useState } from 'react';
import { createPortal } from 'react-dom';
import { CATEGORIES, DAYS_OF_WEEK } from '../utils/constants';
import { generateId } from '../utils/helpers';
import './PlanModal.css';

const TYPE_LABELS = { reps: '🏋️ Reps', cardio: '🏃 Cardio', timed: '⏱️ Timed' };

function newExercise() {
  return { id: generateId(), name: '', type: 'reps', sets: 3, reps: 10, duration: 30, weight: '', notes: '' };
}

export default function PlanModal({ plan, onSave, onClose }) {
  const [form, setForm] = useState(() =>
    plan
      ? { name: plan.name, day: plan.day ?? '', category: plan.category, exercises: plan.exercises.map(e => ({ ...e })) }
      : { name: '', day: '', category: 'Strength', exercises: [] }
  );
  const [errors, setErrors] = useState({});

  function setField(field, value) {
    setForm(f => ({ ...f, [field]: value }));
    setErrors(e => ({ ...e, [field]: undefined }));
  }

  function addExercise() {
    setForm(f => ({ ...f, exercises: [...f.exercises, newExercise()] }));
  }

  function removeExercise(id) {
    setForm(f => ({ ...f, exercises: f.exercises.filter(e => e.id !== id) }));
  }

  function setExField(id, field, value) {
    setForm(f => ({
      ...f,
      exercises: f.exercises.map(e => e.id === id ? { ...e, [field]: value } : e),
    }));
  }

  function validate() {
    const errs = {};
    if (!form.name.trim()) errs.name = 'Plan name is required';
    form.exercises.forEach((ex, i) => {
      if (!ex.name.trim()) errs[`ex${i}`] = 'Exercise name is required';
    });
    setErrors(errs);
    return Object.keys(errs).length === 0;
  }

  function handleSubmit(e) {
    e.preventDefault();
    if (!validate()) return;
    onSave({
      name: form.name.trim(),
      day: form.day || null,
      category: form.category,
      exercises: form.exercises.map(ex => ({
        ...ex,
        name: ex.name.trim(),
        sets: Math.max(1, Number(ex.sets) || 1),
        reps: Math.max(1, Number(ex.reps) || 1),
        duration: Math.max(0, Number(ex.duration) || 0),
      })),
    });
  }

  return createPortal(
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal">
        <div className="modal-header">
          <h2>{plan ? 'Edit Plan' : 'New Workout Plan'}</h2>
          <button className="btn btn-ghost btn-icon" onClick={onClose} aria-label="Close">✕</button>
        </div>

        <form onSubmit={handleSubmit} noValidate>
          <div className="modal-body">

            {/* Plan name */}
            <div className="form-group">
              <label className="label">Plan Name *</label>
              <input
                className={`input ${errors.name ? 'input-error' : ''}`}
                placeholder="e.g. Push Day, Morning Run…"
                value={form.name}
                onChange={e => setField('name', e.target.value)}
              />
              {errors.name && <span className="field-error">{errors.name}</span>}
            </div>

            <div className="form-row">
              <div className="form-group">
                <label className="label">Day (optional)</label>
                <select className="input" value={form.day} onChange={e => setField('day', e.target.value)}>
                  <option value="">Any day</option>
                  {DAYS_OF_WEEK.map(d => <option key={d} value={d}>{d}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label className="label">Category</label>
                <select className="input" value={form.category} onChange={e => setField('category', e.target.value)}>
                  {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
            </div>

            {/* Exercises */}
            <div className="pm-exercises-section">
              <div className="pm-exercises-header">
                <span className="label" style={{ margin: 0 }}>Exercises</span>
                <button type="button" className="btn btn-secondary btn-sm" onClick={addExercise}>
                  + Add Exercise
                </button>
              </div>

              {form.exercises.length === 0 && (
                <div className="pm-empty-exercises">
                  <span>No exercises yet —</span>
                  <button type="button" className="btn btn-ghost btn-sm" onClick={addExercise}>add one</button>
                </div>
              )}

              <div className="pm-exercise-list">
                {form.exercises.map((ex, idx) => (
                  <div key={ex.id} className="pm-exercise-item">
                    <div className="pm-exercise-item-header">
                      <span className="pm-ex-num">Exercise {idx + 1}</span>
                      <button
                        type="button"
                        className="btn btn-ghost btn-icon btn-sm"
                        onClick={() => removeExercise(ex.id)}
                        aria-label="Remove exercise"
                      >✕</button>
                    </div>

                    <div className="form-group">
                      <input
                        className={`input ${errors[`ex${idx}`] ? 'input-error' : ''}`}
                        placeholder="Exercise name"
                        value={ex.name}
                        onChange={e => setExField(ex.id, 'name', e.target.value)}
                      />
                      {errors[`ex${idx}`] && <span className="field-error">{errors[`ex${idx}`]}</span>}
                    </div>

                    {/* Type selector */}
                    <div className="pm-type-selector">
                      {Object.entries(TYPE_LABELS).map(([type, label]) => (
                        <button
                          key={type}
                          type="button"
                          className={`pm-type-btn ${ex.type === type ? 'active' : ''}`}
                          onClick={() => setExField(ex.id, 'type', type)}
                        >
                          {label}
                        </button>
                      ))}
                    </div>

                    {/* Reps fields */}
                    {ex.type === 'reps' && (
                      <div className="form-row-3">
                        <div className="form-group">
                          <label className="label">Sets</label>
                          <input className="input" type="number" min="1" value={ex.sets}
                            onChange={e => setExField(ex.id, 'sets', e.target.value)} />
                        </div>
                        <div className="form-group">
                          <label className="label">Reps</label>
                          <input className="input" type="number" min="1" value={ex.reps}
                            onChange={e => setExField(ex.id, 'reps', e.target.value)} />
                        </div>
                        <div className="form-group">
                          <label className="label">Weight (opt.)</label>
                          <input className="input" placeholder="135 lbs" value={ex.weight}
                            onChange={e => setExField(ex.id, 'weight', e.target.value)} />
                        </div>
                      </div>
                    )}

                    {/* Cardio fields */}
                    {ex.type === 'cardio' && (
                      <div className="form-group">
                        <label className="label">Target Duration — minutes (optional)</label>
                        <input className="input" type="number" min="1" placeholder="Leave blank for open-ended"
                          value={ex.duration || ''}
                          onChange={e => setExField(ex.id, 'duration', e.target.value)} />
                      </div>
                    )}

                    {/* Timed fields */}
                    {ex.type === 'timed' && (
                      <div className="form-group">
                        <label className="label">Target Duration — seconds</label>
                        <input className="input" type="number" min="1" value={ex.duration}
                          onChange={e => setExField(ex.id, 'duration', e.target.value)} />
                      </div>
                    )}

                    <div className="form-group">
                      <label className="label">Notes (optional)</label>
                      <input className="input" placeholder="Rest time, form cues…"
                        value={ex.notes} onChange={e => setExField(ex.id, 'notes', e.target.value)} />
                    </div>
                  </div>
                ))}
              </div>
            </div>

          </div>

          <div className="modal-footer">
            <button type="button" className="btn btn-secondary" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn btn-primary">
              {plan ? 'Save Changes' : 'Create Plan'}
            </button>
          </div>
        </form>
      </div>
    </div>,
    document.body
  );
}
