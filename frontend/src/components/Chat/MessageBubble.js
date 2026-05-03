/**
 * components/Chat/MessageBubble.js
 * ─────────────────────────────────
 * Single chat message rendered as a left (bot) or right (user) bubble.
 *
 * Props:
 *   role    – "user" | "assistant"
 *   content – message text (newlines converted to <br>)
 *   time    – ISO timestamp string
 */
import React from 'react';

export default function MessageBubble({ role, content, time }) {
  const isUser = role === 'user';

  const formatTime = (iso) => {
    if (!iso) return '';
    return new Date(iso).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  return (
    <div style={{
      display: 'flex',
      flexDirection: isUser ? 'row-reverse' : 'row',
      alignItems: 'flex-end',
      gap: 8,
      marginBottom: 12,
    }}>
      {/* Avatar */}
      {!isUser && (
        <div style={{
          width: 30, height: 30, borderRadius: '50%',
          background: 'var(--blue-50)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: 14, flexShrink: 0,
        }}>
          🤖
        </div>
      )}

      {/* Bubble */}
      <div style={{
        maxWidth: '78%',
        padding: '10px 14px',
        borderRadius: isUser ? '18px 18px 4px 18px' : '18px 18px 18px 4px',
        background: isUser ? 'var(--blue-600)' : 'var(--bg-input)',
        color: isUser ? '#fff' : 'var(--text-primary)',
        fontSize: 14, lineHeight: 1.55,
        whiteSpace: 'pre-wrap',
        wordBreak: 'break-word',
      }}>
        {content}
        <div style={{
          fontSize: 10, marginTop: 4, textAlign: 'right',
          color: isUser ? 'rgba(255,255,255,0.65)' : 'var(--text-muted)',
        }}>
          {formatTime(time)}
        </div>
      </div>
    </div>
  );
}
