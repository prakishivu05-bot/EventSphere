// EventSphere AI - Dynamic Schema Validation Middleware
// Validates Express requests (body, params, query) against custom schemas before running controller logic.

/**
 * Validates request data based on rule definitions
 * @param {Object} rules - Schema of validation rules
 * @returns {Function} Express middleware
 */
export const validate = (rules) => {
  return (req, res, next) => {
    const errors = [];
    const requestSegments = {
      body: req.body || {},
      query: req.query || {},
      params: req.params || {},
    };

    for (const [segment, fieldRules] of Object.entries(rules)) {
      const data = requestSegments[segment];
      
      for (const [field, constraints] of Object.entries(fieldRules)) {
        const value = data[field];

        // Check if field is required but missing/empty
        if (constraints.required && (value === undefined || value === null || value === '')) {
          errors.push(`${field} is a required field in request ${segment}.`);
          continue;
        }

        // Run validation constraints if field has a value
        if (value !== undefined && value !== null && value !== '') {
          // Type matching checks
          if (constraints.type === 'email') {
            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            if (!emailRegex.test(value)) {
              errors.push(`${field} must be a valid email address.`);
            }
          }
          
          if (constraints.type === 'uuid') {
            const uuidRegex = /^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$/;
            if (!uuidRegex.test(value)) {
              errors.push(`${field} must be a valid UUID (v4).`);
            }
          }

          if (constraints.type === 'number') {
            if (isNaN(Number(value))) {
              errors.push(`${field} must be a valid number.`);
            }
          }

          if (constraints.type === 'integer') {
            if (!Number.isInteger(Number(value))) {
              errors.push(`${field} must be an integer.`);
            }
          }

          if (constraints.type === 'date') {
            const parsedDate = Date.parse(value);
            if (isNaN(parsedDate)) {
              errors.push(`${field} must be a valid ISO date string.`);
            }
          }

          if (constraints.type === 'enum' && Array.isArray(constraints.enum)) {
            if (!constraints.enum.includes(value)) {
              errors.push(`${field} must be one of the following values: ${constraints.enum.join(', ')}.`);
            }
          }

          // Length bounds checks
          if (constraints.min !== undefined) {
            if (typeof value === 'string' && value.length < constraints.min) {
              errors.push(`${field} must be at least ${constraints.min} characters long.`);
            } else if (typeof value === 'number' && value < constraints.min) {
              errors.push(`${field} value must be greater than or equal to ${constraints.min}.`);
            }
          }

          if (constraints.max !== undefined) {
            if (typeof value === 'string' && value.length > constraints.max) {
              errors.push(`${field} must be at most ${constraints.max} characters long.`);
            } else if (typeof value === 'number' && value > constraints.max) {
              errors.push(`${field} value must be less than or equal to ${constraints.max}.`);
            }
          }
        }
      }
    }

    if (errors.length > 0) {
      return res.status(400).json({
        success: false,
        message: 'Validation constraints failed.',
        errors,
      });
    }

    next();
  };
};

export default validate;
