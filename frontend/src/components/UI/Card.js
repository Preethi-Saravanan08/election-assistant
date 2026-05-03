/**
 * components/UI/Card.js
 * ─────────────────────
 * Base card wrapper with optional hover lift and click handler.
 *
 * Props:
 *   onClick   – makes the card interactive (pointer cursor + lift on hover)
 *   padding   – inner padding (default "16px")
 *   style     – extra inline styles
 */
import React, { useState } from 'react';

export default function Card({ children, onClick, padding = '16px', style = {}, className = '' }) {
  const [hovered, setHovered] = useState(false);

  return (
    <div
      className={className}
      onClick={onClick}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        background: 'var(--bg-card)',
        borderRadius: 'var(--radius-lg)',
        border: '1px solid var(--border-light)',
        padding,
        cursor: onClick ? 'pointer' : 'default',
        transform: onClick && hovered ? 'translateY(-2px)' : 'none',
        boxShadow: hovered && onClick ? 'var(--shadow-md)' : 'var(--shadow-sm)',
        transition: 'transform 0.18s ease, box-shadow 0.18s ease',
        ...style,
      }}
    >
      {children}
    </div>
  );
}
