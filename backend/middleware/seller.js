/**
 * Seller Authorization Middleware
 * ─────────────────────────────────────────────────────────
 * IMPORTANT: This must be used AFTER the `protect` middleware,
 * because it depends on req.user being set.
 *
 * Allows both sellers AND admins to access seller routes.
 * Admins have full access to everything.
 *
 * Usage in routes:
 *   router.get('/seller-only', protect, seller, controller)
 */
const seller = (req, res, next) => {
  if (req.user && (req.user.role === 'seller' || req.user.role === 'admin')) {
    next(); // User is seller or admin, proceed
  } else {
    return res.status(403).json({
      success: false,
      message: 'Access denied — seller privileges required',
    });
  }
};

module.exports = seller;
