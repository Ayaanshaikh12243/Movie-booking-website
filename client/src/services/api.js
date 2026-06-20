import axios from 'axios';

const api = axios.create({
  baseURL: '/api',
  headers: { 'Content-Type': 'application/json' },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response.data,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export const authAPI = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
};

export const eventAPI = {
  getAll: (params) => api.get('/events', { params }),
  getById: (id) => api.get(`/events/${id}`),
  getSeats: (id) => api.get(`/events/${id}/seats`),
};

export const reservationAPI = {
  reserve: (data) => api.post('/reserve', data),
};

export const bookingAPI = {
  confirm: (data) => api.post('/bookings', data),
};

export const dashboardAPI = {
  get: () => api.get('/dashboard'),
};

export const bookingHistoryAPI = {
  getAll: () => api.get('/bookings/history'),
  getById: (id) => api.get(`/bookings/history/${id}`),
  getReceipt: (id) => api.get(`/bookings/history/${id}/receipt`, { responseType: 'blob' }),
};

export const analyticsAPI = {
  getAll: () => api.get('/analytics'),
  getById: (id) => api.get(`/analytics/${id}`),
};

export const waitlistAPI = {
  join: (data) => api.post('/waitlist', data),
};

export default api;
