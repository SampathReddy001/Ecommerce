const User = require('../models/User');

/**
 * Auth Controller
 * ─────────────────────────────────────────────────────────
 * Handles authentication: register, login, and get current user.
 *
 * JWT FLOW:
 * 1. User sends credentials (email + password)
 * 2. Server validates credentials
 * 3. Server creates a JWT with user id + role
 * 4. Client stores the JWT (localStorage)
 * 5. Client sends JWT in Authorization header on every request
 * 6. Server verifies JWT in auth middleware
 */

// ─── Register ──────────────────────────────────────────
// POST /api/auth/register
const register = async (req, res, next) => {
  try {
    const { name, email, password } = req.body;

    // Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: 'Email already registered',
      });
    }

    // Create user (password is hashed by pre-save hook in model)
    const user = await User.create({ name, email, password });

    // Generate JWT and send response
    const token = user.generateToken();

    res.status(201).json({
      success: true,
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        shopName: user.shopName,
        shopDescription: user.shopDescription,
        shopLogo: user.shopLogo,
      },
    });
  } catch (error) {
    next(error); // Pass to centralized error handler
  }
};

// ─── Login ─────────────────────────────────────────────
// POST /api/auth/login
const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    // Find user and INCLUDE password (normally excluded via select: false)
    const user = await User.findOne({ email }).select('+password');

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password',
      });
    }

    // Compare password using bcrypt (defined in User model)
    const isMatch = await user.comparePassword(password);

    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password',
      });
    }

    // Generate JWT
    const token = user.generateToken();

    res.json({
      success: true,
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        shopName: user.shopName,
        shopDescription: user.shopDescription,
        shopLogo: user.shopLogo,
      },
    });
  } catch (error) {
    next(error);
  }
};

// ─── Get Current User ──────────────────────────────────
// GET /api/auth/me (protected)
const getMe = async (req, res, next) => {
  try {
    // req.user is set by the auth middleware
    const user = await User.findById(req.user.id);

    res.json({
      success: true,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        shopName: user.shopName,
        shopDescription: user.shopDescription,
        shopLogo: user.shopLogo,
        createdAt: user.createdAt,
      },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { register, login, getMe };
