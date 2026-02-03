/**
 * Admin Authorization Middleware
 * ─────────────────────────────────────────────────────────
 * IMPORTANT: This must be used AFTER the `protect` middleware,
 * because it depends on req.user being set.
 *
 * Usage in routes:
 *   router.get('/admin-only', protect, admin, controller)
 *
 * This is a simple role-based access control (RBAC) pattern.
 * For more complex apps, you might have multiple roles
 * (admin, moderator, seller, user) and use a more flexible system.
 */
const admin = (req, res, next) => {
  if (req.user && req.user.role === 'admin') {
    next(); // User is admin, proceed
  } else {
    return res.status(403).json({
      success: false,
      message: 'Access denied — admin privileges required',
    });
  }
};

module.exports = admin;
