/**
 * components/Chat/ChatBox.js
 * ──────────────────────────
 * Full chat interface: message list + suggested questions + input bar.
 * This component is completely self-contained in terms of UI but calls
 * chatbotService via props/hooks to stay testable.
 *
 * Props:
 *   messages        – array of { id, role, content, created_at }
 *   onSend          – async (text: string) => void
 *   loading         – bool, true while waiting for AI reply
 *   suggestedQuestions – string[]
 */
import React, { useRef, useEffect, useState } from 'react';
import MessageBubble from './MessageBubble';

const SUGGESTIONS = [
  'How do I register to vote?',
  'What ID do I need at the booth?',
  'Where is my polling booth?',
  'What are the voting hours?',
  'How does the EVM work?',
  'What is NOTA?',
];

export default function ChatBox({ messages = [], onSend, loading = false }) {
  const [text, setText] = useState('');
  const bottomRef = useRef(null);

  // Auto-scroll to latest message
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  const handleSend = () => {
    const trimmed = text.trim();
    if (!trimmed || loading) return;
    setText('');
    onSend(trimmed);
  };

  const handleKey = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSend(); }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>

      {/* ── Messages ────────────────────────────────────────────── */}
      <div style={{
        flex: 1, overflowY: 'auto', padding: '16px 16px 0',
      }}>
        {messages.length === 0 && (
          <div style={{
            textAlign: 'center', padding: '40px 20px',
            color: 'var(--text-muted)', fontSize: 14,
          }}>
            <div style={{ fontSize: 40, marginBottom: 12 }}>🗳️</div>
            <p>Ask me anything about the election process!</p>
          </div>
        )}
        {messages.map((m) => (
          <MessageBubble key={m.id} role={m.role} content={m.content} time={m.created_at} />
        ))}

        {/* Typing indicator */}
        {loading && (
          <div style={{ display: 'flex', gap: 8, alignItems: 'flex-end', marginBottom: 12 }}>
            <div style={{
              width: 30, height: 30, borderRadius: '50%', background: 'var(--blue-50)',
              display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 14,
            }}>🤖</div>
            <div style={{
              padding: '12px 16px', background: 'var(--bg-input)',
              borderRadius: '18px 18px 18px 4px',
              display: 'flex', gap: 5, alignItems: 'center',
            }}>
              {[0, 1, 2].map(i => (
                <span key={i} style={{
                  width: 7, height: 7, borderRadius: '50%',
                  background: 'var(--text-muted)',
                  animation: 'blink 1.2s infinite',
                  animationDelay: `${i * 0.2}s`,
                }} />
              ))}
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* ── Suggested questions ──────────────────────────────────── */}
      {messages.length === 0 && (
        <div style={{
          padding: '8px 16px', display: 'flex', flexWrap: 'wrap', gap: 6,
        }}>
          {SUGGESTIONS.map((q) => (
            <button
              key={q}
              onClick={() => onSend(q)}
              style={{
                background: 'var(--blue-50)', color: 'var(--blue-800)',
                border: '1px solid var(--blue-100)', borderRadius: 20,
                padding: '5px 12px', fontSize: 12, cursor: 'pointer',
                transition: 'all 0.15s',
              }}
              onMouseEnter={e => e.target.style.background = 'var(--blue-100)'}
              onMouseLeave={e => e.target.style.background = 'var(--blue-50)'}
            >
              {q}
            </button>
          ))}
        </div>
      )}

      {/* ── Input bar ────────────────────────────────────────────── */}
      <div style={{
        padding: '12px 16px',
        borderTop: '1px solid var(--border-light)',
        display: 'flex', gap: 10, alignItems: 'flex-end',
        background: 'var(--bg-card)',
      }}>
        <textarea
          value={text}
          onChange={e => setText(e.target.value)}
          onKeyDown={handleKey}
          placeholder="Ask about elections, voting, registration…"
          rows={1}
          style={{
            flex: 1, padding: '10px 14px',
            border: '1px solid var(--border-mid)',
            borderRadius: 20, resize: 'none', fontSize: 14,
            background: 'var(--bg-input)', color: 'var(--text-primary)',
            lineHeight: 1.5, maxHeight: 100, overflowY: 'auto',
          }}
        />
        <button
          onClick={handleSend}
          disabled={!text.trim() || loading}
          style={{
            width: 40, height: 40, borderRadius: '50%',
            background: text.trim() && !loading ? 'var(--blue-600)' : 'var(--bg-input)',
            color: text.trim() && !loading ? '#fff' : 'var(--text-muted)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 18, transition: 'all 0.2s', flexShrink: 0,
          }}
        >
          ↑
        </button>
      </div>

      <style>{`
        @keyframes blink {
          0%, 80%, 100% { opacity: 0.3; }
          40% { opacity: 1; }
        }
      `}</style>
    </div>
  );
}
