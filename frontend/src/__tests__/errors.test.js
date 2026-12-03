import { getErrorMessage } from '../utils/errors';
import { axiosError } from './testUtils';

describe('getErrorMessage', () => {
  test('uses ProblemDetails detail', () => {
    expect(getErrorMessage(axiosError(409, { title: 'Conflict', detail: "A course with code 'X' already exists." })))
      .toBe("A course with code 'X' already exists.");
  });

  test('joins ASP.NET validation errors', () => {
    const err = axiosError(400, { title: 'One or more validation errors occurred.', errors: { Title: ['Title is required.'], Credits: ['Credits must be between 1 and 10.'] } });
    expect(getErrorMessage(err)).toBe('Title is required. Credits must be between 1 and 10.');
  });

  test('explains network failures', () => {
    const err = new Error('Network Error');
    expect(getErrorMessage(err)).toMatch(/Cannot reach the server/);
  });

  test('falls back on status code', () => {
    expect(getErrorMessage(axiosError(403, ''))).toMatch(/permission/);
  });
});
