/**
 * services/electionService.js
 * ───────────────────────────
 * Wraps election timeline + user progress endpoints.
 *
 * Consumed by:
 *   pages/Timeline.js    → fetchTimeline()
 *   pages/Guide.js       → fetchProgress(), updateProgress()
 *   pages/Home.js        → fetchProgress()
 */
import api from './api';

/** GET /api/election/timeline?state=Tamil+Nadu */
export const fetchTimeline = async (state = 'Tamil Nadu') => {
  const { data } = await api.get('/api/election/timeline', { params: { state } });
  return data;
};

/** GET /api/user/progress */
export const fetchProgress = async () => {
  const { data } = await api.get('/api/user/progress');
  return data;
};

/**
 * POST /api/user/progress
 * @param {number} stepId   – guide step number (1-5)
 * @param {boolean} completed
 */
export const updateProgress = async (stepId, completed = true) => {
  const { data } = await api.post('/api/user/progress', { step_id: stepId, completed });
  return data;
};
