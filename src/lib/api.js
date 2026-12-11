import axios from 'axios';
import { refreshSession } from './http';

// API base URL - swap this when deploying to Render
const API_BASE = import.meta.env.VITE_API_URL;

// Create axios instance
const api = axios.create({
  baseURL: API_BASE,
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Auth lives in httpOnly cookies only. Every request carries the CSRF header.
api.defaults.headers.common['X-Requested-With'] = 'XMLHttpRequest';

// On 401: refresh the session once (rotating refresh token), then retry
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const config = error.config || {};
    const url = String(config.url || '');
    const isAuthCall = /^\/auth\/(user|admin)\/(refresh|login|send-otp|verify-otp|complete-profile|logout)/.test(url);
    if (error.response?.status === 401 && !config.__retried && !isAuthCall) {
      config.__retried = true;
      const scope = /^\/(secureadmin|courier\/admin)/.test(url) ? 'admin' : 'user';
      if (await refreshSession(scope)) return api(config);
      if (scope === 'user' && window.location.pathname.startsWith('/user')) {
        window.location.href = '/user/login';
      }
      if (scope === 'admin' && window.location.pathname.startsWith('/admin')) {
        window.location.href = '/admin/login';
      }
    }
    return Promise.reject(error);
  }
);

// AUTH ENDPOINTS
export const authAPI = {
  sendOTP: (email) => api.post('/auth/user/send-otp', { email }),
  verifyOTP: (email, otp) => api.post('/auth/user/verify-otp', { email, otp }),
  completeProfile: (name, phone) => api.post('/auth/user/complete-profile', { name, phone }),
};

// USER DASHBOARD ENDPOINTS
export const userDashboardAPI = {
  getDashboard: () => api.get('/secureuser/user/dashboard'),
  getSubmissions: (params) =>
    api.get('/secureuser/user/submissions', { params }),
  getSubmissionTimeline: (type, id) =>
    api.get(`/secureuser/user/submissions/${type}/${id}/timeline`),
};

// USER ADMIN ENDPOINTS
export const adminDashboardAPI = {
  getDashboard: () => api.get('/secureadmin/admin/dashboard'),
  getSubmissions: (params) =>
    api.get('/secureadmin/admin/submissions', { params }),
  getUsers: (params) => api.get('/secureadmin/admin/users', { params }),
  getCouriers: (params) => api.get('/secureadmin/admin/couriers', { params }),
  updateSubmissionStatus: (type, id, status, notes = '') =>
    api.patch(`/secureadmin/admin/submissions/${type}/${id}/status`, {
      status,
      note: notes,
    }),
};

// SERVICE ENDPOINTS (EVisa, HRD, Mea, PCC, StickerVisa, Translation)
export const serviceAPI = {
  // User side: create submission
  createSubmission: (serviceType, formData) =>
    api.post(`/secureuser/${serviceType}`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),

  // Admin side: get all submissions for a service
  getServiceSubmissions: (serviceType, params) =>
    api.get(`/secureadmin/${serviceType}`, { params }),

  // Admin side: get single submission
  getServiceSubmission: (serviceType, id) =>
    api.get(`/secureadmin/${serviceType}/${id}`),

  // Admin side: update status
  updateServiceStatus: (serviceType, id, status, notes) =>
    api.patch(`/secureadmin/${serviceType}/${id}/status`, {
      status,
      notes,
    }),

  // Admin side: delete submission
  deleteSubmission: (serviceType, id) =>
    api.delete(`/secureadmin/${serviceType}/${id}`),
};

// CONTACT FORM ENDPOINT
export const contactAPI = {
  sendMessage: (formData) => api.post('/contact', formData),
};

export const courierAPI = {
  track: (number) => api.get('/courier/track', { params: { number } }),
  adminList: (params) => api.get('/courier/admin', { params }),
  adminCreate: (body) => api.post('/courier/admin', body),
  adminUpdate: (id, body) => api.patch(`/courier/admin/${id}`, body),
  adminDelete: (id) => api.delete(`/courier/admin/${id}`),
};

// USER PROFILE
export const profileAPI = {
  get: () => api.get('/secureuser/user/profile'),
  update: (body) => api.patch('/secureuser/user/profile', body),
};

export default api;
