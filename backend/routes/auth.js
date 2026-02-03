const express = require('express');
const router = express.Router();
const { register, login, getMe } = require('../controllers/authController');
const protect = require('../middleware/auth');
const { registerRules, loginRules, validate } = require('../middleware/validate');

/**
 * Auth Routes
 * ─────────────────────────────────────────────────────────
 * POST /api/auth/register  — Create a new user account
 * POST /api/auth/login     — Authenticate and get JWT
 * GET  /api/auth/me        — Get current logged-in user (protected)
 *
 * Middleware chain: validationRules → validate → controller
 */

router.post('/register', registerRules, validate, register);
router.post('/login', loginRules, validate, login);
router.get('/me', protect, getMe);

module.exports = router;
