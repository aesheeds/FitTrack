import { getCategoryBadgeClass } from '../utils/helpers';
import './PlanCard.css';

const TYPE_ICONS = { reps: '🏋️', cardio: '🏃', timed: '⏱️' };

export default function PlanCard({ plan, onEdit, onDelete }) {
  const preview = plan.exercises.slice(0, 4);
  const overflow = plan.exercises.length - 4;

  return (
    <div className="plan-card card fade-in">
      <div className="plan-card-header">
        <div className="plan-card-title-row">
          <h3 className="plan-card-name">{plan.name}</h3>
          <div className="plan-card-actions">
            <button className="btn btn-ghost btn-icon btn-sm" onClick={onEdit} title="Edit plan">✏️</button>
            <button className="btn btn-ghost btn-icon btn-sm" onClick={onDelete} title="Delete plan">🗑️</button>
          </div>
        </div>
        <div className="plan-card-badges">
          {plan.day && <span className="badge badge-purple">{plan.day}</span>}
          <span className={getCategoryBadgeClass(plan.category)}>{plan.category}</span>
        </div>
      </div>

      <div className="plan-card-exercises">
        {plan.exercises.length === 0 ? (
          <p className="plan-no-exercises">No exercises added yet</p>
        ) : (
          preview.map(ex => (
            <div key={ex.id} className="plan-exercise-row">
              <span className="plan-exercise-icon">{TYPE_ICONS[ex.type]}</span>
              <span className="plan-exercise-name">{ex.name}</span>
              <span className="plan-exercise-detail">
                {ex.type === 'reps'   && `${ex.sets}×${ex.reps}${ex.weight ? ` · ${ex.weight}` : ''}`}
                {ex.type === 'cardio' && (ex.duration ? `${ex.duration} min` : 'Open stopwatch')}
                {ex.type === 'timed'  && `${ex.duration}s`}
              </span>
            </div>
          ))
        )}
        {overflow > 0 && (
          <p className="plan-overflow">+{overflow} more exercise{overflow !== 1 ? 's' : ''}</p>
        )}
      </div>

      <div className="plan-card-footer">
        <span className="plan-ex-count">
          {plan.exercises.length} exercise{plan.exercises.length !== 1 ? 's' : ''}
        </span>
      </div>
    </div>
  );
}
