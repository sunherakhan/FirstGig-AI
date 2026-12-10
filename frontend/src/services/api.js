```javascript
const API_BASE =
  import.meta.env.VITE_API_URL ||
  'https://firstgig-ai.onrender.com/api';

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

async function request(path, { method = 'GET', body, token } = {}) {
  const headers = { 'Content-Type': 'application/json' };
  const authToken = token ?? getStoredToken();

  if (authToken) {
    headers.Authorization = `Bearer ${authToken}`;
  }

  const response = await fetch(`${API_BASE}${path}`, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  const text = await response.text();
  let data = null;

  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    data = { detail: text };
  }

  if (!response.ok) {
    let message = 'Request failed';

    if (data?.detail) {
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
```
