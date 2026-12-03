import apiClient from '../api/apiClient';
import { STORAGE_KEYS } from '../config';

describe('apiClient interceptors', () => {
  beforeEach(() => localStorage.clear());

  const runRequestInterceptor = (config) => apiClient.interceptors.request.handlers[0].fulfilled(config);
  const runResponseError = (error) => apiClient.interceptors.response.handlers[0].rejected(error);

  test('adds the Bearer token header when a token is stored', () => {
    localStorage.setItem(STORAGE_KEYS.token, 'my-jwt');
    const config = runRequestInterceptor({ headers: {} });
    expect(config.headers.Authorization).toBe('Bearer my-jwt');
  });

  test('does not add a header when signed out', () => {
    const config = runRequestInterceptor({ headers: {} });
    expect(config.headers.Authorization).toBeUndefined();
  });

  test('clears the session and raises auth:expired on 401', async () => {
    localStorage.setItem(STORAGE_KEYS.token, 'old');
    const listener = jest.fn();
    window.addEventListener('auth:expired', listener);

    await expect(runResponseError({ config: { url: '/courses' }, response: { status: 401 } })).rejects.toBeTruthy();

    expect(localStorage.getItem(STORAGE_KEYS.token)).toBeNull();
    expect(listener).toHaveBeenCalled();
    window.removeEventListener('auth:expired', listener);
  });
});
