const multer = require('multer');
const config = require('../config/env');

/**
 * Global Express error handler.
 * Maps Multer upload errors and operational AppErrors into consistent JSON responses.
 */
function errorHandler(err, _req, res, _next) {
  if (err instanceof multer.MulterError) {
    if (err.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({
        success: false,
        message: 'File size exceeds the 5 MB limit.',
      });
    }
    return res.status(400).json({
      success: false,
      message: err.message || 'File upload failed.',
    });
  }

  const statusCode = err.statusCode || 500;
  const message =
    statusCode >= 500 && config.nodeEnv === 'production'
      ? 'Internal server error.'
      : err.message || 'Internal server error.';

  if (statusCode >= 500) {
    console.error('[Error]', err);
  }

  return res.status(statusCode).json({
    success: false,
    message,
  });
}

module.exports = errorHandler;
