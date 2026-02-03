import api from './api';

/**
 * Product Service
 * ─────────────────────────────────────────────────────────
 * All product-related API calls for users, sellers, and admins.
 * Query parameters are passed as an object and Axios serializes them.
 */

const productService = {
  // Get products with optional filters
  getProducts: async (params = {}) => {
    const { data } = await api.get('/products', { params });
    return data;
  },

  // Get a single product by ID
  getProduct: async (id) => {
    const { data } = await api.get(`/products/${id}`);
    return data;
  },

  // Get all categories
  getCategories: async () => {
    const { data } = await api.get('/products/categories/list');
    return data;
  },

  // Get products by seller (public shop page)
  getSellerProducts: async (sellerId, params = {}) => {
    const { data } = await api.get(`/products/shop/${sellerId}`, { params });
    return data;
  },

  // Seller: Get my products
  getMyProducts: async () => {
    const { data } = await api.get('/products/seller/myproducts');
    return data;
  },

  // Seller/Admin: Create product
  createProduct: async (productData) => {
    const { data } = await api.post('/products', productData);
    return data;
  },

  // Seller/Admin: Update product
  updateProduct: async (id, productData) => {
    const { data } = await api.put(`/products/${id}`, productData);
    return data;
  },

  // Seller/Admin: Delete product
  deleteProduct: async (id) => {
    const { data } = await api.delete(`/products/${id}`);
    return data;
  },
};

export default productService;
