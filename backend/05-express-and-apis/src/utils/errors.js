// A single error type carrying the HTTP status we want to send. Services throw
// these; the error middleware turns them into a consistent JSON response.
export class ApiError extends Error {
  constructor(statusCode, message, details) {
    super(message);
    this.name = "ApiError";
    this.statusCode = statusCode;
    this.details = details;
  }
}

// Express 4 does not catch rejected promises from async handlers on its own.
// Wrapping a handler forwards any rejection to the error middleware.
export const asyncHandler = (handler) => (req, res, next) =>
  Promise.resolve(handler(req, res, next)).catch(next);
