/**
 * App.js
 * ──────
 * Root component. Sets up:
 *   - <AuthProvider>  → global auth state (AuthContext)
 *   - <BrowserRouter> → client-side routing
 *   - Route guards    → redirect to /login if unauthenticated
 *   - Responsive nav  → SideNav on desktop, BottomNav on mobile
 *
 * Route map:
 *   /login     → Login page (public)
 *   /          → Home page (protected)
 *   /timeline  → Timeline page (protected)
 *   /chat      → Chat page (protected)
 *   /guide     → Guide page (protected)
 */
import React from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';

import Login    from './pages/Login';
import Home     from './pages/Home';
import Timeline from './pages/Timeline';
import Chat     from './pages/Chat';
import Guide    from './pages/Guide';
import Loader   from './components/UI/Loader';

const NAV_ITEMS = [
  { icon: '🏠', label: 'Home',      href: '/'         },
  { icon: '📅', label: 'Timeline',  href: '/timeline' },
  { icon: '🤖', label: 'Assistant', href: '/chat'     },
  { icon: '📋', label: 'Guide',     href: '/guide'    },
];

/* ── Side navigation (desktop) ─────────────────────────────── */
function SideNav() {
  const { logout, user } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  return (
    <nav className="side-nav">
      {/* Logo */}
      <div className="side-nav__logo">
        <div className="side-nav__logo-title">
          🗳️ VoteAssist
        </div>
        <div className="side-nav__logo-sub">
          {user?.location || 'Election Guide'}
        </div>
      </div>

      {/* Nav links */}
      {NAV_ITEMS.map(item => {
        const active = location.pathname === item.href;
        return (
          <a
            key={item.href}
            href={item.href}
            className={`side-nav__item${active ? ' active' : ''}`}
          >
            <span className="side-nav__item-icon">{item.icon}</span>
            {item.label}
          </a>
        );
      })}

      <div className="side-nav__spacer" />

      {/* User info */}
      {user && (
        <div style={{
          padding: '8px 20px 12px',
          borderTop: '1px solid rgba(255,255,255,0.1)',
          marginTop: 8,
        }}>
          <p style={{ fontSize: 12, color: 'rgba(255,255,255,0.45)', marginBottom: 2 }}>Logged in as</p>
          <p style={{ fontSize: 13, color: '#fff', fontWeight: 600, marginBottom: 10 }}>
            {user.full_name?.split(' ')[0] || user.email}
          </p>
          <button className="side-nav__logout" onClick={logout}>
            <span>🚪</span> Sign Out
          </button>
        </div>
      )}
    </nav>
  );
}

/* ── Bottom navigation (mobile) ────────────────────────────── */
function BottomNav() {
  const location = useLocation();

  return (
    <nav className="bottom-nav" style={{ display: 'flex' }}>
      {NAV_ITEMS.map(item => {
        const active = location.pathname === item.href;
        return (
          <a
            key={item.href}
            href={item.href}
            className={`bottom-nav__item${active ? ' active' : ''}`}
          >
            <span style={{ fontSize: 20 }}>{item.icon}</span>
            {item.label}
          </a>
        );
      })}
    </nav>
  );
}

/* ── Protected route wrapper ───────────────────────────────── */
function ProtectedRoute({ children }) {
  const { user, loading } = useAuth();
  if (loading) return <Loader message="Checking session…" />;
  if (!user)   return <Navigate to="/login" replace />;

  return (
    <div className="app-shell">
      <SideNav />
      <div className="page-content">
        {children}
      </div>
      <BottomNav />
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* Public */}
          <Route path="/login" element={<Login />} />

          {/* Protected */}
          <Route path="/"         element={<ProtectedRoute><Home /></ProtectedRoute>} />
          <Route path="/timeline" element={<ProtectedRoute><Timeline /></ProtectedRoute>} />
          <Route path="/chat"     element={<ProtectedRoute><Chat /></ProtectedRoute>} />
          <Route path="/guide"    element={<ProtectedRoute><Guide /></ProtectedRoute>} />

          {/* Fallback */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
