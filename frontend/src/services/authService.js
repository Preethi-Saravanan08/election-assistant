/**
 * services/authService.js
 * ───────────────────────
 * Wraps backend auth endpoints.
 * Stores / removes the JWT from localStorage.
 *
 * Consumed by:
 *   context/AuthContext.js  → login(), register(), logout()
 *   pages/Login.js          → calls login() / register()
 */
import api from './api';

/** POST /api/auth/login → returns { access_token } */
export const login = async (email, password) => {
  const { data } = await api.post('/api/auth/login', { email, password });
  localStorage.setItem('token', data.access_token);
  return data;
};

/** POST /api/auth/register → returns { access_token } */
export const register = async (payload) => {
  const { data } = await api.post('/api/auth/register', payload);
  localStorage.setItem('token', data.access_token);
  return data;
};

/** Remove token and clear auth state */
export const logout = () => {
  localStorage.removeItem('token');
};

/** GET /api/user/me → returns User object */
export const getMe = async () => {
  const { data } = await api.get('/api/user/me');
  return data;
};

/** PUT /api/user/me → update profile fields */
export const updateMe = async (payload) => {
  const { data } = await api.put('/api/user/me', payload);
  return data;
};
