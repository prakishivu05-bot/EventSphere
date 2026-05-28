// Centralized Error Handling Middleware
export const errorHandler = (err, req, res, next) => {
  let error = { ...err };
  error.message = err.message;

  // Log to console for development troubleshooting
  console.error('Express Error Handler:', {
    name: err.name,
    message: err.message,
    stack: err.stack,
  });

  // Sequelize Validation / Unique Constraint Error Handling
  if (err.name === 'SequelizeValidationError' || err.name === 'SequelizeUniqueConstraintError') {
    const messages = err.errors.map((e) => e.message);
    return res.status(400).json({
      success: false,
      message: messages.join(' '),
      errors: messages,
    });
  }

  // Sequelize Database Connection Error Handling
  if (err.name === 'SequelizeConnectionError') {
    return res.status(503).json({
      success: false,
      message: 'Database service is temporarily unavailable.',
    });
  }

  // Default Fallback Error Response (500 Server Error)
  const statusCode = error.statusCode || 500;
  res.status(statusCode).json({
    success: false,
    message: error.message || 'Internal Server Error.',
    stack: process.env.NODE_ENV === 'development' ? err.stack : undefined,
  });
};
