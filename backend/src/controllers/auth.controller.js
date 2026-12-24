import { createNotification } from '../repositories/notification.repository.js';
import * as userRepository from '../repositories/user.repository.js';
import * as authService from '../services/auth.service.js';
import { AppError } from '../utils/AppError.js';
import { clearAuthCookie, setAuthCookie } from '../utils/cookies.js';

export async function register(req, res, next) {
  try {
    if (req.user?.role !== 'superadmin') {
      throw new AppError(403, 'FORBIDDEN', 'Only Super Admin can register accounts.');
    }
    const { id, name, username, role, password, metadata } = req.body ?? {};
    if (!id || !name || !username || !role || !password) {
      throw new AppError(400, 'VALIDATION_ERROR', 'All fields are required.');
    }
    const created = await userRepository.createUser({
      id,
      name,
      username,
      role,
      password,
      metadata,
    });
    if (!created) {
      throw new AppError(409, 'CONFLICT', 'An account with this email/username already exists.');
    }

    if (role === 'resident') {
      const residentBarangay = metadata?.barangay ?? '';
      await createNotification({
        targetRole: 'barangay',
        targetBarangay: residentBarangay,
        type: 'resident',
        title: 'New resident registered',
        description: `${created.id} — ${created.name} was added to ${residentBarangay || 'your barangay'}.`,
        to: '/barangays/residents',
      });
    }

    res.status(201).json({ user: userRepository.toPublicUser(created) });
  } catch (error) {
    next(error);
  }
}

export async function listAccounts(req, res, next) {
  try {
    if (req.user?.role !== 'superadmin') {
      throw new AppError(403, 'FORBIDDEN', 'Only Super Admin can view accounts.');
    }
    const accounts = await userRepository.listRegisteredAccounts();
    res.status(200).json(accounts);
  } catch (error) {
    next(error);
  }
}

export async function listResidents(req, res, next) {
  try {
    const current = await userRepository.findUserById(req.user.id);
    const barangayName =
      current?.role === 'barangay'
        ? (current.metadata?.barangayName ?? current.name ?? '')
        : '';
    const residents = await userRepository.listResidentsForBarangay(
      barangayName
    );
    res.status(200).json({ residents });
  } catch (error) {
    next(error);
  }
}

export async function updateMe(req, res, next) {
  try {
    const { name, metadata } = req.body ?? {};
    const updated = await userRepository.updateUserProfile(req.user.id, {
      name,
      metadata,
    });
    if (!updated) {
      throw new AppError(404, 'NOT_FOUND', 'User not found.');
    }
    res.status(200).json({ user: userRepository.toPublicUser(updated) });
  } catch (error) {
    next(error);
  }
}

export async function updateEmail(req, res, next) {
  try {
    const { currentPassword, email } = req.body ?? {};
    if (!currentPassword || !email) {
      throw new AppError(400, 'VALIDATION_ERROR', 'Email and current password are required.');
    }
    const result = await userRepository.updateUserEmail(
      req.user.id,
      currentPassword,
      email
    );
    if (result.error === 'INVALID_PASSWORD') {
      throw new AppError(401, 'INVALID_PASSWORD', 'Current password is incorrect.');
    }
    if (result.error === 'CONFLICT') {
      throw new AppError(409, 'CONFLICT', 'That email address is already in use.');
    }
    if (result.error) {
      throw new AppError(404, 'NOT_FOUND', 'User not found.');
    }
    res.status(200).json({ user: userRepository.toPublicUser(result.user) });
  } catch (error) {
    next(error);
  }
}

export async function updatePassword(req, res, next) {
  try {
    const { currentPassword, newPassword } = req.body ?? {};
    if (!currentPassword || !newPassword || newPassword.length < 8) {
      throw new AppError(
        400,
        'VALIDATION_ERROR',
        'Current password and a new password (min 8 characters) are required.'
      );
    }
    const result = await userRepository.updateUserPassword(
      req.user.id,
      currentPassword,
      newPassword
    );
    if (result.error === 'INVALID_PASSWORD') {
      throw new AppError(401, 'INVALID_PASSWORD', 'Current password is incorrect.');
    }
    if (result.error) {
      throw new AppError(404, 'NOT_FOUND', 'User not found.');
    }
    res.status(200).json({ message: 'Password updated successfully.' });
  } catch (error) {
    next(error);
  }
}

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
