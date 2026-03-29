import axios from 'axios';

const API = axios.create({ baseURL: '/api' });

// Attach token
API.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Handle 401
API.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(err);
  }
);

// Auth
export const authAPI = {
  register: (data) => API.post('/auth/register', data),
  login: (data) => API.post('/auth/login', data),
  getMe: () => API.get('/auth/me'),
  updateProfile: (data) => API.put('/auth/profile', data),
  getAllUsers: () => API.get('/auth/users'),
};

// Events
export const eventAPI = {
  getAll: (params) => API.get('/events', { params }),
  getOne: (id) => API.get(`/events/${id}`),
  create: (data) => API.post('/events', data),
  update: (id, data) => API.put(`/events/${id}`, data),
  delete: (id) => API.delete(`/events/${id}`),
  getParticipants: (id) => API.get(`/events/${id}/participants`),
};

// Registrations
export const registrationAPI = {
  register: (eventId, data) => API.post(`/registrations/${eventId}`, data),
  cancel: (eventId) => API.delete(`/registrations/${eventId}`),
  getMy: () => API.get('/registrations/my'),
  check: (eventId) => API.get(`/registrations/check/${eventId}`),
  markAttended: (regId) => API.put(`/registrations/${regId}/attend`),
};

// Feedback
export const feedbackAPI = {
  submit: (eventId, data) => API.post(`/feedback/${eventId}`, data),
  getForEvent: (eventId) => API.get(`/feedback/${eventId}`),
  getMy: () => API.get('/feedback/my'),
};

// Notifications
export const notificationAPI = {
  getAll: () => API.get('/notifications'),
  send: (data) => API.post('/notifications', data),
  markRead: (id) => API.put(`/notifications/${id}/read`),
  markAllRead: () => API.put('/notifications/read-all'),
};

// Dashboard
export const dashboardAPI = {
  admin: () => API.get('/dashboard/admin'),
  student: () => API.get('/dashboard/student'),
};

export default API;
