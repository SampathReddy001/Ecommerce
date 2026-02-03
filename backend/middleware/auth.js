const jwt = require('jsonwebtoken');
const User = require('../models/User');

/**
 * Authentication Middleware
 * ─────────────────────────────────────────────────────────
 * HOW JWT AUTH WORKS:
 *
 * 1. Client sends request with header: Authorization: Bearer <token>
 * 2. This middleware extracts the token
 * 3. jwt.verify() decodes and validates the token using our secret
 * 4. We find the user in DB and attach it to req.user
 * 5. Next middleware/controller can access req.user
 *
 * If token is missing/invalid/expired → 401 Unauthorized
 */
const protect = async (req, res, next) => {
  try {
    let token;

    // Check for token in Authorization header
    const authHeader = req.headers.authorization;
    if (authHeader && authHeader.startsWith('Bearer ')) {
      token = authHeader.split(' ')[1]; // Extract token after "Bearer "
    }

    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'Not authorized — no token provided',
      });
    }

    // Verify token — throws error if invalid or expired
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Find user by ID from token payload
    // We exclude password since we set select: false in schema
    const user = await User.findById(decoded.id);

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Not authorized — user no longer exists',
      });
    }

    // Attach user to request object for downstream use
    req.user = user;
    next();
  } catch (error) {
    // jwt.verify throws specific errors for expired/malformed tokens
    const message =
      error.name === 'TokenExpiredError'
        ? 'Token expired — please log in again'
        : 'Not authorized — invalid token';

    return res.status(401).json({ success: false, message });
  }
};

module.exports = protect;
