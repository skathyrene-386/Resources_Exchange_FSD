import axios from 'axios';

// Axios instance configured for Express Sessions
const api = axios.create({
  baseURL: '/api',
  withCredentials: true, // Crucial for sending/receiving express-session cookie
  headers: {
    'Content-Type': 'application/json',
  },
});

// Authentication endpoints
export const authAPI = {
  register: (userData) => api.post('/auth/register', userData),
  login: (credentials) => api.post('/auth/login', credentials),
  logout: () => api.post('/auth/logout'),
  getMe: () => api.get('/auth/me'),
};

// Resource endpoints
export const resourceAPI = {
  getAll: (params) => api.get('/resources', { params }),
  getById: (id) => api.get(`/resources/${id}`),
  create: (resourceData) => api.post('/resources', resourceData),
  update: (id, resourceData) => api.put(`/resources/${id}`, resourceData),
  delete: (id) => api.delete(`/resources/${id}`),
};

// Exchange Request endpoints
export const requestAPI = {
  create: (requestData) => api.post('/requests', requestData),
  getAll: (params) => api.get('/requests', { params }),
  accept: (id) => api.put(`/requests/${id}/accept`),
  reject: (id) => api.put(`/requests/${id}/reject`),
};

export default api;
