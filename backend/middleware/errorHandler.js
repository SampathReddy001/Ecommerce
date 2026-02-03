/**
 * Centralized Error Handler
 * ─────────────────────────────────────────────────────────
 * Express error-handling middleware has 4 parameters: (err, req, res, next)
 * It catches all errors thrown or passed via next(error) in routes/controllers.
 *
 * WHY CENTRALIZED?
 * - DRY: No need to write try/catch with res.status() in every controller
 * - Consistent: All errors have the same response format
 * - Handles Mongoose-specific errors (validation, duplicate key, cast errors)
 */
const errorHandler = (err, req, res, next) => {
  // Log error for debugging (in production, use a logging service)
  console.error('Error:', err.message);
  if (process.env.NODE_ENV === 'development') {
    console.error(err.stack);
  }

  let statusCode = err.statusCode || 500;
  let message = err.message || 'Internal Server Error';

  // ─── Mongoose Validation Error ───────────────────────
  // Happens when required fields are missing or validators fail
  if (err.name === 'ValidationError') {
    statusCode = 400;
    const messages = Object.values(err.errors).map((e) => e.message);
    message = messages.join(', ');
  }

  // ─── Mongoose Duplicate Key Error ────────────────────
  // Happens when a unique field (like email) already exists
  if (err.code === 11000) {
    statusCode = 400;
    const field = Object.keys(err.keyValue)[0];
    message = `${field} already exists`;
  }

  // ─── Mongoose Cast Error ─────────────────────────────
  // Happens when an invalid ObjectId is passed (e.g., /api/products/abc)
  if (err.name === 'CastError') {
    statusCode = 400;
    message = `Invalid ${err.path}: ${err.value}`;
  }

  res.status(statusCode).json({
    success: false,
    message,
    // Include stack trace in development for debugging
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack }),
  });
};

module.exports = errorHandler;
