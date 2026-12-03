// Base path of the Web API. In development Vite proxies /api to the ASP.NET Core API
// (see vite.config.js). For a production build served from another host, set this to
// the full API URL, e.g. 'https://localhost:44386/api'.
export const API_BASE_URL = '/api';

export const STORAGE_KEYS = {
  token: 'campusPortalDbFirst.token',
  user: 'campusPortalDbFirst.user',
  expiresAt: 'campusPortalDbFirst.expiresAt'
};

export const APP_EDITION = 'EF Core · Database First';
