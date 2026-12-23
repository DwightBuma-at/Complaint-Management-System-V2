import bcrypt from 'bcrypt';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { env } from '../config/env.js';

const BCRYPT_ROUNDS = 12;
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_FILE = path.resolve(__dirname, '../../data/accounts.json');

const users = [];

function loadPersistedUsers() {
  try {
    if (!fs.existsSync(DATA_FILE)) return;
    const raw = fs.readFileSync(DATA_FILE, 'utf8');
    const saved = JSON.parse(raw);
    if (Array.isArray(saved)) {
      for (const u of saved) {
        if (!users.some((existing) => existing.username === u.username)) {
          users.push(u);
        }
      }
    }
  } catch {
    // Ignore corrupted/missing file
  }
}

function persistUsers() {
  try {
    const dir = path.dirname(DATA_FILE);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    const toSave = users.filter((u) => u.id !== 'dev-superadmin-1');
    fs.writeFileSync(DATA_FILE, JSON.stringify(toSave, null, 2), 'utf8');
  } catch {
    // Ignore write errors
  }
}

if (!env.isProduction) {
  users.push({
    id: 'dev-superadmin-1',
    name: 'Super Admin',
    username: 'superadmin',
    role: 'superadmin',
    passwordHash: bcrypt.hashSync('admin123', BCRYPT_ROUNDS),
  });
}

loadPersistedUsers();

export async function createUser({
  id,
  name,
  username,
  role,
  password,
  metadata = {},
}) {
  const normalized = username.trim().toLowerCase();
  const existing = users.find((u) => u.username === normalized);
  if (existing) {
    return null;
  }
  const user = {
    id,
    name: name.trim(),
    username: normalized,
    role,
    passwordHash: bcrypt.hashSync(password, BCRYPT_ROUNDS),
    displayPassword: password,
    metadata,
  };
  users.push(user);
  persistUsers();
  return user;
}

export function listRegisteredAccounts() {
  const barangays = [];
  const residents = [];

  for (const u of users) {
    if (u.role === 'barangay' && u.metadata) {
      barangays.push({
        ...u.metadata,
        id: u.id,
        email: u.username,
        password: u.displayPassword,
      });
    } else if (u.role === 'resident' && u.metadata) {
      residents.push({
        ...u.metadata,
        id: u.id,
        email: u.username,
        password: u.displayPassword,
      });
    }
  }

  return { barangays, residents };
}

export function listResidentsForBarangay(barangayName = '') {
  const normalized = barangayName.trim().toLowerCase();
  const residents = [];
  for (const u of users) {
    if (u.role === 'resident' && u.metadata) {
      const resBarangay = (u.metadata.barangay ?? '').trim().toLowerCase();
      if (!normalized || resBarangay === normalized) {
        residents.push({
          ...u.metadata,
          id: u.id,
          fullName: u.name,
          email: u.username,
        });
      }
    }
  }
  return residents;
}

export async function updateUserProfile(id, { name, metadata = {} }) {
  const user = users.find((u) => u.id === id);
  if (!user) return null;
  if (typeof name === 'string' && name.trim()) {
    user.name = name.trim();
  }
  user.metadata = {
    ...(user.metadata ?? {}),
    ...metadata,
    ...(user.role === 'resident' ? { fullName: user.name } : {}),
  };
  persistUsers();
  return user;
}

export async function updateUserEmail(id, currentPassword, nextEmail) {
  const user = users.find((u) => u.id === id);
  if (!user) return { error: 'NOT_FOUND' };
  const valid = await bcrypt.compare(currentPassword, user.passwordHash);
  if (!valid) return { error: 'INVALID_PASSWORD' };
  const normalized = nextEmail.trim().toLowerCase();
  const conflict = users.find((u) => u.id !== id && u.username === normalized);
  if (conflict) return { error: 'CONFLICT' };
  user.username = normalized;
  if (user.metadata) {
    user.metadata.email = normalized;
  }
  persistUsers();
  return { user };
}

export async function updateUserPassword(id, currentPassword, nextPassword) {
  const user = users.find((u) => u.id === id);
  if (!user) return { error: 'NOT_FOUND' };
  const valid = await bcrypt.compare(currentPassword, user.passwordHash);
  if (!valid) return { error: 'INVALID_PASSWORD' };
  user.passwordHash = bcrypt.hashSync(nextPassword, BCRYPT_ROUNDS);
  user.displayPassword = nextPassword;
  persistUsers();
  return { user };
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
    metadata: user.metadata ?? {},
  };
}
