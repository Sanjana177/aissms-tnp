import axios from 'axios';

const TOKEN_KEY = 'aissms_tnp_token';

export const tokenStore = {
  get: () => localStorage.getItem(TOKEN_KEY),
  set: (token) => localStorage.setItem(TOKEN_KEY, token),
  clear: () => localStorage.removeItem(TOKEN_KEY),
};

const http = axios.create({ baseURL: import.meta.env.VITE_API_URL || '/api', timeout: 20000 });

http.interceptors.request.use((config) => {
  const token = tokenStore.get();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Every failed request ends up as { message, errors, status } for the pages to show
http.interceptors.response.use(
  (response) => response.data,
  (error) => {
    const status = error.response?.status;
    if (status === 401 && tokenStore.get()) {
      tokenStore.clear();
      window.dispatchEvent(new Event('session-expired'));
    }
    const data = error.response?.data;
    return Promise.reject({
      status,
      message: data?.message || 'Could not reach the server. Check your connection and try again.',
      errors: data?.errors || {},
    });
  }
);

export const authApi = {
  login: (data) => http.post('/auth/login', data),
  register: (data) => http.post('/auth/register', data),
  me: () => http.get('/auth/me'),
};

export const publicApi = {
  home: () => http.get('/public/home'),
  stats: (params) => http.get('/public/stats', { params }),
  companies: () => http.get('/public/companies'),
};

export const studentApi = {
  list: (params) => http.get('/students', { params }),
  get: (id) => http.get(`/students/${id}`),
  create: (data) => http.post('/students', data),
  update: (id, data) => http.put(`/students/${id}`, data),
  remove: (id) => http.delete(`/students/${id}`),
  updateMe: (data) => http.put('/students/me', data),
};

export const tpoApi = {
  list: () => http.get('/tpos'),
  create: (data) => http.post('/tpos', data),
  update: (id, data) => http.put(`/tpos/${id}`, data),
  remove: (id) => http.delete(`/tpos/${id}`),
};

export const companyApi = {
  list: (params) => http.get('/companies', { params }),
  create: (data) => http.post('/companies', data),
  update: (id, data) => http.put(`/companies/${id}`, data),
  remove: (id) => http.delete(`/companies/${id}`),
};

export const driveApi = {
  list: () => http.get('/drives'),
  get: (id) => http.get(`/drives/${id}`),
  create: (data) => http.post('/drives', data),
  update: (id, data) => http.put(`/drives/${id}`, data),
  setStatus: (id, status) => http.patch(`/drives/${id}/status`, { status }),
  remove: (id) => http.delete(`/drives/${id}`),
};

export const applicationApi = {
  apply: (driveId) => http.post('/applications', { driveId }),
  mine: () => http.get('/applications/mine'),
  list: (params) => http.get('/applications', { params }),
  setStatus: (id, status) => http.patch(`/applications/${id}/status`, { status }),
};

export const announcementApi = {
  list: () => http.get('/announcements'),
  create: (data) => http.post('/announcements', data),
  update: (id, data) => http.put(`/announcements/${id}`, data),
  remove: (id) => http.delete(`/announcements/${id}`),
};

export const sampleDataApi = {
  status: () => http.get('/sample-data'),
  load: () => http.post('/sample-data', null, { timeout: 90000 }),
  remove: () => http.delete('/sample-data', { timeout: 90000 }),
};

export const statsApi = {
  overview: () => http.get('/stats/overview'),
  placements: (params) => http.get('/stats/placements', { params }),
  student: () => http.get('/stats/student'),
};
