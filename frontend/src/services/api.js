const API_BASE = import.meta.env.VITE_API_URL || '/api';

export function getStoredToken() {
  return localStorage.getItem('bodyverse_token');
}

export function setStoredToken(token) {
  if (token) {
    localStorage.setItem('bodyverse_token', token);
  } else {
    localStorage.removeItem('bodyverse_token');
  }
}

async function request(endpoint, options = {}) {
  const token = getStoredToken();
  const headers = {
    'Content-Type': 'application/json',
    ...(options.headers || {}),
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE}${endpoint}`, {
    ...options,
    headers,
    credentials: 'include',
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data.message || `Request failed (${response.status})`);
  }
  return data;
}

export const api = {
  auth: {
    register: (payload) => request('/auth/register', { method: 'POST', body: JSON.stringify(payload) }),
    login: (payload) => request('/auth/login', { method: 'POST', body: JSON.stringify(payload) }),
    logout: () => request('/auth/logout', { method: 'POST' }),
    me: () => request('/auth/me'),
  },
  user: {
    getProfile: () => request('/users/profile'),
    updateProfile: (payload) => request('/users/profile', { method: 'PUT', body: JSON.stringify(payload) }),
  },
  lifestyle: {
    create: (payload) => request('/lifestyle', { method: 'POST', body: JSON.stringify(payload) }),
    list: (limit = 50) => request(`/lifestyle?limit=${limit}`),
    today: () => request('/lifestyle/today'),
    update: (id, payload) => request(`/lifestyle/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
    remove: (id) => request(`/lifestyle/${id}`, { method: 'DELETE' }),
  },
  bodySystems: {
    list: () => request('/body-systems'),
    get: (idOrSlug, includeAi = false) =>
      request(`/body-systems/${idOrSlug}${includeAi ? '?includeAi=true' : ''}`),
  },
  ai: {
    analyze: (payload) => request('/ai/analyze', { method: 'POST', body: JSON.stringify(payload) }),
    history: () => request('/ai/analyses'),
    chat: (message) => request('/ai/chat', { method: 'POST', body: JSON.stringify({ message }) }),
    chatHistory: () => request('/ai/chat'),
  },
  reports: {
    weekly: () => request('/reports/weekly'),
    monthly: () => request('/reports/monthly'),
  },
};
