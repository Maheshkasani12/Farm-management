import axios from 'axios';

const API_BASE = process.env.REACT_APP_API_URL || '/api';

// Create axios instance
const api = axios.create({
  baseURL: API_BASE,
  headers: { 'Content-Type': 'application/json' }
});

// ─── Request Interceptor: attach token ────────────────────────────────────────
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token') || sessionStorage.getItem('token');
    if (token) config.headers.Authorization = `Bearer ${token}`;
    return config;
  },
  (error) => Promise.reject(error)
);

// ─── Response Interceptor: handle 401 ────────────────────────────────────────
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      sessionStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// ─── Auth ─────────────────────────────────────────────────────────────────────
export const authAPI = {
  register:      (data) => api.post('/auth/register', data),
  login:         (data) => api.post('/auth/login', data),
  forgotPassword:(data) => api.post('/auth/forgot-password', data),
  verifyOtp:     (data) => api.post('/auth/verify-otp', data),
  resetPassword: (data) => api.post('/auth/reset-password', data),
  getMe:         ()     => api.get('/auth/me'),
};

// ─── Animals ──────────────────────────────────────────────────────────────────
export const animalAPI = {
  getAll:  (params) => api.get('/animals', { params }),
  getOne:  (id)     => api.get(`/animals/${id}`),
  create:  (data)   => api.post('/animals', data),
  update:  (id, data) => api.put(`/animals/${id}`, data),
  delete:  (id)     => api.delete(`/animals/${id}`),
};

// ─── Records ──────────────────────────────────────────────────────────────────
export const recordAPI = {
  getAll:         (animalId, params) => api.get(`/records/animals/${animalId}/all`, { params }),
  getProduction:  (animalId, params) => api.get(`/records/animals/${animalId}/production`, { params }),
  addProduction:  (animalId, data)   => api.post(`/records/animals/${animalId}/production`, data),
  getDisease:     (animalId)         => api.get(`/records/animals/${animalId}/disease`),
  addDisease:     (animalId, data)   => api.post(`/records/animals/${animalId}/disease`, data),
  getMedicine:    (animalId)         => api.get(`/records/animals/${animalId}/medicine`),
  addMedicine:    (animalId, data)   => api.post(`/records/animals/${animalId}/medicine`, data),
  getFoodLog:     (animalId, params) => api.get(`/records/animals/${animalId}/food`, { params }),
  addFoodLog:     (animalId, data)   => api.post(`/records/animals/${animalId}/food`, data),
};

// ─── AI ───────────────────────────────────────────────────────────────────────
export const aiAPI = {
  predict:    (animalId) => api.get(`/ai/predict/${animalId}`),
  chat:       (message)  => api.post('/ai/chat', { message }),
  prevention: (type)     => api.get(`/ai/prevention/${type}`),
};

// ─── User ─────────────────────────────────────────────────────────────────────
export const userAPI = {
  getProfile:     ()     => api.get('/users/profile'),
  updateProfile:  (data) => api.put('/users/profile', data),
  changePassword: (data) => api.put('/users/change-password', data),
  getAllUsers:     ()     => api.get('/users'),
};

export default api;
