import * as authService from '../services/auth.service.js';
import { clearAuthCookie, setAuthCookie } from '../utils/cookies.js';

export async function login(req, res, next) {
  try {
    const { user, token } = await authService.login(req.body);
    setAuthCookie(res, token);
    res.status(200).json({ user });
  } catch (error) {
    next(error);
  }
}

export function logout(_req, res) {
  clearAuthCookie(res);
  res.status(200).json({ message: 'Logged out successfully' });
}

export async function me(req, res, next) {
  try {
    const user = await authService.getCurrentUser(req.user.id);
    res.status(200).json({ user });
  } catch (error) {
    next(error);
  }
}
