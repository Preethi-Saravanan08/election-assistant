/**
 * components/UI/Navbar.js
 * ───────────────────────
 * Top navigation bar — title, optional back button, optional right slot.
 * On desktop the sidebar handles main nav, so Navbar is a slim page header.
 */
import React from 'react';
import { useNavigate } from 'react-router-dom';

export default function Navbar({ title, showBack = false, right }) {
  const navigate = useNavigate();

  return (
    <>
      <nav style={{
        position: 'sticky',
        top: 0,
        width: '100%',
        height: 'var(--navbar-height)',
        background: 'var(--bg-card)',
        borderBottom: '1px solid var(--border-light)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '0 20px',
        zIndex: 100,
        backdropFilter: 'blur(8px)',
      }}>
        {/* Left */}
        <div style={{ width: 36 }}>
          {showBack && (
            <button
              onClick={() => navigate(-1)}
              style={{
                fontSize: 22, color: 'var(--text-primary)', lineHeight: 1,
                display: 'flex', alignItems: 'center', cursor: 'pointer',
                transition: 'opacity 0.15s',
              }}
              onMouseEnter={e => e.currentTarget.style.opacity = '0.6'}
              onMouseLeave={e => e.currentTarget.style.opacity = '1'}
            >
              ←
            </button>
          )}
        </div>

        {/* Title */}
        <span style={{
          fontFamily: 'var(--font-heading)', fontWeight: 700,
          fontSize: 16, color: 'var(--text-primary)',
        }}>
          {title}
        </span>

        {/* Right */}
        <div style={{ width: 36, display: 'flex', justifyContent: 'flex-end' }}>
          {right || null}
        </div>
      </nav>
    </>
  );
}
