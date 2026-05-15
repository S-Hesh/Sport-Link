// src/setupAxios.js
import axios from 'axios';
import { getToken, clearToken, isTokenExpired } from './utils/token';

// Resolve base URL for both CRA and Vite, with a safe fallback
const viteBase = (typeof import.meta !== 'undefined' &&
                  import.meta &&
                  import.meta.env &&
                  import.meta.env.VITE_API_BASE) || null;

const craBase = (typeof process !== 'undefined' &&
                 process.env &&
                 process.env.REACT_APP_API_BASE) || null;

axios.defaults.baseURL = viteBase || craBase || 'http://localhost:8080';

// Attach token to every request
axios.interceptors.request.use((config) => {
  const t = getToken();
  if (t) {
    if (isTokenExpired(t)) {
      clearToken();
      if (!window.location.pathname.startsWith('/register')) {
        window.location.href = '/';
      }
      return Promise.reject(new Error('Token expired'));
    }
    config.headers.Authorization = `Bearer ${t}`;
  }
  return config;
});

// Centralized 401/403 handling
axios.interceptors.response.use(
  (res) => res,
  (err) => {
    const status = err?.response?.status;
    if (status === 401 || status === 403) {
      clearToken();
      if (window.location.pathname !== '/') window.location.href = '/';
    }
    return Promise.reject(err);
  }
);
