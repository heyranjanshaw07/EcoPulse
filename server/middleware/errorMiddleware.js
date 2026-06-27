/**
 * middleware/errorMiddleware.js
 * Centralized error handling middleware
 */

/**
 * notFound
 * 404 handler for unknown routes
 */
const notFound = (req, res, next) => {
  const error = new Error(`Route not found: ${req.method} ${req.originalUrl}`);
  error.statusCode = 404;
  next(error);
};

/**
 * errorHandler
 * Global error handler — formats all errors into a consistent JSON response.
 * Must be registered LAST in Express middleware chain.
 */
const errorHandler = (err, req, res, next) => {
  let statusCode = err.statusCode || err.status || 500;
  let message    = err.message   || 'Internal Server Error';
  let errors     = null;

  // ─── Mongoose Validation Error ────────────────────────────────────────
  if (err.name === 'ValidationError') {
    statusCode = 422;
    message    = 'Validation failed';
    errors     = Object.values(err.errors).map(e => ({
      field  : e.path,
      message: e.message,
    }));
  }

  // ─── Mongoose Duplicate Key Error ─────────────────────────────────────
  if (err.code === 11000) {
    statusCode = 409;
    const field = Object.keys(err.keyValue)[0];
    message    = `${field.charAt(0).toUpperCase() + field.slice(1)} already exists.`;
  }

  // ─── Mongoose CastError (invalid ObjectId) ────────────────────────────
  if (err.name === 'CastError' && err.kind === 'ObjectId') {
    statusCode = 400;
    message    = `Invalid ID format: ${err.value}`;
  }

  // ─── JWT Errors ───────────────────────────────────────────────────────
  if (err.name === 'JsonWebTokenError') {
    statusCode = 401;
    message    = 'Invalid authentication token.';
  }

  if (err.name === 'TokenExpiredError') {
    statusCode = 401;
    message    = 'Authentication token has expired.';
  }

  // ─── Multer File Size Error ───────────────────────────────────────────
  if (err.code === 'LIMIT_FILE_SIZE') {
    statusCode = 413;
    message    = 'File too large. Maximum allowed size is 5MB.';
  }

  if (err.code === 'LIMIT_FILE_COUNT') {
    statusCode = 400;
    message    = 'Too many files uploaded at once.';
  }

  // ─── Log in development ───────────────────────────────────────────────
  if (process.env.NODE_ENV === 'development') {
    console.error(`[Error] ${statusCode} – ${message}`);
    if (err.stack) console.error(err.stack);
  }

  // ─── Send Response ────────────────────────────────────────────────────
  res.status(statusCode).json({
    success   : false,
    message,
    ...(errors && { errors }),
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack }),
  });
};

/**
 * createError
 * Helper to create structured Error objects with status codes
 *
 * @param {string} message
 * @param {number} statusCode
 */
const createError = (message, statusCode = 500) => {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
};

module.exports = { notFound, errorHandler, createError };
