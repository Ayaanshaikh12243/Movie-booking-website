// Custom error class that includes an HTTP status code alongside the error message.
// Use this to throw errors that can be mapped directly to HTTP responses.
class AppError extends Error {
  // Creates an error with a message and an associated HTTP status code (e.g. 404, 500).
  constructor(message, statusCode) {
    super(message);
    this.statusCode = statusCode;
  }
}

module.exports = AppError;
