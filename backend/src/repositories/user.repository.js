import bcrypt from 'bcrypt';
import { env } from '../config/env.js';

const BCRYPT_ROUNDS = 12;

/**
 * Temporary in-memory user store for development.
 * Replace the functions in this file with real database queries when ready.
 */
const users = [];

if (!env.isProduction && env.DEV_USER_USERNAME && env.DEV_USER_PASSWORD) {
  users.push({
    id: 'dev-barangay-1',
    name: env.DEV_USER_NAME,
    username: env.DEV_USER_USERNAME.toLowerCase(),
    role: env.DEV_USER_ROLE,
    passwordHash: bcrypt.hashSync(env.DEV_USER_PASSWORD, BCRYPT_ROUNDS),
  });

  // Temporary in-memory dev resident user (disabled in production)
  users.push({
    id: 'dev-resident-1',
    name: 'Maria Santos',
    username: 'resident',
    role: 'resident',
    passwordHash: bcrypt.hashSync('admin123', BCRYPT_ROUNDS),
  });
}

export async function findUserByUsername(username) {
  const normalized = username.trim().toLowerCase();
  return users.find((user) => user.username === normalized) ?? null;
}

export async function findUserById(id) {
  return users.find((user) => user.id === id) ?? null;
}

export function toPublicUser(user) {
  return {
    id: user.id,
    name: user.name,
    username: user.username,
    role: user.role,
  };
}
