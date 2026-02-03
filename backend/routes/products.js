const express = require('express');
const router = express.Router();
const {
  getProducts,
  getProduct,
  createProduct,
  updateProduct,
  deleteProduct,
  getCategories,
  getMyProducts,
  getSellerProducts,
} = require('../controllers/productController');
const protect = require('../middleware/auth');
const admin = require('../middleware/admin');
const seller = require('../middleware/seller');
const { productRules, validate } = require('../middleware/validate');

/**
 * Product Routes
 * ─────────────────────────────────────────────────────────
 * PUBLIC (no auth required):
 *   GET /api/products                     — List products with search/filter
 *   GET /api/products/categories/list     — Get all unique categories
 *   GET /api/products/shop/:sellerId      — Get products by seller (shop page)
 *   GET /api/products/:id                 — Get single product
 *
 * SELLER (auth + seller role):
 *   GET    /api/products/seller/myproducts — Get my products
 *   POST   /api/products                   — Create new product
 *   PUT    /api/products/:id               — Update product (own only)
 *   DELETE /api/products/:id               — Delete product (own only)
 *
 * ADMIN (auth + admin):
 *   PUT    /api/products/:id               — Update any product
 *   DELETE /api/products/:id               — Delete any product
 *
 * NOTE: Route order matters! Static routes before parameterized routes.
 */

// Public routes
router.get('/', getProducts);
router.get('/categories/list', getCategories);
router.get('/shop/:sellerId', getSellerProducts); // Public shop page

// Seller routes (must be before /:id)
router.get('/seller/myproducts', protect, seller, getMyProducts);

// Single product (public)
router.get('/:id', getProduct);

// Create product (seller or admin)
router.post('/', protect, seller, productRules, validate, createProduct);

// Update/Delete product (seller owns it, or admin)
router.put('/:id', protect, seller, productRules, validate, updateProduct);
router.delete('/:id', protect, seller, deleteProduct);

module.exports = router;
