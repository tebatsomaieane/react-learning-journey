// Validate one part of the request (body, params, or query) with a Zod schema.
// Parsed data is stored on req.validated so handlers never trust raw input.
import { ApiError } from "../utils/errors.js";

export function validate(schema, source = "body") {
  return function validateRequest(req, _res, next) {
    const result = schema.safeParse(req[source]);

    if (!result.success) {
      return next(new ApiError(400, "Validation failed", result.error.flatten()));
    }

    req.validated = req.validated || {};
    req.validated[source] = result.data;
    return next();
  };
}
