const express = require('express');
const router = express.Router();
const {
  createOrder,
  getMyOrders,
  getOrder,
  payOrder,
  getAllOrders,
  updateOrderStatus,
  getOrderStats,
  getSellerOrders,
  getSellerStats,
} = require('../controllers/orderController');
const protect = require('../middleware/auth');
const admin = require('../middleware/admin');
const seller = require('../middleware/seller');
const { orderRules, validate } = require('../middleware/validate');

/**
 * Order Routes
 * ─────────────────────────────────────────────────────────
 * USER (auth required):
 *   POST /api/orders            — Create a new order
 *   GET  /api/orders/myorders   — Get logged-in user's orders
 *   GET  /api/orders/:id        — Get a specific order
 *   PUT  /api/orders/:id/pay    — Mark order as paid (dummy)
 *
 * SELLER (auth + seller role):
 *   GET  /api/orders/seller/myorders — Get orders containing seller's products
 *   GET  /api/orders/seller/stats    — Get seller dashboard statistics
 *
 * ADMIN (auth + admin):
 *   GET  /api/orders            — Get all orders
 *   GET  /api/orders/stats/summary — Dashboard statistics
 *   PUT  /api/orders/:id/status — Update order status
 *
 * NOTE: Static routes (/myorders, /stats/summary, /seller/*) must come
 * before parameterized routes (/:id) to avoid conflicts.
 */

// Admin routes (static paths first)
router.get('/stats/summary', protect, admin, getOrderStats);
router.get('/', protect, admin, getAllOrders);

// Seller routes
router.get('/seller/myorders', protect, seller, getSellerOrders);
router.get('/seller/stats', protect, seller, getSellerStats);

// User routes
router.post('/', protect, orderRules, validate, createOrder);
router.get('/myorders', protect, getMyOrders);
router.get('/:id', protect, getOrder);
router.put('/:id/pay', protect, payOrder);

// Admin: update order status
router.put('/:id/status', protect, admin, updateOrderStatus);

module.exports = router;
