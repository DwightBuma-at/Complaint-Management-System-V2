import { env } from '../config/env.js';

const FIFTEEN_MINUTES_MS = 15 * 60 * 1000;

function getBaseCookieOptions() {
  return {
    httpOnly: true,
    secure: env.isProduction,
    sameSite: 'lax',
    path: '/',
  };
}

export function setAuthCookie(res, token) {
  res.cookie(env.COOKIE_NAME, token, {
    ...getBaseCookieOptions(),
    maxAge: FIFTEEN_MINUTES_MS,
  });
}

export function clearAuthCookie(res) {
  res.clearCookie(env.COOKIE_NAME, getBaseCookieOptions());
}
