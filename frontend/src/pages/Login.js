/**
 * pages/Login.js
 * ──────────────
 * Login + Register page.
 * Mobile: centered card. Desktop: two-column (branded left + form right).
 */
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Button from '../components/UI/Button';

export default function Login() {
  const { login, register } = useAuth();
  const navigate = useNavigate();

  const [mode, setMode]       = useState('login');
  const [form, setForm]       = useState({ email: '', password: '', full_name: '', location: '' });
  const [error, setError]     = useState('');
  const [loading, setLoading] = useState(false);

  const change = (field) => (e) => setForm(f => ({ ...f, [field]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      if (mode === 'login') {
        await login(form.email, form.password);
      } else {
        await register({
          email: form.email, password: form.password,
          full_name: form.full_name, location: form.location,
        });
      }
      navigate('/');
    } catch (err) {
      setError(err?.response?.data?.detail || 'Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const inputStyle = {
    width: '100%', padding: '13px 16px',
    border: '1.5px solid var(--border-mid)', borderRadius: 'var(--radius-md)',
    fontSize: 14, background: 'var(--bg-input)', color: 'var(--text-primary)',
    outline: 'none', transition: 'border-color 0.15s',
  };

  /* ── Form card (shared by mobile + desktop right panel) ── */
  const formCard = (
    <div className="auth-card" style={{
      width: '100%', maxWidth: 420,
      background: 'var(--bg-card)',
      borderRadius: 'var(--radius-xl)',
      padding: '36px 32px',
      boxShadow: 'var(--shadow-lg)',
    }}>
      {/* Logo */}
      <div style={{ textAlign: 'center', marginBottom: 28 }}>
        <div style={{ fontSize: 48 }}>🗳️</div>
        <h1 style={{
          fontFamily: 'var(--font-heading)', fontWeight: 700,
          fontSize: 22, marginTop: 8,
        }}>
          VoteAssist
        </h1>
        <p style={{ color: 'var(--text-muted)', fontSize: 13, marginTop: 4 }}>
          Your civic election guide
        </p>
      </div>

      {/* Tab toggle */}
      <div style={{
        display: 'flex', background: 'var(--bg-input)',
        borderRadius: 'var(--radius-md)', padding: 4, marginBottom: 24,
      }}>
        {['login', 'register'].map(m => (
          <button
            key={m}
            type="button"
            onClick={() => { setMode(m); setError(''); }}
            style={{
              flex: 1, padding: '9px', borderRadius: 'var(--radius-sm)',
              fontFamily: 'var(--font-heading)', fontWeight: 600, fontSize: 13,
              background: mode === m ? 'var(--bg-card)' : 'transparent',
              color: mode === m ? 'var(--blue-800)' : 'var(--text-muted)',
              boxShadow: mode === m ? 'var(--shadow-sm)' : 'none',
              transition: 'all 0.2s',
              cursor: 'pointer',
            }}
          >
            {m === 'login' ? 'Sign In' : 'Register'}
          </button>
        ))}
      </div>

      {/* Form */}
      <form onSubmit={submit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        {mode === 'register' && (
          <input
            style={inputStyle} type="text" placeholder="Full Name" required
            value={form.full_name} onChange={change('full_name')}
          />
        )}
        <input
          style={inputStyle} type="email" placeholder="Email address" required
          value={form.email} onChange={change('email')}
        />
        <input
          style={inputStyle} type="password" placeholder="Password" required
          value={form.password} onChange={change('password')}
        />
        {mode === 'register' && (
          <input
            style={inputStyle} type="text" placeholder="Location (e.g. Salem, Tamil Nadu)"
            value={form.location} onChange={change('location')}
          />
        )}

        {error && (
          <p style={{
            background: '#FEF2F2', color: '#991B1B', fontSize: 13,
            padding: '10px 14px', borderRadius: 'var(--radius-sm)',
            border: '1px solid #FCA5A5',
          }}>
            {error}
          </p>
        )}

        <Button type="submit" fullWidth loading={loading} style={{ marginTop: 4 }}>
          {mode === 'login' ? 'Sign In' : 'Create Account'}
        </Button>
      </form>

      <p style={{ textAlign: 'center', fontSize: 12, color: 'var(--text-muted)', marginTop: 20 }}>
        By continuing you agree to assist in democratic participation 🇮🇳
      </p>
    </div>
  );

  return (
    <>
      {/* ── Desktop: two-column layout ──────────────────── */}
      <div className="auth-page" style={{ display: 'none' }}>
        {/* Left: branded panel */}
        <div className="auth-page__left">
          <div style={{ maxWidth: 340 }}>
            <div style={{ fontSize: 56, marginBottom: 24 }}>🗳️</div>
            <h2 style={{
              fontFamily: 'var(--font-heading)', fontWeight: 700,
              fontSize: 32, lineHeight: 1.2, marginBottom: 16,
            }}>
              India's Civic Election Guide
            </h2>
            <p style={{ fontSize: 15, opacity: 0.85, lineHeight: 1.7, marginBottom: 28 }}>
              Know your polling booth, track election timelines, prepare your documents, and cast your vote — step by step.
            </p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {[
                { icon: '📋', text: 'Step-by-step voting guide' },
                { icon: '📅', text: 'Official election schedule' },
                { icon: '🤖', text: 'AI-powered civic assistant' },
              ].map(f => (
                <div key={f.text} style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <span style={{
                    width: 36, height: 36, borderRadius: 10,
                    background: 'rgba(255,255,255,0.15)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontSize: 18, flexShrink: 0,
                  }}>{f.icon}</span>
                  <span style={{ fontSize: 14, opacity: 0.9 }}>{f.text}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right: form */}
        <div className="auth-page__right">
          {formCard}
        </div>
      </div>

      {/* ── Mobile: simple centered card ────────────────── */}
      <div className="auth-mobile" style={{
        minHeight: '100vh', display: 'flex',
        alignItems: 'center', justifyContent: 'center',
        background: 'var(--bg-page)', padding: '20px',
      }}>
        {formCard}
      </div>

      {/* Inject CSS to show correct layout per breakpoint */}
      <style>{`
        @media (min-width: 769px) {
          .auth-page   { display: grid !important; }
          .auth-mobile { display: none  !important; }
          .auth-card   { box-shadow: none !important; }
        }
      `}</style>
    </>
  );
}
