import { createContext, useContext } from 'react';
import { useLocalStorage } from '../hooks/useLocalStorage';
import { generateId, getTodayISO } from '../utils/helpers';

const AppContext = createContext(null);

export function AppProvider({ children }) {
  const [plans, setPlans] = useLocalStorage('ft_plans', []);
  const [logs, setLogs]   = useLocalStorage('ft_logs', []);

  // ── Plan CRUD ──────────────────────────────────────────────
  function addPlan(plan) {
    setPlans(prev => [...prev, { ...plan, id: generateId(), createdAt: getTodayISO() }]);
  }

  function updatePlan(id, updates) {
    setPlans(prev => prev.map(p => p.id === id ? { ...p, ...updates } : p));
  }

  function deletePlan(id) {
    setPlans(prev => prev.filter(p => p.id !== id));
  }

  // ── Log CRUD ───────────────────────────────────────────────
  function addLog(log) {
    setLogs(prev => [...prev, { ...log, id: generateId() }]);
  }

  function updateLog(id, updates) {
    setLogs(prev => prev.map(l => l.id === id ? { ...l, ...updates } : l));
  }

  function deleteLog(id) {
    setLogs(prev => prev.filter(l => l.id !== id));
  }

  return (
    <AppContext.Provider value={{ plans, addPlan, updatePlan, deletePlan, logs, addLog, updateLog, deleteLog }}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
