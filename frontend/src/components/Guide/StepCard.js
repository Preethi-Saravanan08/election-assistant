/**
 * components/Guide/StepCard.js
 * ────────────────────────────
 * A single step in the voting guide.
 * Renders the icon, title, description and a checklist.
 * Calls onCheck(itemIndex, checked) when a checklist item is toggled.
 *
 * Props:
 *   step        – { icon, title, description, checks: string[] }
 *   checkedItems – boolean[]  (which checks are done)
 *   onCheck     – (itemIndex: number, value: boolean) => void
 */
import React from 'react';

export default function StepCard({ step, checkedItems = [], onCheck }) {
  return (
    <div>
      {/* Icon */}
      <div style={{
        width: 64, height: 64, borderRadius: 20,
        background: 'var(--blue-50)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        fontSize: 32, marginBottom: 18,
      }}>
        {step.icon}
      </div>

      {/* Title */}
      <h2 style={{
        fontFamily: 'var(--font-heading)', fontWeight: 700,
        fontSize: 22, marginBottom: 10, color: 'var(--text-primary)',
      }}>
        {step.title}
      </h2>

      {/* Description */}
      <p style={{
        fontSize: 14, color: 'var(--text-secondary)',
        lineHeight: 1.65, marginBottom: 24,
      }}>
        {step.description}
      </p>

      {/* Checklist */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        {step.checks.map((item, i) => {
          const checked = checkedItems[i] || false;
          return (
            <div
              key={i}
              onClick={() => onCheck(i, !checked)}
              style={{
                display: 'flex', gap: 12, alignItems: 'center', cursor: 'pointer',
              }}
            >
              {/* Checkbox */}
              <div style={{
                width: 22, height: 22, borderRadius: 6, flexShrink: 0,
                border: checked ? 'none' : '1.5px solid var(--border-mid)',
                background: checked ? 'var(--blue-600)' : 'var(--bg-input)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                color: '#fff', fontSize: 12, transition: 'all 0.15s',
              }}>
                {checked ? '✓' : ''}
              </div>
              {/* Label */}
              <span style={{
                fontSize: 14,
                color: checked ? 'var(--text-muted)' : 'var(--text-primary)',
                textDecoration: checked ? 'line-through' : 'none',
                transition: 'all 0.15s',
              }}>
                {item}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
