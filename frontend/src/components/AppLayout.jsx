import { useState } from 'react';
import { NavLink, Link, useNavigate } from 'react-router-dom';
import {
  Activity,
  BarChart3,
  Bot,
  BrainCircuit,
  Dna,
  LayoutDashboard,
  LogOut,
  Menu,
  Moon,
  Sparkles,
  Sun,
  UserCog,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';

const NAV_ITEMS = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/digital-twin', label: 'Human Digital Twin', icon: Dna },
  { to: '/analysis', label: 'AI Lifestyle Analysis', icon: BrainCircuit },
  { to: '/tracker', label: 'Activity Tracker', icon: Activity },
  { to: '/reports', label: 'Weekly & Monthly Reports', icon: BarChart3 },
  { to: '/assistant', label: 'AI Health Assistant', icon: Bot },
  { to: '/onboarding', label: 'Profile & Onboarding', icon: UserCog },
];

export default function AppLayout({ children, title }) {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  return (
    <div className="app-shell">
      <div
        className={`sidebar-overlay ${mobileOpen ? 'open' : ''}`}
        onClick={() => setMobileOpen(false)}
      />

      <aside className={`sidebar ${mobileOpen ? 'open' : ''}`}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '4px 6px' }}>
            <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <div
                style={{
                  width: 36,
                  height: 36,
                  borderRadius: 10,
                  background: 'var(--gradient-hero)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#fff',
                  fontWeight: 700,
                }}
              >
                <Sparkles size={19} />
              </div>
              <div>
                <div className="brand-font" style={{ fontWeight: 700, fontSize: '1.08rem', lineHeight: 1.1 }}>
                  BODYVERSE
                </div>
                <div style={{ fontSize: '0.68rem', color: 'var(--accent-cyan)', letterSpacing: '0.06em' }}>
                  HUMAN DIGITAL TWIN
                </div>
              </div>
            </Link>
            <button
              type="button"
              className="mobile-menu-btn"
              onClick={() => setMobileOpen(false)}
              aria-label="Close navigation"
            >
              <X size={18} />
            </button>
          </div>

          <nav className="sidebar-nav">
            {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
              <NavLink
                key={to}
                to={to}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
              >
                <Icon size={18} />
                <span>{label}</span>
              </NavLink>
            ))}
          </nav>
        </div>

        <div
          style={{
            borderTop: '1px solid var(--border-glass)',
            paddingTop: 14,
            display: 'flex',
            flexDirection: 'column',
            gap: 10,
          }}
        >
          <div style={{ padding: '6px 10px' }}>
            <div style={{ fontSize: '0.88rem', fontWeight: 600 }}>{user?.name}</div>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{user?.email}</div>
            {Boolean(user?.is_demo) && (
              <span className="badge badge-moderate" style={{ marginTop: 6 }}>
                Demo Account
              </span>
            )}
          </div>
          <button type="button" className="btn btn-outline btn-sm" onClick={handleLogout}>
            <LogOut size={16} />
            Logout
          </button>
        </div>
      </aside>

      <div className="main-area">
        <header className="topbar">
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <button
              type="button"
              className="mobile-menu-btn"
              onClick={() => setMobileOpen(true)}
              aria-label="Open menu"
            >
              <Menu size={20} />
            </button>
            <h2 style={{ fontSize: '1.12rem', fontWeight: 600 }}>{title}</h2>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <button
              type="button"
              className="btn btn-outline btn-sm"
              onClick={toggleTheme}
              title="Toggle Dark / Light Theme"
            >
              {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
              <span className="hide-xs">{theme === 'dark' ? 'Light' : 'Dark'}</span>
            </button>
            <Link to="/tracker" className="btn btn-cyan btn-sm">
              + Log Activity
            </Link>
          </div>
        </header>

        <main className="page-content">{children}</main>
      </div>
    </div>
  );
}
