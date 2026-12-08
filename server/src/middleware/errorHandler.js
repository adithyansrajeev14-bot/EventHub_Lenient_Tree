import { ApiError } from '../utils/ApiError.js';
import { sendError } from '../utils/response.js';

export function notFoundHandler(req, res) {
  return sendError(
    res,
    404,
    'NOT_FOUND',
    `Route ${req.method} ${req.originalUrl} was not found.`
  );
}

export function errorHandler(err, _req, res, _next) {
  if (err instanceof ApiError) {
    return sendError(res, err.statusCode, err.code, err.message);
  }

  if (err?.type === 'entity.parse.failed' || (err instanceof SyntaxError && err.status === 400)) {
    return sendError(res, 400, 'INVALID_JSON', 'Request body contains invalid JSON.');
  }

  if (err?.message && err.message.startsWith('CORS:')) {
    return sendError(res, 403, 'CORS_FORBIDDEN', 'Origin is not allowed by CORS policy.');
  }

  console.error('[server error]', err?.message || 'Unknown error');

  return sendError(
    res,
    500,
    'INTERNAL_ERROR',
    'An unexpected server error occurred. Please try again.'
  );
}
