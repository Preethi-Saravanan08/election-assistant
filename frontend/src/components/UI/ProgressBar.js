/**
 * components/UI/ProgressBar.js
 * ────────────────────────────
 * Horizontal fill bar for voter-ready score and guide step progress.
 *
 * Props:
 *   value   – 0-100 (percentage fill)
 *   height  – bar height in px (default 8)
 *   color   – fill color (default blue-600)
 *   label   – optional text label above bar
 */
import React from 'react';

export default function ProgressBar({
  value = 0, height = 8,
  color = 'var(--blue-600)', label,
}) {
  return (
    <div style={{ width: '100%' }}>
      {label && (
        <p style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 6 }}>{label}</p>
      )}
      <div style={{
        width: '100%', height, background: 'var(--bg-input)',
        borderRadius: height, overflow: 'hidden',
      }}>
        <div style={{
          width: `${Math.min(100, Math.max(0, value))}%`,
          height: '100%', background: color,
          borderRadius: height,
          transition: 'width 0.5s ease',
        }} />
      </div>
    </div>
  );
}
