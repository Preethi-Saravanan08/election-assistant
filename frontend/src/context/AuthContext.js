/**
 * context/AuthContext.js
 * ──────────────────────
 * Global authentication state shared across the entire app.
 * Wraps authService calls and exposes { user, login, register, logout, loading }.
 *
 * Used by:
 *   App.js          → <AuthProvider> wraps all routes
 *   pages/Login.js  → const { login, register } = useAuth()
 *   pages/Home.js   → const { user, logout } = useAuth()
 *   api/deps        → token in localStorage is auto-sent by api.js interceptor
 */
import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import * as authService from '../services/authService';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser]       = useState(null);
  const [loading, setLoading] = useState(true);  // true while initial auth check runs

  // ── On mount: restore session from token ──────────────────────────────────
  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) { setLoading(false); return; }
    authService.getMe()
      .then(setUser)
      .catch(() => localStorage.removeItem('token'))
      .finally(() => setLoading(false));
  }, []);

  const login = useCallback(async (email, password) => {
    await authService.login(email, password);
    const me = await authService.getMe();
    setUser(me);
  }, []);

  const register = useCallback(async (payload) => {
    await authService.register(payload);
    const me = await authService.getMe();
    setUser(me);
  }, []);

  const logout = useCallback(() => {
    authService.logout();
    setUser(null);
  }, []);

  const updateUser = useCallback(async (payload) => {
    const updated = await authService.updateMe(payload);
    setUser(updated);
    return updated;
  }, []);

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, updateUser }}>
      {children}
    </AuthContext.Provider>
  );
}

/** Hook: const { user, login, logout } = useAuth() */
export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>');
  return ctx;
}
