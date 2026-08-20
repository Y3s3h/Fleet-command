import { create } from 'zustand';

const API_BASE = 'http://localhost:4000';
const STORAGE_KEY = 'fleet_session';

function loadStored() {
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function persist(session) {
  if (session) sessionStorage.setItem(STORAGE_KEY, JSON.stringify(session));
  else sessionStorage.removeItem(STORAGE_KEY);
}

const stored = loadStored();

export const useAuthStore = create((set, get) => ({
  token: stored?.token || null,
  username: stored?.username || null,
  expiresAt: stored?.expiresAt || null,
  sessionExpired: false,
  error: null,
  loading: false,

  isAuthenticated: () => {
    const { token, expiresAt } = get();
    return Boolean(token) && (!expiresAt || Date.now() < expiresAt);
  },

  login: async (username, password) => {
    set({ loading: true, error: null });
    try {
      const res = await fetch(`${API_BASE}/api/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        set({ loading: false, error: data.error || 'Login failed' });
        return false;
      }
      const expiresAt = Date.now() + data.expiresInMs;
      const session = { token: data.token, username: data.username, expiresAt };
      persist(session);
      set({ ...session, loading: false, error: null, sessionExpired: false });
      return true;
    } catch (e) {
      set({ loading: false, error: 'Cannot reach server. Is the backend running?' });
      return false;
    }
  },

  logout: async () => {
    const { token } = get();
    if (token) {
      try {
        await fetch(`${API_BASE}/api/auth/logout`, {
          method: 'POST',
          headers: { Authorization: `Bearer ${token}` },
        });
      } catch {
        /* ignore network errors on logout */
      }
    }
    persist(null);
    set({ token: null, username: null, expiresAt: null, sessionExpired: false });
  },

  expireSession: () => {
    persist(null);
    set({ token: null, username: null, expiresAt: null, sessionExpired: true });
  },

  clearError: () => set({ error: null }),
}));

export { API_BASE };
