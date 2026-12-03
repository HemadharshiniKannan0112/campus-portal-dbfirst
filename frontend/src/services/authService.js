import apiClient from '../api/apiClient';
import { STORAGE_KEYS } from '../config';

/** Authentication API calls and JWT session storage. */
const authService = {
  async login(email, password) {
    const { data } = await apiClient.post('/auth/login', { email, password });
    authService.saveSession(data);
    return data;
  },

  async register(payload) {
    const { data } = await apiClient.post('/auth/register', payload);
    authService.saveSession(data);
    return data;
  },

  async getProfile() {
    const { data } = await apiClient.get('/auth/me');
    return data;
  },

  saveSession({ token, user, expiresAt }) {
    localStorage.setItem(STORAGE_KEYS.token, token);
    localStorage.setItem(STORAGE_KEYS.user, JSON.stringify(user));
    if (expiresAt) localStorage.setItem(STORAGE_KEYS.expiresAt, expiresAt);
  },

  logout() {
    Object.values(STORAGE_KEYS).forEach((k) => localStorage.removeItem(k));
  },

  /** Returns the stored user if a non-expired token exists, otherwise null. */
  getStoredUser() {
    const token = localStorage.getItem(STORAGE_KEYS.token);
    const raw = localStorage.getItem(STORAGE_KEYS.user);
    const expiresAt = localStorage.getItem(STORAGE_KEYS.expiresAt);
    if (!token || !raw) return null;
    if (expiresAt && new Date(expiresAt).getTime() <= Date.now()) {
      authService.logout();
      return null;
    }
    try {
      return JSON.parse(raw);
    } catch {
      authService.logout();
      return null;
    }
  }
};

export default authService;
