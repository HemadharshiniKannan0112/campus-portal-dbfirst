/**
 * Turns an Axios error into a single human-readable message.
 * Handles ProblemDetails (title/detail), ASP.NET validation errors and network failures.
 */
export function getErrorMessage(error, fallback = 'Something went wrong. Please try again.') {
  if (!error) return fallback;
  const response = error.response;

  if (!response) {
    if (error.code === 'ECONNABORTED') return 'The server took too long to respond. Please try again.';
    if (error.message === 'Network Error') return 'Cannot reach the server. Please check that the API is running.';
    return error.message || fallback;
  }

  const data = response.data;
  if (data && typeof data === 'object') {
    if (data.errors && typeof data.errors === 'object') {
      const messages = Object.values(data.errors).flat().filter(Boolean);
      if (messages.length) return messages.join(' ');
    }
    if (data.detail) return data.detail;
    if (data.message) return data.message;
    if (data.title) return data.title;
  }
  if (typeof data === 'string' && data.trim()) return data;

  switch (response.status) {
    case 401: return 'Your session has expired. Please sign in again.';
    case 403: return 'You do not have permission to perform this action.';
    case 404: return 'The requested record was not found.';
    default: return fallback;
  }
}
