import axios from 'axios';

/**
 * Axios API Instance
 * ─────────────────────────────────────────────────────────
 * Centralized HTTP client configuration.
 *
 * KEY CONCEPTS:
 * - Base URL: All requests go to /api/* (proxied in dev via package.json)
 * - Request Interceptor: Automatically attaches JWT token to every request
 * - Response Interceptor: Handles 401 errors globally (auto-logout on expired token)
 *
 * WHY INTERCEPTORS?
 * Instead of manually adding the Authorization header in every service call,
 * the interceptor does it automatically. DRY principle in action.
 */

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000';

const api = axios.create({
  baseURL: `${API_BASE_URL}/api`,
  headers: {
    'Content-Type': 'application/json',
  },
});

// ─── Request Interceptor ───────────────────────────────
// Runs before every request — attaches JWT if available
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// ─── Response Interceptor ──────────────────────────────
// Runs after every response — handles auth errors globally
api.interceptors.response.use(
  (response) => response, // Pass through successful responses
  (error) => {
    // If server returns 401 (unauthorized), token is invalid/expired
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      // Redirect to login (only if not already on login page)
      if (window.location.pathname !== '/login') {
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

export default api;
