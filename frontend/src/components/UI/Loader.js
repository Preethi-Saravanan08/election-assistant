/**
 * components/UI/Loader.js
 * ───────────────────────
 * Centered spinner used while data is loading.
 */
import React from 'react';

export default function Loader({ message = 'Loading…' }) {
  return (
    <div style={{
      display: 'flex', flexDirection: 'column', alignItems: 'center',
      justifyContent: 'center', padding: '60px 20px', gap: 12,
    }}>
      <div style={{
        width: 36, height: 36, borderRadius: '50%',
        border: '3px solid var(--blue-100)',
        borderTopColor: 'var(--blue-600)',
        animation: 'spin 0.75s linear infinite',
      }} />
      <p style={{ color: 'var(--text-muted)', fontSize: 14 }}>{message}</p>
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}
