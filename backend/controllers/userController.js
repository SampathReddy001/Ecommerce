const User = require('../models/User');

/**
 * User Controller
 * ─────────────────────────────────────────────────────────
 * Handles user profile operations, seller registration, and admin user management.
 */

// ─── Get User Profile ──────────────────────────────────
// GET /api/users/profile (protected)
const getProfile = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);
    res.json({
      success: true,
      data: {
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

// ─── Update User Profile ───────────────────────────────
// PUT /api/users/profile (protected)
const updateProfile = async (req, res, next) => {
  try {
    const { name, email, password, shopName, shopDescription, shopLogo } = req.body;

    const user = await User.findById(req.user._id).select('+password');

    if (name) user.name = name;
    if (email) user.email = email;
    if (password) user.password = password; // Will be hashed by pre-save hook

    // Update shop info if user is a seller
    if (user.role === 'seller' || user.role === 'admin') {
      if (shopName) user.shopName = shopName;
      if (shopDescription !== undefined) user.shopDescription = shopDescription;
      if (shopLogo !== undefined) user.shopLogo = shopLogo;
    }

    await user.save(); // Triggers pre-save hook for password hashing

    res.json({
      success: true,
      data: {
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

// ─── Become a Seller ───────────────────────────────────
// POST /api/users/become-seller (protected)
const becomeSeller = async (req, res, next) => {
  try {
    const { shopName, shopDescription, shopLogo } = req.body;

    if (!shopName || shopName.trim().length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Shop name is required',
      });
    }

    const user = await User.findById(req.user._id);

    if (user.role === 'seller') {
      return res.status(400).json({
        success: false,
        message: 'You are already a seller',
      });
    }

    if (user.role === 'admin') {
      return res.status(400).json({
        success: false,
        message: 'Admins already have seller privileges',
      });
    }

    // Upgrade user to seller
    user.role = 'seller';
    user.shopName = shopName.trim();
    user.shopDescription = shopDescription || '';
    user.shopLogo = shopLogo || '';

    await user.save();

    // Generate new token with updated role
    const token = user.generateToken();

    res.json({
      success: true,
      message: 'Congratulations! You are now a seller.',
      token, // New token with seller role
      data: {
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

// ─── Get Seller Info (Public) ──────────────────────────
// GET /api/users/seller/:id
const getSellerInfo = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);

    if (!user || (user.role !== 'seller' && user.role !== 'admin')) {
      return res.status(404).json({
        success: false,
        message: 'Seller not found',
      });
    }

    res.json({
      success: true,
      data: {
        id: user._id,
        name: user.name,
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

// ─── Get All Users (Admin) ─────────────────────────────
// GET /api/users (admin)
const getAllUsers = async (req, res, next) => {
  try {
    const users = await User.find().sort({ createdAt: -1 });

    res.json({
      success: true,
      data: users,
      total: users.length,
    });
  } catch (error) {
    next(error);
  }
};

// ─── Get All Sellers (Public) ──────────────────────────
// GET /api/users/sellers
const getAllSellers = async (req, res, next) => {
  try {
    const sellers = await User.find({ role: 'seller' })
      .select('name shopName shopDescription shopLogo createdAt')
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      data: sellers,
      total: sellers.length,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { 
  getProfile, 
  updateProfile, 
  getAllUsers, 
  becomeSeller, 
  getSellerInfo,
  getAllSellers,
};
