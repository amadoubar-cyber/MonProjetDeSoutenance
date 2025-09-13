import axios from 'axios';

// Configuration de base d'axios
const API_BASE_URL = process.env.NODE_ENV === 'production' 
  ? 'https://gestion-dechets-api.onrender.com/api'
  : (process.env.REACT_APP_API_URL || 'http://localhost:5000/api');

// URL de base pour les images
export const IMAGES_BASE_URL = process.env.NODE_ENV === 'production' 
  ? 'https://gestion-dechets-api.onrender.com'
  : 'http://localhost:5000';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Intercepteur pour ajouter le token d'authentification
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Intercepteur pour gérer les réponses
api.interceptors.response.use(
  (response) => {
    return response;
  },
  (error) => {
    if (error.response?.status === 401) {
      // Token expiré ou invalide
      localStorage.removeItem('token');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// API d'authentification
export const authAPI = {
  login: (credentials) => api.post('/auth/login', credentials),
  register: (userData) => api.post('/auth/register', userData),
  getMe: () => api.get('/auth/me'),
  updateProfile: (profileData) => api.put('/auth/profile', profileData),
  changePassword: (passwordData) => api.post('/auth/change-password', passwordData),
  forgotPassword: (email) => api.post('/auth/forgot-password', { email }),
  resetPassword: (token, password) => api.post('/auth/reset-password', { token, password }),
};

// API des signalements
export const reportsAPI = {
  getAll: (params) => api.get('/reports', { params }),
  getById: (id) => api.get(`/reports/${id}`),
  create: (reportData) => api.post('/reports', reportData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  }),
  update: (id, reportData) => api.put(`/reports/${id}`, reportData),
  delete: (id) => api.delete(`/reports/${id}`),
  getMyReports: (params) => api.get('/reports/user/my-reports', { params }),
};

// Fonctions simplifiées pour les signalements
export const getReports = () => api.get('/reports');
export const getReport = (id) => api.get(`/reports/${id}`);
export const reportWaste = (data) => api.post('/reports', data, {
  headers: {
    'Content-Type': 'multipart/form-data',
  },
});
export const updateReport = (id, data) => api.put(`/reports/${id}`, data);
export const deleteReport = (id) => api.delete(`/reports/${id}`);

// API des commentaires
export const commentsAPI = {
  get: (reportId) => api.get(`/reports/${reportId}/comments`),
  add: (reportId, content) => api.post(`/reports/${reportId}/comments`, { content }),
};

// API des réactions
export const reactionsAPI = {
  get: (reportId) => api.get(`/reports/${reportId}/reactions`),
  add: (reportId, type) => api.post(`/reports/${reportId}/reactions`, { type }),
  remove: (reportId) => api.delete(`/reports/${reportId}/reactions`),
};

// API des doublons
export const duplicatesAPI = {
  markAsDuplicate: (reportId, originalReportId) => 
    api.post(`/reports/${reportId}/mark-duplicate`, { originalReportId }),
};

// API des zones de collecte
export const zonesAPI = {
  getAll: (params) => api.get('/collection-zones', { params }),
  getById: (id) => api.get(`/collection-zones/${id}`),
  create: (zoneData) => api.post('/collection-zones', zoneData),
  update: (id, zoneData) => api.put(`/collection-zones/${id}`, zoneData),
  delete: (id) => api.delete(`/collection-zones/${id}`),
  getNearby: (lat, lng, radius) => api.get(`/collection-zones/nearby/${lat}/${lng}`, { 
    params: { radius } 
  }),
  assignCollector: (id, collectorId) => api.post(`/collection-zones/${id}/assign-collector`, { 
    collectorId 
  }),
  unassignCollector: (id, collectorId) => api.delete(`/collection-zones/${id}/unassign-collector/${collectorId}`),
};

// API du planning de collecte
export const scheduleAPI = {
  getAll: (params) => api.get('/collection-schedule', { params }),
  getToday: () => api.get('/collection-schedule/today'),
  getByZone: (zoneId, startDate, endDate) => api.get(`/collection-schedule/zone/${zoneId}`, {
    params: { startDate, endDate }
  }),
  create: (scheduleData) => api.post('/collection-schedule', scheduleData),
  update: (id, scheduleData) => api.put(`/collection-schedule/${id}`, scheduleData),
  delete: (id) => api.delete(`/collection-schedule/${id}`),
  start: (id) => api.post(`/collection-schedule/${id}/start`),
  complete: (id, data) => api.post(`/collection-schedule/${id}/complete`, data),
  getStatistics: (startDate, endDate) => api.get('/collection-schedule/statistics', {
    params: { startDate, endDate }
  }),
};

// API des articles
export const articlesAPI = {
  getAll: (params) => api.get('/articles', { params }),
  getFeatured: () => api.get('/articles/featured'),
  getPopular: (limit) => api.get('/articles/popular', { params: { limit } }),
  getRecent: (limit) => api.get('/articles/recent', { params: { limit } }),
  getCategories: () => api.get('/articles/categories'),
  getBySlug: (slug) => api.get(`/articles/${slug}`),
  create: (articleData) => api.post('/articles', articleData),
  update: (id, articleData) => api.put(`/articles/${id}`, articleData),
  delete: (id) => api.delete(`/articles/${id}`),
  addComment: (id, content) => api.post(`/articles/${id}/comments`, { content }),
  like: (id) => api.post(`/articles/${id}/like`),
};

// API d'administration
export const adminAPI = {
  getDashboard: () => api.get('/admin/dashboard'),
  getUsers: (params) => api.get('/admin/users', { params }),
  updateUserRole: (id, role) => api.put(`/admin/users/${id}/role`, { role }),
  updateUserStatus: (id, isActive) => api.put(`/admin/users/${id}/status`, { isActive }),
  getReports: (params) => api.get('/admin/reports', { params }),
  updateReportStatus: (id, data) => api.put(`/admin/reports/${id}/status`, data),
  getReportStatistics: (startDate, endDate) => api.get('/admin/statistics/reports', {
    params: { startDate, endDate }
  }),
  getCollectionStatistics: (startDate, endDate) => api.get('/admin/statistics/collections', {
    params: { startDate, endDate }
  }),
};

// Fonction utilitaire pour uploader des fichiers
export const uploadFile = async (file, endpoint) => {
  const formData = new FormData();
  formData.append('file', file);
  
  return api.post(endpoint, formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });
};

// Fonction utilitaire pour uploader des images de signalement
export const uploadReportImages = async (files) => {
  const formData = new FormData();
  files.forEach((file, index) => {
    formData.append('images', file);
  });
  
  return api.post('/reports/upload-images', formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });
};

// Fonction utilitaire pour uploader des images d'article
export const uploadArticleImages = async (files) => {
  const formData = new FormData();
  files.forEach((file, index) => {
    formData.append('images', file);
  });
  
  return api.post('/articles/upload-images', formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });
};

// Fonction utilitaire pour construire l'URL d'une image
export const getImageUrl = (filename) => {
  if (!filename) return null;
  return `${IMAGES_BASE_URL}/uploads/reports/${filename}`;
};

export default api;
