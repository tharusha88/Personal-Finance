// Set VITE_API_BASE in frontend/.env.local to use a server other than this computer.
export const API_BASE = import.meta.env.VITE_API_BASE || 'http://127.0.0.1:8000';

const readError = (body) => {
  if (typeof body?.detail === 'string') return body.detail;
  if (Array.isArray(body?.detail)) return body.detail.map(d => d.msg).join(', ');
  return 'Something went wrong on the server';
};

// Resolves with the response data, or throws an Error whose message can be shown to the user.
export async function apiRequest(path, { method = 'GET', body } = {}) {
  let response;
  try {
    response = await fetch(`${API_BASE}${path}`, {
      method,
      headers: body ? { 'Content-Type': 'application/json' } : undefined,
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new Error('Network error! Server is down.');
  }
  const result = await response.json().catch(() => null);
  if (!response.ok) {
    const error = new Error(readError(result));
    error.status = response.status;
    throw error;
  }
  return result?.data;
}
