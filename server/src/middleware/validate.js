import { ApiError } from '../utils/ApiError.js';

function formatZodIssues(issues) {
  return issues
    .map((issue) => {
      const path = issue.path.length > 0 ? issue.path.join('.') : 'input';
      return `${path}: ${issue.message}`;
    })
    .join('; ');
}

export function validate({ body, query, params } = {}) {
  return (req, _res, next) => {
    const validated = {};

    if (params) {
      const parsed = params.safeParse(req.params);
      if (!parsed.success) {
        return next(
          new ApiError(400, 'VALIDATION_ERROR', formatZodIssues(parsed.error.issues))
        );
      }
      validated.params = parsed.data;
    }

    if (query) {
      const parsed = query.safeParse(req.query);
      if (!parsed.success) {
        return next(
          new ApiError(400, 'VALIDATION_ERROR', formatZodIssues(parsed.error.issues))
        );
      }
      validated.query = parsed.data;
    }

    if (body) {
      const parsed = body.safeParse(req.body);
      if (!parsed.success) {
        return next(
          new ApiError(400, 'VALIDATION_ERROR', formatZodIssues(parsed.error.issues))
        );
      }
      validated.body = parsed.data;
      req.body = parsed.data;
    }

    req.validated = validated;
    return next();
  };
}
