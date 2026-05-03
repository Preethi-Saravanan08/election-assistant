/**
 * pages/Chat.js
 * ─────────────
 * AI chatbot page.
 *
 * Data flow:
 *   User types → sendMessage(text, sessionId)
 *             → chatbotService.sendMessage() → POST /api/chat/message
 *             → backend calls Anthropic API
 *             → returns { session_id, reply, messages }
 *             → renders <ChatBox> with updated messages
 */
import React, { useState } from 'react';
import Navbar from '../components/UI/Navbar';
import ChatBox from '../components/Chat/ChatBox';
import { sendMessage } from '../services/chatbotService';

export default function Chat() {
  const [messages, setMessages]   = useState([]);
  const [sessionId, setSessionId] = useState(null);
  const [loading, setLoading]     = useState(false);

  const handleSend = async (text) => {
    // Optimistically add user message to UI
    const tempUserMsg = {
      id: Date.now(), role: 'user',
      content: text, created_at: new Date().toISOString(),
    };
    setMessages(prev => [...prev, tempUserMsg]);
    setLoading(true);

    try {
      const response = await sendMessage(text, sessionId);
      setSessionId(response.session_id);
      // Replace optimistic messages with authoritative server list
      setMessages(response.messages);
    } catch (err) {
      const errorMsg = {
        id: Date.now() + 1, role: 'assistant',
        content: '⚠️ Sorry, I could not connect to the server. Please check your connection and try again.',
        created_at: new Date().toISOString(),
      };
      setMessages(prev => [...prev, errorMsg]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100vh' }}>
      {/* Header */}
      <div style={{
        display: 'flex', alignItems: 'center', gap: 12, padding: '14px 20px',
        borderBottom: '1px solid var(--border-light)', background: 'var(--bg-card)',
        flexShrink: 0,
      }}>
        <Navbar
          title=""
          showBack
        />
        <div style={{
          width: 38, height: 38, borderRadius: '50%', background: 'var(--blue-50)',
          display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18,
        }}>
          🤖
        </div>
        <div>
          <p style={{ fontFamily: 'var(--font-heading)', fontWeight: 700, fontSize: 15 }}>
            Election Assistant
          </p>
          <p style={{ fontSize: 11, color: 'var(--green-600)' }}>
            ● AI-powered • Always available
          </p>
        </div>
      </div>

      {/* ChatBox fills remaining space */}
      <div style={{ flex: 1, overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
        <ChatBox
          messages={messages}
          onSend={handleSend}
          loading={loading}
        />
      </div>
    </div>
  );
}
