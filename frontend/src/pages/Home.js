/**
 * pages/Home.js
 * ─────────────
 * Main landing screen after login.
 * Fully responsive: mobile card layout + desktop wide grid.
 */
import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { fetchProgress } from '../services/electionService';
import ProgressBar from '../components/UI/ProgressBar';
import Card from '../components/UI/Card';

const ACTION_CARDS = [
  { icon: '📋', title: 'Voting Steps',      sub: 'Step-by-step guide',    path: '/guide',    color: 'var(--blue-50)',  border: 'var(--blue-100)' },
  { icon: '📅', title: 'Election Timeline', sub: 'Key dates & deadlines', path: '/timeline', color: 'var(--amber-50)', border: 'var(--amber-100)' },
  { icon: '📍', title: 'Find My Booth',     sub: 'Polling booth locator',  path: '/guide',    color: 'var(--green-50)', border: '#c0dd97' },
  { icon: '🤖', title: 'Ask Assistant',     sub: 'AI-powered Q&A',        path: '/chat',     color: 'var(--teal-50)',  border: '#9fe1cb' },
];

const QUICK_TIMELINE = [
  { date: 'Apr 10', label: 'Registration Closed', status: 'done' },
  { date: 'May 12', label: 'Polling Day',          status: 'soon' },
  { date: 'May 15', label: 'Results Announced',    status: 'upcoming' },
];

const STATUS_DOT = {
  done:     'var(--green-600)',
  soon:     'var(--amber-400)',
  upcoming: 'var(--blue-400)',
};

export default function Home() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [progress, setProgress] = useState({ voter_score: 0, completed_steps: [], badges: [] });
  const [lang, setLang] = useState('en');

  const GREETINGS = { en: 'Ready to vote?', hi: 'मतदान के लिए तैयार?', ta: 'வாக்களிக்க தயாரா?' };

  useEffect(() => {
    fetchProgress()
      .then(setProgress)
      .catch(() => {});
  }, []);

  return (
    <div>
      {/* ── Navbar (mobile only — desktop uses SideNav) ────────── */}
      <nav style={{
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        padding: '14px 20px', borderBottom: '1px solid var(--border-light)',
        background: 'var(--bg-card)',
      }}>
        {/* Logo — hidden on desktop since SideNav has it */}
        <span style={{
          fontFamily: 'var(--font-heading)', fontWeight: 700,
          fontSize: 18, color: 'var(--blue-800)',
        }}>
          🗳️ VoteAssist
        </span>

        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          {/* Language switcher */}
          {['en','hi','ta'].map(l => (
            <button
              key={l}
              onClick={() => setLang(l)}
              style={{
                padding: '3px 10px', borderRadius: 20, fontSize: 11,
                background: lang === l ? 'var(--blue-50)' : 'transparent',
                color: lang === l ? 'var(--blue-800)' : 'var(--text-muted)',
                border: `1px solid ${lang === l ? 'var(--blue-100)' : 'var(--border-light)'}`,
                fontWeight: lang === l ? 600 : 400,
                transition: 'all 0.15s',
              }}
            >
              {l === 'en' ? 'EN' : l === 'hi' ? 'हि' : 'த'}
            </button>
          ))}
          {/* Sign out — visible on mobile only (desktop uses sidebar) */}
          <button
            onClick={logout}
            className="mobile-only-btn"
            style={{ padding: '3px 10px', borderRadius: 20, fontSize: 11, color: 'var(--text-muted)', border: '1px solid var(--border-light)' }}
          >
            Sign out
          </button>
        </div>
      </nav>

      {/* ── Desktop wrapper ─────────────────────────────────────── */}
      <div className="desktop-content-wrap" style={{ maxWidth: '100%' }}>

        {/* ── Hero banner ─────────────────────────────────────── */}
        <div className="hero-banner" style={{
          background: 'linear-gradient(135deg, var(--blue-800), var(--blue-400))',
          padding: '28px 24px 36px', position: 'relative', overflow: 'hidden',
        }}>
          <div style={{
            position: 'absolute', right: -40, top: -40, width: 220, height: 220,
            borderRadius: '50%', background: 'rgba(255,255,255,0.06)',
          }} />
          <div style={{
            position: 'absolute', right: 60, bottom: -60, width: 160, height: 160,
            borderRadius: '50%', background: 'rgba(255,255,255,0.04)',
          }} />
          <p style={{ color: 'var(--blue-100)', fontSize: 13, marginBottom: 4 }}>
            Welcome, {user?.full_name?.split(' ')[0] || 'Voter'} 👋
          </p>
          <h1 style={{
            fontFamily: 'var(--font-heading)', fontWeight: 700,
            fontSize: 28, color: '#fff', lineHeight: 1.2, marginBottom: 14,
          }}>
            {GREETINGS[lang]}
          </h1>
          <div style={{
            display: 'inline-flex', alignItems: 'center', gap: 8,
            background: 'rgba(255,255,255,0.15)', borderRadius: 20,
            padding: '6px 14px', fontSize: 13, color: '#fff',
            border: '1px solid rgba(255,255,255,0.25)',
          }}>
            <span style={{ width: 8, height: 8, borderRadius: '50%', background: 'var(--amber-100)', display: 'inline-block' }} />
            {user?.location || 'Tamil Nadu'}
          </div>
        </div>

        {/* ── Two-column on desktop: score + timeline ────────── */}
        <div className="desktop-two-col" style={{ display: 'block' }}>

          {/* Voter score card */}
          <div style={{
            padding: '18px 24px',
            borderBottom: '1px solid var(--border-light)',
            background: 'var(--bg-card)',
          }}>
            <p style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 6 }}>
              <strong style={{ color: 'var(--text-primary)', fontSize: 13 }}>Voter Ready Score</strong>
              {' '}— {progress.completed_steps.length} of 5 steps done
            </p>
            <ProgressBar value={progress.voter_score} height={8} />
            <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 8, alignItems: 'center' }}>
              <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                {progress.voter_score === 100 ? '🏆 All steps complete!' : 'Complete all 5 steps to be fully ready'}
              </span>
              <span style={{
                fontFamily: 'var(--font-heading)', fontWeight: 700,
                fontSize: 20, color: 'var(--blue-800)',
              }}>
                {progress.voter_score}%
              </span>
            </div>

            {/* Badges */}
            {progress.badges.length > 0 && (
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 12 }}>
                {progress.badges.map(b => (
                  <span key={b} style={{
                    background: 'var(--amber-50)', color: 'var(--amber-400)',
                    border: '1px solid var(--amber-100)', borderRadius: 20,
                    padding: '3px 12px', fontSize: 12, fontWeight: 500,
                  }}>
                    🏆 {b === 'voter-ready' ? 'Voter Ready!' : 'First Step'}
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* Quick timeline card */}
          <div style={{
            padding: '18px 24px',
            background: 'var(--bg-card)',
            borderBottom: '1px solid var(--border-light)',
          }}>
            <p style={{
              fontSize: 12, fontWeight: 600, color: 'var(--text-muted)',
              textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 12,
            }}>
              Upcoming
            </p>
            {QUICK_TIMELINE.map((t, i) => (
              <div key={i} style={{
                display: 'flex', alignItems: 'center', gap: 12,
                padding: '10px 0',
                borderBottom: i < QUICK_TIMELINE.length - 1 ? '1px solid var(--border-light)' : 'none',
              }}>
                <div style={{ width: 10, height: 10, borderRadius: '50%', background: STATUS_DOT[t.status], flexShrink: 0 }} />
                <span style={{ fontSize: 12, color: 'var(--text-muted)', minWidth: 52 }}>{t.date}</span>
                <span style={{ fontSize: 13, fontWeight: 500 }}>{t.label}</span>
              </div>
            ))}
            <button
              onClick={() => navigate('/timeline')}
              style={{
                marginTop: 12, color: 'var(--blue-600)', fontSize: 13,
                fontWeight: 600, background: 'none', border: 'none',
                cursor: 'pointer',
              }}
            >
              View full timeline →
            </button>
          </div>
        </div>

        {/* ── Action cards ─────────────────────────────────────── */}
        <div style={{ padding: '20px 24px 28px', background: 'var(--bg-card)' }}>
          <p style={{
            fontSize: 12, fontWeight: 600, color: 'var(--text-muted)',
            textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 14,
          }}>
            What do you need?
          </p>
          <div
            className="action-grid"
            style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}
          >
            {ACTION_CARDS.map(c => (
              <div
                key={c.title}
                className="action-card"
                onClick={() => navigate(c.path)}
                style={{
                  background: 'var(--bg-card)',
                  border: `1px solid ${c.border}`,
                  borderRadius: 'var(--radius-lg)',
                  padding: '18px 16px',
                  boxShadow: 'var(--shadow-sm)',
                }}
              >
                <div style={{
                  width: 44, height: 44, borderRadius: 12,
                  background: c.color, display: 'flex',
                  alignItems: 'center', justifyContent: 'center',
                  fontSize: 22, marginBottom: 12,
                }}>
                  {c.icon}
                </div>
                <p style={{ fontFamily: 'var(--font-heading)', fontWeight: 600, fontSize: 14, marginBottom: 3 }}>
                  {c.title}
                </p>
                <p style={{ fontSize: 12, color: 'var(--text-muted)' }}>{c.sub}</p>
              </div>
            ))}
          </div>
        </div>

      </div>
    </div>
  );
}
