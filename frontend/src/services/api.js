<<<<<<< HEAD
const API_BASE =
  import.meta.env.VITE_API_URL ||
  'https://firstgig-ai.onrender.com/api';
=======
function resolveApiBase() {
  let raw = (import.meta.env.VITE_API_URL || '').trim().replace(/\/+$/, '');
  if (!raw) return '/api';
  if (!raw.startsWith('/') && !/^https?:\/\//i.test(raw)) {
    const scheme = /^(localhost|127\.0\.0\.1)(:|\/|$)/i.test(raw) ? 'http' : 'https';
    raw = `${scheme}://${raw}`;
  }
  if (/^https?:\/\//i.test(raw) && !raw.endsWith('/api')) {
    return `${raw}/api`;
  }
  return raw;
}

const API_BASE = resolveApiBase();
>>>>>>> d8beeb5 (Update FirstGig AI project)

const TOKEN_KEY = 'firstgig_token';

export function getStoredToken() {
  return localStorage.getItem(TOKEN_KEY);
}

export function setStoredToken(token) {
  if (token) {
    localStorage.setItem(TOKEN_KEY, token);
  } else {
    localStorage.removeItem(TOKEN_KEY);
  }
}

export function normalizeExternalUrl(url) {
  const trimmed = (url || '').trim();
  if (!trimmed) return '';
  if (/^javascript:/i.test(trimmed)) return '';
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return `https://${trimmed}`;
}

async function request(path, { method = 'GET', body, token } = {}) {
  const headers = { 'Content-Type': 'application/json' };
  const authToken = token ?? getStoredToken();

  if (authToken) {
    headers.Authorization = `Bearer ${authToken}`;
  }

  let response;
  try {
    response = await fetch(`${API_BASE}${path}`, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new Error(
      `Unable to connect to the FirstGig AI backend (${API_BASE}). Make sure the API server is running and CORS_ORIGINS / VITE_API_URL are configured.`
    );
  }

  const text = await response.text();
  const isHtml = /^\s*</.test(text);
  let data = null;
<<<<<<< HEAD

  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    data = { detail: text };
  }

  if (!response.ok) {
    let message = 'Request failed';

    if (data?.detail) {
=======
  if (!isHtml && text) {
    try {
      data = JSON.parse(text);
    } catch {
      data = { detail: text };
    }
  }

  if (!response.ok) {
    let message = `Request failed (HTTP ${response.status})`;
    if (isHtml) {
      message = `Backend endpoint not reachable (HTTP ${response.status} at ${API_BASE}${path}). Check VITE_API_URL and backend deployment.`;
    } else if (data?.detail) {
>>>>>>> d8beeb5 (Update FirstGig AI project)
      if (Array.isArray(data.detail)) {
        message = data.detail
          .map((d) => d.msg || JSON.stringify(d))
          .join(', ');
      } else {
        message = String(data.detail);
      }
    }

    const error = new Error(message);
    error.status = response.status;
    throw error;
  }

  return data;
}

export const api = {
  health: () => request('/health'),

  // Auth
  registerStudent: (payload) =>
    request('/auth/register/student', { method: 'POST', body: payload }),

  registerEmployer: (payload) =>
    request('/auth/register/employer', { method: 'POST', body: payload }),

  login: (payload) =>
    request('/auth/login', { method: 'POST', body: payload }),

  me: () => request('/auth/me'),

  // Students
  getStudentProfile: () => request('/students/profile'),

  updateStudentProfile: (payload) =>
    request('/students/profile', { method: 'PUT', body: payload }),

  getStudentDashboard: () => request('/students/dashboard'),

  getStudentPublicProfile: (studentId) =>
    request(`/students/${studentId}/public-profile`),

  // Employers
  getEmployerProfile: () => request('/employers/profile'),

  updateEmployerProfile: (payload) =>
    request('/employers/profile', { method: 'PUT', body: payload }),

  getEmployerDashboard: () => request('/employers/dashboard'),

  // Opportunities
  listOpportunities: (params = {}) => {
    const query = new URLSearchParams();

    Object.entries(params).forEach(([k, v]) => {
      if (v !== undefined && v !== null && v !== '' && v !== 'All') {
        query.set(k, String(v));
      }
    });

    const qs = query.toString();

    return request(`/opportunities${qs ? `?${qs}` : ''}`);
  },

  listMyOpportunities: () => request('/opportunities/employer/mine'),

  getOpportunity: (id) => request(`/opportunities/${id}`),

  createOpportunity: (payload) =>
    request('/opportunities', { method: 'POST', body: payload }),

  updateOpportunity: (id, payload) =>
    request(`/opportunities/${id}`, { method: 'PUT', body: payload }),

  deleteOpportunity: (id) =>
    request(`/opportunities/${id}`, { method: 'DELETE' }),

  // AI Recommendations
  getRecommendations: () => request('/recommendations'),

  previewRecommendations: (payload) =>
    request('/recommendations/preview', { method: 'POST', body: payload }),

  // Applications
  applyToOpportunity: (payload) =>
    request('/applications', { method: 'POST', body: payload }),

  listMyApplications: () => request('/applications/mine'),

  listEmployerApplications: (opportunityId) =>
    request(
      `/applications/employer${
        opportunityId ? `?opportunity_id=${opportunityId}` : ''
      }`
    ),

  updateApplicationStatus: (applicationId, status) =>
    request(`/applications/${applicationId}/status`, {
      method: 'PATCH',
      body: { status },
    }),

  // Portfolio
  listPortfolio: () => request('/portfolio'),

  createPortfolioItem: (payload) =>
    request('/portfolio', { method: 'POST', body: payload }),

  updatePortfolioItem: (id, payload) =>
    request(`/portfolio/${id}`, { method: 'PUT', body: payload }),

  deletePortfolioItem: (id) =>
    request(`/portfolio/${id}`, { method: 'DELETE' }),

  // Trust & Safety Reports
  submitReport: (payload) =>
    request('/reports', { method: 'POST', body: payload }),
};
