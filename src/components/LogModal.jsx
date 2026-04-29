import { useState } from 'react';
import { createPortal } from 'react-dom';
import { useApp } from '../context/AppContext';
import { CATEGORIES, LOG_STATUSES } from '../utils/constants';
import { getTodayISO } from '../utils/helpers';
import './LogModal.css';

const STATUS_COLORS = { Completed: 'green', 'In Progress': 'yellow', Skipped: 'gray' };

export default function LogModal({ log, onSave, onClose }) {
  const { plans } = useApp();

  const [form, setForm] = useState(() => {
    if (log) {
      return {
        planId:   log.planId   ?? '',
        planName: log.planName ?? '',
        date:     log.date,
        status:   log.status,
        category: log.category,
        duration: log.duration ?? '',
        notes:    log.notes    ?? '',
      };
    }
    return {
      planId: '', planName: '', date: getTodayISO(),
      status: 'Completed', category: 'Strength',
      duration: '', notes: '',
    };
  });

  const [errors, setErrors] = useState({});

  function setField(field, value) {
    setForm(f => ({ ...f, [field]: value }));
    setErrors(e => ({ ...e, [field]: undefined }));
  }

  function handlePlanChange(planId) {
    const plan = plans.find(p => p.id === planId);
    setForm(f => ({
      ...f,
      planId:   planId || null,
      planName: plan?.name ?? null,
      category: plan?.category ?? f.category,
    }));
  }

  function validate() {
    const errs = {};
    if (!form.date) errs.date = 'Date is required';
    setErrors(errs);
    return Object.keys(errs).length === 0;
  }

  function handleSubmit(e) {
    e.preventDefault();
    if (!validate()) return;
    onSave({
      planId:   form.planId   || null,
      planName: form.planName || null,
      date:     form.date,
      status:   form.status,
      category: form.category,
      duration: form.duration ? Number(form.duration) : null,
      notes:    form.notes.trim(),
    });
  }

  return createPortal(
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal">
        <div className="modal-header">
          <h2>{log ? 'Edit Log Entry' : 'Log a Workout'}</h2>
          <button className="btn btn-ghost btn-icon" onClick={onClose} aria-label="Close">✕</button>
        </div>

        <form onSubmit={handleSubmit} noValidate>
          <div className="modal-body">

            {/* Date */}
            <div className="form-group">
              <label className="label">Date *</label>
              <input
                className={`input ${errors.date ? 'input-error' : ''}`}
                type="date"
                value={form.date}
                onChange={e => setField('date', e.target.value)}
              />
              {errors.date && <span className="field-error">{errors.date}</span>}
            </div>

            {/* Status selector */}
            <div className="form-group">
              <label className="label">Status</label>
              <div className="lm-status-selector">
                {LOG_STATUSES.map(s => (
                  <button
                    key={s}
                    type="button"
                    className={`lm-status-btn lm-status-${STATUS_COLORS[s]} ${form.status === s ? 'active' : ''}`}
                    onClick={() => setField('status', s)}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>

            {/* Linked plan */}
            <div className="form-group">
              <label className="label">Linked Plan (optional)</label>
              <select
                className="input"
                value={form.planId ?? ''}
                onChange={e => handlePlanChange(e.target.value)}
              >
                <option value="">No plan / Ad-hoc</option>
                {plans.map(p => (
                  <option key={p.id} value={p.id}>{p.name}</option>
                ))}
              </select>
            </div>

            {/* Category */}
            <div className="form-group">
              <label className="label">Category</label>
              <select
                className="input"
                value={form.category}
                onChange={e => setField('category', e.target.value)}
              >
                {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>

            {/* Duration */}
            <div className="form-group">
              <label className="label">Duration — minutes (optional)</label>
              <input
                className="input"
                type="number"
                min="1"
                placeholder="e.g. 45"
                value={form.duration}
                onChange={e => setField('duration', e.target.value)}
              />
            </div>

            {/* Notes */}
            <div className="form-group">
              <label className="label">Notes (optional)</label>
              <textarea
                className="input lm-textarea"
                placeholder="How did it go? Any PRs, observations…"
                value={form.notes}
                onChange={e => setField('notes', e.target.value)}
                rows={3}
              />
            </div>

          </div>

          <div className="modal-footer">
            <button type="button" className="btn btn-secondary" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn btn-primary">
              {log ? 'Save Changes' : 'Log Workout'}
            </button>
          </div>
        </form>
      </div>
    </div>,
    document.body
  );
}
