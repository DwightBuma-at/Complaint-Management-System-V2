import bcrypt from 'bcrypt';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { env } from '../config/env.js';
import { db } from '../config/firebase.js';

const BCRYPT_ROUNDS = 12;
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_FILE = path.resolve(__dirname, '../../data/accounts.json');
const COLLECTION = 'users';

const SUPERADMIN_SEED = {
  id: 'dev-superadmin-1',
  name: 'Super Admin',
  username: 'superadmin',
  role: 'superadmin',
  passwordHash: bcrypt.hashSync('admin123', BCRYPT_ROUNDS),
  metadata: {},
};

// Local JSON fallback store (used only when FIREBASE_* env vars are not set)
const localUsers = [SUPERADMIN_SEED];

function loadLocalUsers() {
  if (db) return;
  try {
    if (!fs.existsSync(DATA_FILE)) return;
    const raw = fs.readFileSync(DATA_FILE, 'utf8');
    const saved = JSON.parse(raw);
    if (Array.isArray(saved)) {
      for (const u of saved) {
        if (!localUsers.some((existing) => existing.username === u.username)) {
          localUsers.push(u);
        }
      }
    }
  } catch {
    // Ignore read errors
  }
}

function persistLocalUsers() {
  if (db) return;
  try {
    const dir = path.dirname(DATA_FILE);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    const toSave = localUsers.filter((u) => u.id !== SUPERADMIN_SEED.id);
    fs.writeFileSync(DATA_FILE, JSON.stringify(toSave, null, 2), 'utf8');
  } catch {
    // Ignore write errors
  }
}

loadLocalUsers();

export async function createUser({
  id,
  name,
  username,
  role,
  password,
  metadata = {},
}) {
  const normalized = username.trim().toLowerCase();

  if (db) {
    const snap = await db
      .collection(COLLECTION)
      .where('username', '==', normalized)
      .limit(1)
      .get();
    if (!snap.empty || normalized === SUPERADMIN_SEED.username) {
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
      createdAtMs: Date.now(),
    };
    await db.collection(COLLECTION).doc(id).set(user);
    return user;
  }

  const existing = localUsers.find((u) => u.username === normalized);
  if (existing) return null;

  const user = {
    id,
    name: name.trim(),
    username: normalized,
    role,
    passwordHash: bcrypt.hashSync(password, BCRYPT_ROUNDS),
    displayPassword: password,
    metadata,
  };
  localUsers.push(user);
  persistLocalUsers();
  return user;
}

export async function listRegisteredAccounts() {
  const source = db
    ? (
        await db
          .collection(COLLECTION)
          .orderBy('createdAtMs', 'desc')
          .get()
      ).docs.map((d) => d.data())
    : localUsers;

  const barangays = [];
  const residents = [];

  for (const u of source) {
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
        fullName: u.name,
        email: u.username,
        password: u.displayPassword,
      });
    }
  }

  return { barangays, residents };
}

export async function listResidentsForBarangay(barangayName = '') {
  const normalized = barangayName.trim().toLowerCase();
  const source = db
    ? (
        await db.collection(COLLECTION).where('role', '==', 'resident').get()
      ).docs.map((d) => d.data())
    : localUsers.filter((u) => u.role === 'resident');

  const residents = [];
  for (const u of source) {
    if (!u.metadata) continue;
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
  return residents;
}

export async function updateUserProfile(id, { name, metadata = {} }) {
  if (db) {
    const ref = db.collection(COLLECTION).doc(id);
    const doc = await ref.get();
    if (!doc.exists) {
      if (id === SUPERADMIN_SEED.id) {
        const seeded = {
          ...SUPERADMIN_SEED,
          name: typeof name === 'string' && name.trim() ? name.trim() : SUPERADMIN_SEED.name,
          metadata: { ...metadata },
        };
        await ref.set(seeded);
        return seeded;
      }
      return null;
    }
    const user = doc.data();
    const nextName =
      typeof name === 'string' && name.trim() ? name.trim() : user.name;
    const nextMeta = {
      ...(user.metadata ?? {}),
      ...metadata,
      ...(user.role === 'resident' ? { fullName: nextName } : {}),
    };
    await ref.update({ name: nextName, metadata: nextMeta });
    return { ...user, name: nextName, metadata: nextMeta };
  }

  const user = localUsers.find((u) => u.id === id);
  if (!user) return null;
  if (typeof name === 'string' && name.trim()) {
    user.name = name.trim();
  }
  user.metadata = {
    ...(user.metadata ?? {}),
    ...metadata,
    ...(user.role === 'resident' ? { fullName: user.name } : {}),
  };
  persistLocalUsers();
  return user;
}

export async function updateUserEmail(id, currentPassword, nextEmail) {
  const normalized = nextEmail.trim().toLowerCase();

  if (db) {
    const ref = db.collection(COLLECTION).doc(id);
    const doc = await ref.get();
    const user = doc.exists
      ? doc.data()
      : id === SUPERADMIN_SEED.id
        ? { ...SUPERADMIN_SEED }
        : null;
    if (!user) return { error: 'NOT_FOUND' };

    const valid = await bcrypt.compare(currentPassword, user.passwordHash);
    if (!valid) return { error: 'INVALID_PASSWORD' };

    const conflictSnap = await db
      .collection(COLLECTION)
      .where('username', '==', normalized)
      .limit(1)
      .get();
    if (!conflictSnap.empty && conflictSnap.docs[0].id !== id) {
      return { error: 'CONFLICT' };
    }

    const nextMeta = { ...(user.metadata ?? {}), email: normalized };
    await ref.set({ ...user, username: normalized, metadata: nextMeta });
    return { user: { ...user, username: normalized, metadata: nextMeta } };
  }

  const user = localUsers.find((u) => u.id === id);
  if (!user) return { error: 'NOT_FOUND' };
  const valid = await bcrypt.compare(currentPassword, user.passwordHash);
  if (!valid) return { error: 'INVALID_PASSWORD' };
  const conflict = localUsers.find(
    (u) => u.id !== id && u.username === normalized
  );
  if (conflict) return { error: 'CONFLICT' };
  user.username = normalized;
  if (user.metadata) {
    user.metadata.email = normalized;
  }
  persistLocalUsers();
  return { user };
}

export async function updateUserPassword(id, currentPassword, nextPassword) {
  if (db) {
    const ref = db.collection(COLLECTION).doc(id);
    const doc = await ref.get();
    const user = doc.exists
      ? doc.data()
      : id === SUPERADMIN_SEED.id
        ? { ...SUPERADMIN_SEED }
        : null;
    if (!user) return { error: 'NOT_FOUND' };

    const valid = await bcrypt.compare(currentPassword, user.passwordHash);
    if (!valid) return { error: 'INVALID_PASSWORD' };

    const passwordHash = bcrypt.hashSync(nextPassword, BCRYPT_ROUNDS);
    await ref.set({ ...user, passwordHash, displayPassword: nextPassword });
    return { user: { ...user, passwordHash, displayPassword: nextPassword } };
  }

  const user = localUsers.find((u) => u.id === id);
  if (!user) return { error: 'NOT_FOUND' };
  const valid = await bcrypt.compare(currentPassword, user.passwordHash);
  if (!valid) return { error: 'INVALID_PASSWORD' };
  user.passwordHash = bcrypt.hashSync(nextPassword, BCRYPT_ROUNDS);
  user.displayPassword = nextPassword;
  persistLocalUsers();
  return { user };
}

export async function findUserByUsername(username) {
  const normalized = username.trim().toLowerCase();

  if (db) {
    const snap = await db
      .collection(COLLECTION)
      .where('username', '==', normalized)
      .limit(1)
      .get();
    if (!snap.empty) {
      return snap.docs[0].data();
    }
    if (!env.isProduction && normalized === SUPERADMIN_SEED.username) {
      const superDoc = await db
        .collection(COLLECTION)
        .doc(SUPERADMIN_SEED.id)
        .get();
      return superDoc.exists ? superDoc.data() : SUPERADMIN_SEED;
    }
    return null;
  }

  return localUsers.find((user) => user.username === normalized) ?? null;
}

export async function findUserById(id) {
  if (db) {
    const doc = await db.collection(COLLECTION).doc(id).get();
    if (doc.exists) return doc.data();
    if (id === SUPERADMIN_SEED.id) return SUPERADMIN_SEED;
    return null;
  }

  return localUsers.find((user) => user.id === id) ?? null;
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
