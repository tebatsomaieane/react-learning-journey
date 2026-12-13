// A 404 for any route that matched nothing.
import { ApiError } from "../utils/errors.js";

export function notFound(req, _res, next) {
  next(new ApiError(404, `Route not found: ${req.method} ${req.originalUrl}`));
}

// One place that turns errors into a predictable JSON shape. Internal error
// details are logged but never leaked to the client. `err.status` also catches
// body-parser errors such as malformed JSON (a 400, not a 500).
export function errorHandler(err, _req, res, _next) {
  const statusCode = err.statusCode || err.status || 500;

  if (statusCode >= 500) {
    console.error(err);
  }

  res.status(statusCode).json({
    error: {
      message: statusCode >= 500 ? "Internal server error" : err.message,
      ...(err.details ? { details: err.details } : {}),
    },
  });
}
