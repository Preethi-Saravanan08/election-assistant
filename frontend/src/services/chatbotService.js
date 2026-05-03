/**
 * services/chatbotService.js
 * ──────────────────────────
 * Wraps AI chatbot endpoints.
 *
 * Consumed by:
 *   pages/Chat.js   → sendMessage(), fetchSessions()
 */
import api from './api';

/**
 * POST /api/chat/message
 * @param {string} content      – user's message text
 * @param {number|null} sessionId – existing session or null to start a new one
 * @returns ChatResponse { session_id, reply, messages }
 */
export const sendMessage = async (content, sessionId = null) => {
  const { data } = await api.post('/api/chat/message', {
    content,
    session_id: sessionId,
  });
  return data;
};

/** GET /api/chat/sessions → list of user's sessions */
export const fetchSessions = async () => {
  const { data } = await api.get('/api/chat/sessions');
  return data;
};

/** GET /api/chat/sessions/:id → single session with messages */
export const fetchSession = async (sessionId) => {
  const { data } = await api.get(`/api/chat/sessions/${sessionId}`);
  return data;
};
