import api from './api';

/**
 * Auth Service
 * ─────────────────────────────────────────────────────────
 * Encapsulates all auth-related API calls.
 * Keeps API logic separate from components (separation of concerns).
 */

const authService = {
  // Register a new user
  register: async (userData) => {
    const { data } = await api.post('/auth/register', userData);
    return data;
  },

  // Login with email + password
  login: async (credentials) => {
    const { data } = await api.post('/auth/login', credentials);
    return data;
  },

  // Get current logged-in user's info
  getMe: async () => {
    const { data } = await api.get('/auth/me');
    return data;
  },
};

export default authService;
