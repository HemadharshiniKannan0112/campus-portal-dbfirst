import authService from '../services/authService';
import apiClient from '../api/apiClient';
import { STORAGE_KEYS } from '../config';
import { axiosError } from './testUtils';

jest.mock('../api/apiClient', () => ({
  __esModule: true,
  default: { get: jest.fn(), post: jest.fn() }
}));

const future = new Date(Date.now() + 3600_000).toISOString();

describe('authService', () => {
  beforeEach(() => localStorage.clear());
  afterEach(() => jest.clearAllMocks());

  test('login stores the JWT and user on success', async () => {
    const user = { userId: 1, fullName: 'T', designation: 'Teacher' };
    apiClient.post.mockResolvedValue({ data: { token: 'abc.def.ghi', user, expiresAt: future } });

    const data = await authService.login('teacher@campus.edu', 'Teacher@123');

    expect(apiClient.post).toHaveBeenCalledWith('/auth/login', { email: 'teacher@campus.edu', password: 'Teacher@123' });
    expect(data.user).toEqual(user);
    expect(localStorage.getItem(STORAGE_KEYS.token)).toBe('abc.def.ghi');
    expect(authService.getStoredUser()).toEqual(user);
  });

  test('login failure does not store anything', async () => {
    apiClient.post.mockRejectedValue(axiosError(401, { detail: 'Invalid email or password.' }));

    await expect(authService.login('x@y.com', 'bad')).rejects.toBeTruthy();
    expect(localStorage.getItem(STORAGE_KEYS.token)).toBeNull();
  });

  test('register posts all account fields', async () => {
    apiClient.post.mockResolvedValue({ data: { token: 't', user: { designation: 'Student' }, expiresAt: future } });
    const payload = { fullName: 'A', dateOfBirth: '2004-01-01', designation: 'Student', email: 'a@b.com', password: 'Secret123' };

    await authService.register(payload);

    expect(apiClient.post).toHaveBeenCalledWith('/auth/register', payload);
  });

  test('getStoredUser returns null and clears storage when the token has expired', () => {
    localStorage.setItem(STORAGE_KEYS.token, 't');
    localStorage.setItem(STORAGE_KEYS.user, JSON.stringify({ userId: 1 }));
    localStorage.setItem(STORAGE_KEYS.expiresAt, new Date(Date.now() - 1000).toISOString());

    expect(authService.getStoredUser()).toBeNull();
    expect(localStorage.getItem(STORAGE_KEYS.token)).toBeNull();
  });

  test('logout removes the session', () => {
    authService.saveSession({ token: 't', user: { userId: 1 }, expiresAt: future });
    authService.logout();
    expect(authService.getStoredUser()).toBeNull();
  });
});
