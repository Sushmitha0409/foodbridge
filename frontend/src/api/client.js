import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000/api';

const api = axios.create({ baseURL: API_URL });

// Before every request: attach the saved token
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('access');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// After every response: if the token expired, get a new one and retry once
let refreshing = null;

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const original = error.config;
    const refresh = localStorage.getItem('refresh');
    const isLogin = original?.url?.includes('/auth/login/');

    if (error.response?.status === 401 && refresh && !original._retry && !isLogin) {
      original._retry = true;
      try {
        refreshing = refreshing || axios.post(`${API_URL}/auth/token/refresh/`, { refresh });
        const { data } = await refreshing;
        refreshing = null;
        localStorage.setItem('access', data.access);
        original.headers.Authorization = `Bearer ${data.access}`;
        return api(original);
      } catch (refreshError) {
        refreshing = null;
        localStorage.clear();
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

// Turns an API error into a readable sentence
export function errorMessage(error) {
  const data = error.response?.data;
  if (!data) return 'Cannot reach the server. Is it running?';
  if (typeof data === 'string') return 'Something went wrong. Please try again.';
  if (data.detail) return data.detail;
  return Object.entries(data)
    .map(([field, messages]) => `${field}: ${[].concat(messages).join(' ')}`)
    .join(' | ');
}

export default api;