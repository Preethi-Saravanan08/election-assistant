/**
 * components/Timeline/TimelineItem.js
 * ────────────────────────────────────
 * Single row in the election timeline.
 *
 * Props:
 *   event    – ElectionEvent { title, description, event_date, status, category }
 *   isLast   – hides the vertical connector line for the last item
 */
import React from 'react';

const STATUS_CONFIG = {
  done:     { dot: 'var(--green-600)',  bg: 'var(--green-50)',  text: 'var(--green-600)',  label: 'Completed' },
  soon:     { dot: 'var(--amber-400)',  bg: 'var(--amber-50)',  text: 'var(--amber-400)',  label: 'Upcoming Soon' },
  upcoming: { dot: 'var(--blue-400)',   bg: 'var(--blue-50)',   text: 'var(--blue-800)',   label: 'Upcoming' },
};

const CATEGORY_ICONS = {
  registration: '📝',
  polling:      '🗳️',
  results:      '📊',
  general:      '📋',
};

export default function TimelineItem({ event, isLast = false }) {
  const cfg = STATUS_CONFIG[event.status] || STATUS_CONFIG.upcoming;
  const icon = CATEGORY_ICONS[event.category] || '📋';

  const formatDate = (iso) =>
    new Date(iso).toLocaleDateString('en-IN', {
      day: 'numeric', month: 'short', year: 'numeric',
    });

  return (
    <div style={{ display: 'flex', gap: 14 }}>
      {/* ── Left: dot + line ──────────────────────────────────── */}
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', paddingTop: 4 }}>
        <div style={{
          width: 14, height: 14, borderRadius: '50%',
          background: cfg.dot, flexShrink: 0,
          boxShadow: `0 0 0 3px ${cfg.bg}`,
        }} />
        {!isLast && (
          <div style={{ width: 1.5, flex: 1, background: 'var(--border-light)', margin: '4px 0' }} />
        )}
      </div>

      {/* ── Right: content ────────────────────────────────────── */}
      <div style={{ flex: 1, paddingBottom: isLast ? 0 : 20 }}>
        <p style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 3 }}>
          {icon} {formatDate(event.event_date)}
        </p>
        <p style={{ fontFamily: 'var(--font-heading)', fontWeight: 600, fontSize: 14, marginBottom: 4 }}>
          {event.title}
        </p>
        {event.description && (
          <p style={{ fontSize: 13, color: 'var(--text-secondary)', lineHeight: 1.5, marginBottom: 6 }}>
            {event.description}
          </p>
        )}
        <span style={{
          display: 'inline-block', fontSize: 11, fontWeight: 500,
          padding: '2px 10px', borderRadius: 20,
          background: cfg.bg, color: cfg.text,
        }}>
          {cfg.label}
        </span>
      </div>
    </div>
  );
}
