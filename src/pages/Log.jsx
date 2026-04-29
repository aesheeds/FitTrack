import { useState, useMemo } from 'react';
import { useApp } from '../context/AppContext';
import { CATEGORIES, LOG_STATUSES } from '../utils/constants';
import LogCard from '../components/LogCard';
import LogModal from '../components/LogModal';
import ConfirmDialog from '../components/ConfirmDialog';
import './Log.css';

export default function Log() {
  const { logs, addLog, updateLog, deleteLog } = useApp();

  const [modalOpen, setModalOpen]     = useState(false);
  const [editingLog, setEditingLog]   = useState(null);
  const [confirmId, setConfirmId]     = useState(null);
  const [statusFilter, setStatusFilter]   = useState('All');
  const [categoryFilter, setCategoryFilter] = useState('All');

  const filtered = useMemo(() => {
    return logs
      .filter(l => statusFilter  === 'All' || l.status   === statusFilter)
      .filter(l => categoryFilter === 'All' || l.category === categoryFilter)
      .sort((a, b) => b.date.localeCompare(a.date));
  }, [logs, statusFilter, categoryFilter]);

  function openNew() {
    setEditingLog(null);
    setModalOpen(true);
  }

  function openEdit(log) {
    setEditingLog(log);
    setModalOpen(true);
  }

  function handleSave(data) {
    editingLog ? updateLog(editingLog.id, data) : addLog(data);
    setModalOpen(false);
    setEditingLog(null);
  }

  function handleDelete() {
    deleteLog(confirmId);
    setConfirmId(null);
  }

  return (
    <div className="page fade-in">
      <div className="page-header">
        <div>
          <h1 className="page-title">Workout Log</h1>
          <p className="page-subtitle">
            {logs.length > 0
              ? `${logs.length} session${logs.length !== 1 ? 's' : ''} recorded`
              : 'Track your workout sessions here'}
          </p>
        </div>
        <button className="btn btn-primary" onClick={openNew}>+ Log Workout</button>
      </div>

      {/* Filters */}
      <div className="log-filters">
        <div className="log-filter-row">
          <span className="log-filter-label">Status</span>
          <div className="filter-bar" style={{ marginBottom: 0 }}>
            {['All', ...LOG_STATUSES].map(s => (
              <button
                key={s}
                className={`filter-chip ${statusFilter === s ? 'active' : ''}`}
                onClick={() => setStatusFilter(s)}
              >
                {s}
              </button>
            ))}
          </div>
        </div>

        <div className="log-filter-row">
          <span className="log-filter-label">Category</span>
          <div className="filter-bar" style={{ marginBottom: 0 }}>
            {['All', ...CATEGORIES].map(c => (
              <button
                key={c}
                className={`filter-chip ${categoryFilter === c ? 'active' : ''}`}
                onClick={() => setCategoryFilter(c)}
              >
                {c}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Log list */}
      {filtered.length === 0 ? (
        <div className="empty-state">
          <span className="icon">📅</span>
          <h3>No entries found</h3>
          <p>
            {logs.length === 0
              ? 'Log your first workout to start tracking your progress.'
              : 'No sessions match the current filters.'}
          </p>
          {logs.length === 0 && (
            <button className="btn btn-primary" onClick={openNew}>Log a Workout</button>
          )}
        </div>
      ) : (
        <div className="log-list">
          {filtered.map(log => (
            <LogCard
              key={log.id}
              log={log}
              onEdit={() => openEdit(log)}
              onDelete={() => setConfirmId(log.id)}
            />
          ))}
        </div>
      )}

      {modalOpen && (
        <LogModal
          log={editingLog}
          onSave={handleSave}
          onClose={() => { setModalOpen(false); setEditingLog(null); }}
        />
      )}

      {confirmId && (
        <ConfirmDialog
          message="Delete this log entry? This cannot be undone."
          onConfirm={handleDelete}
          onCancel={() => setConfirmId(null)}
        />
      )}
    </div>
  );
}
