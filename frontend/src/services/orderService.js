import api from './api';

/**
 * Order Service
 * ─────────────────────────────────────────────────────────
 * All order-related API calls for users, sellers, and admins.
 */

const orderService = {
  // Create a new order
  createOrder: async (orderData) => {
    const { data } = await api.post('/orders', orderData);
    return data;
  },

  // Get current user's orders
  getMyOrders: async () => {
    const { data } = await api.get('/orders/myorders');
    return data;
  },

  // Get a single order by ID
  getOrder: async (id) => {
    const { data } = await api.get(`/orders/${id}`);
    return data;
  },

  // Pay for an order (dummy payment)
  payOrder: async (id) => {
    const { data } = await api.put(`/orders/${id}/pay`);
    return data;
  },

  // Seller: Get orders containing my products
  getSellerOrders: async () => {
    const { data } = await api.get('/orders/seller/myorders');
    return data;
  },

  // Seller: Get dashboard stats
  getSellerStats: async () => {
    const { data } = await api.get('/orders/seller/stats');
    return data;
  },

  // Admin: Get all orders
  getAllOrders: async (params = {}) => {
    const { data } = await api.get('/orders', { params });
    return data;
  },

  // Admin: Update order status
  updateOrderStatus: async (id, status) => {
    const { data } = await api.put(`/orders/${id}/status`, { status });
    return data;
  },

  // Admin: Get dashboard stats
  getStats: async () => {
    const { data } = await api.get('/orders/stats/summary');
    return data;
  },
};

export default orderService;
