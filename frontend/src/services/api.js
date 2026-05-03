/**
 * services/api.js
 * ───────────────
 * Base Axios instance shared by all service files.
 * Sets the backend URL and attaches the JWT Authorization header
 * automatically on every request via a request interceptor.
 *
 * Used by:
 *   authService.js      → /api/auth/*
 *   electionService.js  → /api/election/*
 *   chatbotService.js   → /api/chat/*
 */
import axios from 'axios';

const BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:8000';

const api = axios.create({
  baseURL: BASE_URL,
  headers: { 'Content-Type': 'application/json' },
  timeout: 15000,
});

// ── Request interceptor — attach JWT if present ───────────────────────────────
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// ── Response interceptor — redirect to /login on 401 ─────────────────────────
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export default api;
