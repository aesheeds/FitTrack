import { useState } from 'react';
import { useApp } from '../context/AppContext';
import { CATEGORIES } from '../utils/constants';
import PlanCard from '../components/PlanCard';
import PlanModal from '../components/PlanModal';
import ConfirmDialog from '../components/ConfirmDialog';
import './Plans.css';

export default function Plans() {
  const { plans, addPlan, updatePlan, deletePlan } = useApp();
  const [modalOpen, setModalOpen]   = useState(false);
  const [editingPlan, setEditingPlan] = useState(null);
  const [confirmId, setConfirmId]   = useState(null);
  const [filterCat, setFilterCat]   = useState('All');

  const filtered = filterCat === 'All'
    ? plans
    : plans.filter(p => p.category === filterCat);

  function openNew() {
    setEditingPlan(null);
    setModalOpen(true);
  }

  function openEdit(plan) {
    setEditingPlan(plan);
    setModalOpen(true);
  }

  function handleSave(data) {
    editingPlan ? updatePlan(editingPlan.id, data) : addPlan(data);
    setModalOpen(false);
    setEditingPlan(null);
  }

  function handleDelete() {
    deletePlan(confirmId);
    setConfirmId(null);
  }

  return (
    <div className="page fade-in">
      <div className="page-header">
        <div>
          <h1 className="page-title">Workout Plans</h1>
          <p className="page-subtitle">Create and manage your training templates</p>
        </div>
        <button className="btn btn-primary" onClick={openNew}>+ New Plan</button>
      </div>

      {/* Category filter */}
      <div className="filter-bar">
        {['All', ...CATEGORIES].map(cat => (
          <button
            key={cat}
            className={`filter-chip ${filterCat === cat ? 'active' : ''}`}
            onClick={() => setFilterCat(cat)}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Plan grid */}
      {filtered.length === 0 ? (
        <div className="empty-state">
          <span className="icon">📋</span>
          <h3>No plans here yet</h3>
          <p>
            {filterCat !== 'All'
              ? `No ${filterCat} plans found. Try a different filter.`
              : 'Build your first workout plan to get started.'}
          </p>
          {filterCat === 'All' && (
            <button className="btn btn-primary" onClick={openNew}>Create a Plan</button>
          )}
        </div>
      ) : (
        <div className="plans-grid">
          {filtered.map(plan => (
            <PlanCard
              key={plan.id}
              plan={plan}
              onEdit={() => openEdit(plan)}
              onDelete={() => setConfirmId(plan.id)}
            />
          ))}
        </div>
      )}

      {modalOpen && (
        <PlanModal
          plan={editingPlan}
          onSave={handleSave}
          onClose={() => { setModalOpen(false); setEditingPlan(null); }}
        />
      )}

      {confirmId && (
        <ConfirmDialog
          message="Delete this workout plan? This cannot be undone."
          onConfirm={handleDelete}
          onCancel={() => setConfirmId(null)}
        />
      )}
    </div>
  );
}
