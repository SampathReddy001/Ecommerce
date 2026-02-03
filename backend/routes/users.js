const express = require('express');
const router = express.Router();
const { 
  getProfile, 
  updateProfile, 
  getAllUsers, 
  becomeSeller, 
  getSellerInfo,
  getAllSellers,
} = require('../controllers/userController');
const protect = require('../middleware/auth');
const admin = require('../middleware/admin');

/**
 * User Routes
 * ─────────────────────────────────────────────────────────
 * PUBLIC:
 *   GET  /api/users/sellers       — List all sellers
 *   GET  /api/users/seller/:id    — Get seller info (shop page)
 *
 * PROTECTED (logged in):
 *   GET  /api/users/profile       — Get current user's profile
 *   PUT  /api/users/profile       — Update current user's profile
 *   POST /api/users/become-seller — Register as a seller
 *
 * ADMIN:
 *   GET  /api/users               — Get all users
 */

// Public routes
router.get('/sellers', getAllSellers);
router.get('/seller/:id', getSellerInfo);

// Protected routes
router.get('/profile', protect, getProfile);
router.put('/profile', protect, updateProfile);
router.post('/become-seller', protect, becomeSeller);

// Admin routes
router.get('/', protect, admin, getAllUsers);

module.exports = router;
