import bcrypt from 'bcryptjs';
import {
  findUserById,
  findUserByUsername,
  toPublicUser,
} from '../repositories/user.repository.js';
import { AppError } from '../utils/AppError.js';
import { signAccessToken } from '../utils/jwt.js';

// Used when a username is not found so response timing matches a password mismatch.
const DUMMY_PASSWORD_HASH = bcrypt.hashSync('invalid-placeholder-password', 12);

export async function login({ username, password }) {
  const user = await findUserByUsername(username);
  const hashToCompare = user ? user.passwordHash : DUMMY_PASSWORD_HASH;
  const isPasswordValid = await bcrypt.compare(password, hashToCompare);

  if (!user || !isPasswordValid) {
    throw new AppError(
      401,
      'INVALID_CREDENTIALS',
      'Invalid username or password'
    );
  }

  const token = signAccessToken({
    sub: user.id,
    username: user.username,
    role: user.role,
  });

  return {
    user: toPublicUser(user),
    token,
  };
}

export async function getCurrentUser(userId) {
  const user = await findUserById(userId);
  if (!user) {
    throw new AppError(401, 'UNAUTHORIZED', 'Authentication required');
  }

  return toPublicUser(user);
}
