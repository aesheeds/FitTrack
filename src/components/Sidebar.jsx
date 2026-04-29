import './Sidebar.css';

const NAV = [
  { id: 'dashboard', label: 'Dashboard',      icon: '⚡' },
  { id: 'plans',     label: 'Workout Plans',  icon: '📋' },
  { id: 'log',       label: 'Workout Log',    icon: '📅' },
  { id: 'stats',     label: 'Stats',          icon: '📊' },
];

export default function Sidebar({ page, onNavigate, mobileOpen, onClose, theme, onToggleTheme }) {
  return (
    <>
      {mobileOpen && <div className="sidebar-backdrop" onClick={onClose} />}
      <aside className={`sidebar ${mobileOpen ? 'open' : ''}`}>
        <div className="sidebar-logo">
          <span className="sidebar-logo-icon">💪</span>
          <span className="sidebar-logo-text">FitTrack</span>
        </div>

        <nav className="sidebar-nav">
          {NAV.map(item => (
            <button
              key={item.id}
              className={`sidebar-nav-item ${page === item.id ? 'active' : ''}`}
              onClick={() => { onNavigate(item.id); onClose(); }}
            >
              <span className="nav-icon">{item.icon}</span>
              <span className="nav-label">{item.label}</span>
            </button>
          ))}
        </nav>

        <div className="sidebar-footer">
          <div className="theme-switch-row" onClick={onToggleTheme} role="button" tabIndex={0}
            onKeyDown={e => e.key === 'Enter' && onToggleTheme()}
            title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
          >
            <span className="theme-switch-label">
              {theme === 'dark' ? '🌙 Dark' : '☀️ Light'}
            </span>
            <div className={`theme-switch-track ${theme === 'light' ? 'on' : ''}`}>
              <div className="theme-switch-thumb" />
            </div>
          </div>
          <p className="sidebar-version">FitTrack v1.0</p>
        </div>
      </aside>
    </>
  );
}
