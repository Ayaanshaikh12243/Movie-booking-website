// This file sets up an Axios HTTP client for the backend API.
// It attaches the auth token to every request and handles 401 errors by redirecting to login.
// Each section below groups API calls for a specific feature (auth, events, bookings, etc.).

import axios from 'axios';

const api = axios.create({
  baseURL: '/api',
  headers: { 'Content-Type': 'application/json' },
});

// Attach the JWT token from localStorage to every outgoing request.
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// On response, unwrap the data; on 401 error, clear storage and redirect to login.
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

// Auth endpoints: register and login a user.
export const authAPI = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
};

// Events endpoints: list all events, get one by ID, and get its available seats.
export const eventAPI = {
  getAll: (params) => api.get('/events', { params }),
  getById: (id) => api.get(`/events/${id}`),
  getSeats: (id) => api.get(`/events/${id}/seats`),
};

// Reservation endpoint: temporarily reserve selected seats.
export const reservationAPI = {
  reserve: (data) => api.post('/reserve', data),
};

// Booking endpoint: confirm a booking after reservation.
export const bookingAPI = {
  confirm: (data) => api.post('/bookings', data),
};

// Dashboard endpoint: fetch the user's dashboard data.
export const dashboardAPI = {
  get: () => api.get('/dashboard'),
};

// Booking history endpoints: list past bookings, get one by ID, download its receipt.
export const bookingHistoryAPI = {
  getAll: () => api.get('/bookings/history'),
  getById: (id) => api.get(`/bookings/history/${id}`),
  getReceipt: (id) => api.get(`/bookings/history/${id}/receipt`, { responseType: 'blob' }),
};

// Analytics endpoints: list analytics data and get details by ID.
export const analyticsAPI = {
  getAll: () => api.get('/analytics'),
  getById: (id) => api.get(`/analytics/${id}`),
};

// Waitlist endpoint: join the waitlist for a sold-out event.
export const waitlistAPI = {
  join: (data) => api.post('/waitlist', data),
};

export default api;
