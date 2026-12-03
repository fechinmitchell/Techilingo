import { API_URL } from './config/constants';
import { getToken, clearToken } from './lib/auth';

export class ApiError extends Error {
  constructor(message, status) {
    super(message);
    this.status = status;
  }
}

async function request(path, { method = 'GET', body, timeoutMs = 20000 } = {}) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  const headers = { 'Content-Type': 'application/json' };
  const token = getToken();
  if (token) headers.Authorization = `Bearer ${token}`;
  try {
    const res = await fetch(`${API_URL}${path}`, {
      method,
      headers,
      body: body ? JSON.stringify(body) : undefined,
      signal: controller.signal,
    });
    const data = await res.json().catch(() => ({}));
    if (res.status === 401 && path !== '/api/auth/login') {
      clearToken();
      window.dispatchEvent(new Event('techilingo:logout'));
    }
    if (!res.ok) throw new ApiError(data.error || `Request failed (${res.status})`, res.status);
    return data;
  } catch (err) {
    if (err.name === 'AbortError') throw new ApiError('The server took too long to answer', 0);
    if (err instanceof ApiError) throw err;
    throw new ApiError('Could not reach the server', 0);
  } finally {
    clearTimeout(timer);
  }
}

export const api = {
  health: () => request('/api/health', { timeoutMs: 8000 }),
  login: (email, password) => request('/api/auth/login', { method: 'POST', body: { email, password } }),
  me: () => request('/api/auth/me'),
  questions: () => request('/api/questions'),
  feedback: (payload) => request('/api/feedback', { method: 'POST', body: payload, timeoutMs: 30000 }),
};
