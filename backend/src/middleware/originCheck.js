import { env } from '../config/env.js';
import { AppError } from '../utils/AppError.js';

const STATE_CHANGING_METHODS = new Set(['POST', 'PUT', 'PATCH', 'DELETE']);

export function originCheck(req, _res, next) {
  if (!STATE_CHANGING_METHODS.has(req.method)) {
    return next();
  }

  const origin = req.get('origin');
  if (!origin || origin !== env.CLIENT_URL) {
    return next(
      new AppError(403, 'FORBIDDEN_ORIGIN', 'Request origin is not allowed')
    );
  }

  return next();
}
