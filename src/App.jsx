import { useState } from 'react';
import { AppProvider } from './context/AppContext';
import Sidebar from './components/Sidebar';
import Dashboard from './pages/Dashboard';
import Plans from './pages/Plans';
import Log from './pages/Log';
import Stats from './pages/Stats';
import WorkoutSession from './components/WorkoutSession';
import { useTheme } from './hooks/useTheme';
import './App.css';

const PAGES = { dashboard: Dashboard, plans: Plans, log: Log, stats: Stats };

function AppShell() {
  const [page, setPage] = useState('dashboard');
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeSession, setActiveSession] = useState(null);
  const { theme, toggle: toggleTheme } = useTheme();
  const Page = PAGES[page];

  return (
    <div className="app-layout">
      <Sidebar
        page={page}
        onNavigate={setPage}
        mobileOpen={menuOpen}
        onClose={() => setMenuOpen(false)}
        theme={theme}
        onToggleTheme={toggleTheme}
      />

      <div className="app-main">
        <header className="app-topbar">
          <button
            className="btn btn-ghost btn-icon"
            onClick={() => setMenuOpen(true)}
            aria-label="Open menu"
          >
            ☰
          </button>
          <div className="topbar-logo">
            <span>💪</span>
            <span>FitTrack</span>
          </div>
        </header>

        <main className="app-content">
          <Page onStartWorkout={plan => setActiveSession({ plan })} />
        </main>
      </div>

      {activeSession && (
        <WorkoutSession
          plan={activeSession.plan}
          onFinish={() => { setActiveSession(null); setPage('log'); }}
          onCancel={() => setActiveSession(null)}
        />
      )}
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <AppShell />
    </AppProvider>
  );
}
