import api from './api';

/**
 * User Service
 * ─────────────────────────────────────────────────────────
 * Profile management, seller registration, and admin operations.
 */

const userService = {
  // Get current user's profile
  getProfile: async () => {
    const { data } = await api.get('/users/profile');
    return data;
  },

  // Update current user's profile
  updateProfile: async (profileData) => {
    const { data } = await api.put('/users/profile', profileData);
    return data;
  },

  // Become a seller
  becomeSeller: async (shopData) => {
    const { data } = await api.post('/users/become-seller', shopData);
    return data;
  },

  // Get seller info (public)
  getSellerInfo: async (sellerId) => {
    const { data } = await api.get(`/users/seller/${sellerId}`);
    return data;
  },

  // Get all sellers (public)
  getAllSellers: async () => {
    const { data } = await api.get('/users/sellers');
    return data;
  },

  // Admin: Get all users
  getAllUsers: async () => {
    const { data } = await api.get('/users');
    return data;
  },
};

export default userService;
