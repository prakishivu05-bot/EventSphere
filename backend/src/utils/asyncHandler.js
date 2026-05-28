// EventSphere AI - Async Error Handler Wrapper
// Wraps Express middleware and route handlers to intercept errors and pass them to the global error middleware.

/**
 * @param {Function} fn - Async controller route handler function
 * @returns {Function} Express route handler
 */
export const asyncHandler = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};

export default asyncHandler;
