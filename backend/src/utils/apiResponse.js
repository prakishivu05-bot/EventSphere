// EventSphere AI - Centralized API Response Utility
// Standardizes successful and error response bodies for the REST API client.

export class ApiResponse {
  /**
   * @param {number} statusCode - HTTP status code
   * @param {boolean} success - Operation outcome status
   * @param {string} message - Human-readable explanation of outcome
   * @param {any} [data=null] - Payload content returned to the client
   */
  constructor(statusCode, success, message, data = null) {
    this.statusCode = statusCode;
    this.success = success;
    this.message = message;
    if (data !== null) {
      this.data = data;
    }
  }

  /**
   * Standard Success Responder
   */
  static success(res, message = 'Success', data = null, statusCode = 200) {
    const response = new ApiResponse(statusCode, true, message, data);
    return res.status(statusCode).json(response);
  }

  /**
   * Standard Error Responder
   */
  static error(res, message = 'Error occurred', statusCode = 500, errors = null) {
    const body = {
      success: false,
      message,
    };
    if (errors !== null) {
      body.errors = errors;
    }
    return res.status(statusCode).json(body);
  }
}

export default ApiResponse;
