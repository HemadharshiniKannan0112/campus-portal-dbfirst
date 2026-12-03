import axios from 'axios';
import { API_BASE_URL, STORAGE_KEYS } from '../config';

/**
 * Shared Axios instance.
 * - Adds the JWT from localStorage as an "Authorization: Bearer <token>" header.
 * - On 401 (expired / invalid token) clears the session and notifies the app.
 */
const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: { 'Content-Type': 'application/json' },
  timeout: 15000
});

apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem(STORAGE_KEYS.token);
  if (token) {
    config.headers = config.headers || {};
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const isAuthCall = error?.config?.url?.startsWith('/auth/');
    if (error?.response?.status === 401 && !isAuthCall) {
      Object.values(STORAGE_KEYS).forEach((k) => localStorage.removeItem(k));
      window.dispatchEvent(new Event('auth:expired'));
    }
    return Promise.reject(error);
  }
);

export default apiClient;
