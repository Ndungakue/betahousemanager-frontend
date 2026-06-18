import axios from 'axios';

export const BASE_URL = import.meta.env.VITE_API_URL || 'http://127.0.0.1:5001/api';

export const getFileUrl = (path) => {
  if (!path) return '';
  if (path.startsWith('http://') || path.startsWith('https://') || path.startsWith('data:')) {
    return path;
  }
  let normalizedPath = path;
  if (normalizedPath.includes('/uploads/undefined/')) {
    const parts = normalizedPath.split('/uploads/undefined/');
    const filename = parts[1];
    let folder = 'properties'; // default fallback
    if (filename.startsWith('kycDocuments')) {
      folder = 'kyc';
    } else if (filename.startsWith('propertyDocuments') || filename.startsWith('propertyDocs') || filename.startsWith('propertyDoc')) {
      folder = 'property-docs';
    } else if (filename.startsWith('avatar')) {
      folder = 'avatars';
    } else if (filename.startsWith('maintenance') || filename.startsWith('issue')) {
      folder = 'maintenance';
    }
    normalizedPath = `/uploads/${folder}/${filename}`;
  }
  const backendBase = BASE_URL.replace('/api', '');
  return `${backendBase}${normalizedPath}`;
};

const api = axios.create({
  baseURL: BASE_URL,
  headers: { 'Content-Type': 'application/json' },
});

// ── Request Interceptor: Attach JWT ───────────────────────────────────────────
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('bhm_token');
    if (token) config.headers.Authorization = `Bearer ${token}`;
    return config;
  },
  (error) => Promise.reject(error)
);

// ── Response Interceptor: Handle 401 ─────────────────────────────────────────
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const originalRequest = error.config;
    const isAuthRoute = originalRequest.url?.includes('/auth/login') || originalRequest.url?.includes('/auth/admin-portal/login');
    
    if (error.response?.status === 401 && !isAuthRoute) {
      localStorage.removeItem('bhm_token');
      localStorage.removeItem('bhm_user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export default api;

// ─── Auth ─────────────────────────────────────────────────────────────────────
export const authAPI = {
  register: (data)         => api.post('/auth/register', data),
  login: (data)            => api.post('/auth/login', data),
  getMe: ()                => api.get('/auth/me'),
  changePassword: (data)   => api.put('/auth/change-password', data),
  changeEmail: (data)      => api.put('/auth/change-email', data),
  forgotPassword: (data)   => api.post('/auth/forgot-password', data),
  verifyEmail: (token)     => api.get(`/auth/verify-email/${token}`),
  resetPassword: (t, data) => api.put(`/auth/reset-password/${t}`, data),
  updateProfile: (data)    => api.put('/auth/update-profile', data, {
    headers: { 'Content-Type': 'multipart/form-data' }
  }),
};

// ─── Properties ───────────────────────────────────────────────────────────────
export const propertiesAPI = {
  getAll: (params)    => api.get('/properties', { params }),
  getOne: (id)        => api.get(`/properties/${id}`),
  create: (data)      => api.post('/properties', data, {
    headers: { 'Content-Type': 'multipart/form-data' }
  }),
  update: (id, data)  => api.put(`/properties/${id}`, data, {
    headers: { 'Content-Type': 'multipart/form-data' }
  }),
  delete: (id)        => api.delete(`/properties/${id}`),
  contactOwner: (id, data) => api.post(`/properties/${id}/contact`, data),
};

// ─── Leases ───────────────────────────────────────────────────────────────────
export const leasesAPI = {
  getAll: (params)           => api.get('/leases', { params }),
  generate: (data)           => api.post('/leases/generate', data),
  updateStatus: (id, data)   => api.put(`/leases/${id}/status`, data),
};

// ─── Payments ─────────────────────────────────────────────────────────────────
export const paymentsAPI = {
  initiate: (data)        => api.post('/payments/initiate', data),
  getHistory: (params)    => api.get('/payments/history', { params }),
  getCalendar: (leaseId)  => api.get(`/payments/calendar/${leaseId}`),
};

// ─── Maintenance ──────────────────────────────────────────────────────────────
export const maintenanceAPI = {
  getAll: (params)          => api.get('/maintenance', { params }),
  getOne: (id)              => api.get(`/maintenance/${id}`),
  create: (data)            => api.post('/maintenance/request', data, {
    headers: { 'Content-Type': 'multipart/form-data' }
  }),
  updateStatus: (id, data)  => api.put(`/maintenance/${id}/status`, data),
  getMessages: (id)         => api.get(`/maintenance/${id}/messages`),
  sendMessage: (id, data)   => api.post(`/maintenance/${id}/messages`, data),
  rate: (id, data)          => api.put(`/maintenance/${id}/rate`, data),
};

// ─── Verification ─────────────────────────────────────────────────────────────
export const verificationAPI = {
  submit: (data)         => api.post('/verification/submit', data, {
    headers: { 'Content-Type': 'multipart/form-data' }
  }),
  getStatus: ()          => api.get('/verification/status'),
  getQueue: (params)     => api.get('/verification/queue', { params }),
  review: (id, data)     => api.put(`/verification/review/${id}`, data),
};

// ─── Admin Portal ─────────────────────────────────────────────────────────────────────────
export const adminPortalAPI = {
  login: (data) => api.post('/auth/admin-portal/login', data),
};

// ─── Admin ──────────────────────────────────────────────────────────────────────────────
export const adminAPI = {
  getStats: ()                       => api.get('/admin/stats'),
  getAuditLogs: (params)             => api.get('/admin/audit-logs', { params }),
  getUsers: (params)                 => api.get('/admin/users', { params }),
  updateUserStatus: (id, data)       => api.put(`/admin/users/${id}/restrict`, data),
  getRevenue: (params)               => api.get('/admin/analytics/revenue', { params }),
  // Sub-admin management (SuperAdmin only)
  getSubAdmins: ()                   => api.get('/admin/sub-admins'),
  createSubAdmin: (data)             => api.post('/admin/sub-admins', data),
  updateSubAdminPermissions: (id, data) => api.put(`/admin/sub-admins/${id}/permissions`, data),
  deactivateSubAdmin: (id)           => api.put(`/admin/sub-admins/${id}/deactivate`),
  reactivateSubAdmin: (id)           => api.put(`/admin/sub-admins/${id}/reactivate`),
};
