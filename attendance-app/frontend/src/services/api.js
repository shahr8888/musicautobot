import axios from 'axios';

const API_BASE_URL = 'http://localhost:8000';

const api = axios.create({
  baseURL: API_BASE_URL,
});

// Add auth token to requests
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Handle auth errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export const authAPI = {
  login: (email, password) => {
    const formData = new FormData();
    formData.append('username', email);
    formData.append('password', password);
    return api.post('/token', formData);
  },
  getCurrentUser: () => api.get('/employees/me'),
};

export const employeeAPI = {
  create: (employee) => api.post('/employees', employee),
  getAll: () => api.get('/employees'),
  getMe: () => api.get('/employees/me'),
};

export const attendanceAPI = {
  checkIn: () => api.post('/attendance/checkin'),
  checkOut: () => api.post('/attendance/checkout'),
  getMyRecords: () => api.get('/attendance/my-records'),
  getAllRecords: () => api.get('/attendance/all-records'),
  getTodayRecord: () => api.get('/attendance/today'),
};

export default api;