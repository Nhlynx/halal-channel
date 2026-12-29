import axios from 'axios';

// Base URL mengarah ke backend API (default '/api' untuk deployment Vercel Services,
// atau variabel lingkungan VITE_API_URL jika ditentukan)
const API_BASE_URL = import.meta.env.VITE_API_URL || '/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request Interceptor: Otomatis menyertakan header Authorization: Bearer <token>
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

// Response Interceptor: diteruskan ke pemanggil.
// Penanganan 401 (logout otomatis + redirect /login + notifikasi) dilakukan terpusat
// di AuthContext agar tidak terjadi pembersihan ganda / race condition.
api.interceptors.response.use(
  (response) => response,
  (error) => Promise.reject(error)
);

export default api;

