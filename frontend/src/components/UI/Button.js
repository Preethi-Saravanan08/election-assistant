/**
 * components/UI/Button.js
 * ───────────────────────
 * Reusable button with variant + size + loading state.
 *
 * Props:
 *   variant  – "primary" | "secondary" | "ghost"
 *   size     – "sm" | "md" | "lg"
 *   loading  – shows spinner + disables click
 *   fullWidth – stretches to 100%
 */
import React from 'react';

const styles = {
  base: {
    display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
    gap: '8px', borderRadius: 'var(--radius-md)', fontFamily: 'var(--font-heading)',
    fontWeight: 600, cursor: 'pointer', border: 'none', transition: 'all 0.18s ease',
    whiteSpace: 'nowrap',
  },
  primary: {
    background: 'var(--blue-600)', color: '#fff',
  },
  secondary: {
    background: 'transparent', color: 'var(--blue-600)',
    border: '1.5px solid var(--blue-600)',
  },
  ghost: {
    background: 'var(--bg-input)', color: 'var(--text-secondary)',
  },
  sm:  { padding: '8px 16px',  fontSize: '13px' },
  md:  { padding: '11px 22px', fontSize: '14px' },
  lg:  { padding: '14px 28px', fontSize: '15px' },
};

export default function Button({
  children, variant = 'primary', size = 'md',
  loading = false, fullWidth = false,
  style = {}, ...props
}) {
  return (
    <button
      disabled={loading || props.disabled}
      style={{
        ...styles.base,
        ...styles[variant],
        ...styles[size],
        width: fullWidth ? '100%' : undefined,
        opacity: (loading || props.disabled) ? 0.65 : 1,
        ...style,
      }}
      {...props}
    >
      {loading && (
        <span style={{
          width: 14, height: 14, borderRadius: '50%',
          border: '2px solid rgba(255,255,255,0.4)',
          borderTopColor: '#fff', animation: 'spin 0.7s linear infinite',
        }} />
      )}
      {children}
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </button>
  );
}
