import { formatDate, getCategoryBadgeClass } from '../utils/helpers';
import './LogCard.css';

const STATUS_META = {
  'Completed':  { label: 'Completed',  cls: 'badge-green',  strip: 'strip-green'  },
  'In Progress':{ label: 'In Progress',cls: 'badge-yellow', strip: 'strip-yellow' },
  'Skipped':    { label: 'Skipped',    cls: 'badge-gray',   strip: 'strip-gray'   },
};

export default function LogCard({ log, onEdit, onDelete, readOnly = false }) {
  const meta = STATUS_META[log.status] ?? STATUS_META['Completed'];

  return (
    <div className={`log-card card ${meta.strip}`}>
      <div className="log-card-top">
        <div className="log-card-meta">
          <span className="log-card-date">{formatDate(log.date)}</span>
          <div className="log-card-badges">
            <span className={`badge ${meta.cls}`}>{meta.label}</span>
            <span className={getCategoryBadgeClass(log.category)}>{log.category}</span>
          </div>
        </div>
        {!readOnly && (
          <div className="log-card-actions">
            <button className="btn btn-ghost btn-icon btn-sm" onClick={onEdit}  title="Edit">✏️</button>
            <button className="btn btn-ghost btn-icon btn-sm" onClick={onDelete} title="Delete">🗑️</button>
          </div>
        )}
      </div>

      <p className="log-card-name">
        {log.planName ?? 'Ad-hoc Workout'}
      </p>

      <div className="log-card-details">
        {log.duration && (
          <span className="log-detail">⏱ {log.duration} min</span>
        )}
        {log.notes && (
          <span className="log-detail log-notes">{log.notes}</span>
        )}
      </div>
    </div>
  );
}
