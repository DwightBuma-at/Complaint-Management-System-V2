import bcrypt from 'bcryptjs';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { db } from '../config/firebase.js';

const BCRYPT_ROUNDS = 10;
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_FILE = path.resolve(__dirname, '../../data/accounts.json');
const COLLECTION = 'users';

const DEFAULT_PASS_HASH = bcrypt.hashSync('admin123', BCRYPT_ROUNDS);

const SUPERADMIN_SEED = {
  id: 'dev-superadmin-1',
  name: 'Super Admin',
  username: 'superadmin',
  role: 'superadmin',
  canLogin: true,
  passwordHash: DEFAULT_PASS_HASH,
  metadata: {},
};

const SEEDED_BARANGAYS = [
  {
    id: 'BRGY-1',
    name: 'Barangay 1-A',
    username: 'barangay-admin',
    role: 'barangay',
    canLogin: true,
    passwordHash: DEFAULT_PASS_HASH,
    displayPassword: 'admin123',
    metadata: {
      id: 'BRGY-1',
      barangayValue: 'barangay-1-a',
      barangayName: 'Barangay 1-A',
      district: 'Poblacion',
      legislativeDistrict: 1,
      email: 'barangay-admin',
      contactNumber: '09171000001',
      officeAddress: 'Barangay 1-A Hall, Poblacion, Davao City',
      officeHotline: '(082) 221-1001',
      officeHours: 'Monday – Friday, 8:00 AM – 5:00 PM',
      createdAt: 'Dec 24, 2026',
    },
  },
  {
    id: 'BRGY-2',
    name: 'Barangay 2-A',
    username: 'barangay2a@davaocity.gov.ph',
    role: 'barangay',
    canLogin: false,
    passwordHash: DEFAULT_PASS_HASH,
    displayPassword: 'admin123',
    metadata: {
      id: 'BRGY-2',
      barangayValue: 'barangay-2-a',
      barangayName: 'Barangay 2-A',
      district: 'Poblacion',
      legislativeDistrict: 1,
      email: 'barangay2a@davaocity.gov.ph',
      createdAt: 'Dec 24, 2026',
    },
  },
  {
    id: 'BRGY-3',
    name: 'Barangay 3-A',
    username: 'barangay3a@davaocity.gov.ph',
    role: 'barangay',
    canLogin: false,
    passwordHash: DEFAULT_PASS_HASH,
    displayPassword: 'admin123',
    metadata: {
      id: 'BRGY-3',
      barangayValue: 'barangay-3-a',
      barangayName: 'Barangay 3-A',
      district: 'Poblacion',
      legislativeDistrict: 1,
      email: 'barangay3a@davaocity.gov.ph',
      createdAt: 'Dec 24, 2026',
    },
  },
  {
    id: 'BRGY-4',
    name: 'Barangay 4-A',
    username: 'barangay4a@davaocity.gov.ph',
    role: 'barangay',
    canLogin: false,
    passwordHash: DEFAULT_PASS_HASH,
    displayPassword: 'admin123',
    metadata: {
      id: 'BRGY-4',
      barangayValue: 'barangay-4-a',
      barangayName: 'Barangay 4-A',
      district: 'Poblacion',
      legislativeDistrict: 1,
      email: 'barangay4a@davaocity.gov.ph',
      createdAt: 'Dec 24, 2026',
    },
  },
  {
    id: 'BRGY-5',
    name: 'Barangay 5-A',
    username: 'barangay5a@davaocity.gov.ph',
    role: 'barangay',
    canLogin: false,
    passwordHash: DEFAULT_PASS_HASH,
    displayPassword: 'admin123',
    metadata: {
      id: 'BRGY-5',
      barangayValue: 'barangay-5-a',
      barangayName: 'Barangay 5-A',
      district: 'Poblacion',
      legislativeDistrict: 1,
      email: 'barangay5a@davaocity.gov.ph',
      createdAt: 'Dec 24, 2026',
    },
  },
];

const SEEDED_RESIDENTS = [
  {
    id: 'RID-1',
    name: 'Test User',
    username: 'resident',
    role: 'resident',
    canLogin: true,
    passwordHash: DEFAULT_PASS_HASH,
    displayPassword: 'admin123',
    metadata: {
      id: 'RID-1',
      dateRegistered: 'Dec 24, 2026',
      fullName: 'Test User',
      age: 26,
      gender: 'Male',
      nationality: 'Filipino',
      phoneNumber: '09171234567',
      email: 'resident',
      houseLot: 'Block 1 Lot 5, Purok 1',
      barangay: 'Barangay 1-A',
      civilStatus: 'Single',
    },
  },
  {
    id: 'RID-2',
    name: 'Maria Clara Santos',
    username: 'maria.santos@davao.test',
    role: 'resident',
    canLogin: false,
    passwordHash: DEFAULT_PASS_HASH,
    displayPassword: 'admin123',
    metadata: {
      id: 'RID-2',
      dateRegistered: 'Dec 23, 2026',
      fullName: 'Maria Clara Santos',
      age: 32,
      gender: 'Female',
      nationality: 'Filipino',
      phoneNumber: '09182345678',
      email: 'maria.santos@davao.test',
      houseLot: 'Block 2 Lot 8, Purok 2',
      barangay: 'Barangay 1-A',
      civilStatus: 'Married',
    },
  },
  {
    id: 'RID-3',
    name: 'Jose Rizalino Cruz',
    username: 'jose.cruz@davao.test',
    role: 'resident',
    canLogin: false,
    passwordHash: DEFAULT_PASS_HASH,
    displayPassword: 'admin123',
    metadata: {
      id: 'RID-3',
      dateRegistered: 'Dec 23, 2026',
      fullName: 'Jose Rizalino Cruz',
      age: 41,
      gender: 'Male',
      nationality: 'Filipino',
      phoneNumber: '09193456789',
      email: 'jose.cruz@davao.test',
      houseLot: 'Lot 14, Purok 3',
      barangay: 'Barangay 1-A',
      civilStatus: 'Married',
    },
  },
  {
    id: 'RID-4',
    name: 'Elena Reyes',
    username: 'elena.reyes@davao.test',
    role: 'resident',
    canLogin: false,
    passwordHash: DEFAULT_PASS_HASH,
    displayPassword: 'admin123',
    metadata: {
      id: 'RID-4',
      dateRegistered: 'Dec 22, 2026',
      fullName: 'Elena Reyes',
      age: 29,
      gender: 'Female',
      nationality: 'Filipino',
      phoneNumber: '09204567890',
      email: 'elena.reyes@davao.test',
      houseLot: 'Block 4 Lot 2, Purok 1',
      barangay: 'Barangay 2-A',
      civilStatus: 'Single',
    },
  },
  {
    id: 'RID-5',
    name: 'Carlo Mendoza',
    username: 'carlo.mendoza@davao.test',
    role: 'resident',
    canLogin: false,
    passwordHash: DEFAULT_PASS_HASH,
    displayPassword: 'admin123',
    metadata: {
      id: 'RID-5',
      dateRegistered: 'Dec 22, 2026',
      fullName: 'Carlo Mendoza',
      age: 35,
      gender: 'Male',
      nationality: 'Filipino',
      phoneNumber: '09215678901',
      email: 'carlo.mendoza@davao.test',
      houseLot: 'Block 6 Lot 11, Purok 2',
      barangay: 'Barangay 2-A',
      civilStatus: 'Married',
    },
  },
  {
    id: 'RID-6',
    name: 'Ana Villanueva',
    username: 'ana.villanueva@davao.test',
    role: 'resident',
    canLogin: false,
    passwordHash: DEFAULT_PASS_HASH,
    displayPassword: 'admin123',
    metadata: {
      id: 'RID-6',
      dateRegistered: 'Dec 21, 2026',
      fullName: 'Ana Villanueva',
      age: 24,
      gender: 'Female',
      nationality: 'Filipino',
      phoneNumber: '09226789012',
      email: 'ana.villanueva@davao.test',
      houseLot: 'Lot 7, Purok 4',
      barangay: 'Barangay 3-A',
      civilStatus: 'Single',
    },
  },
  {
    id: 'RID-7',
    name: 'Ramon Garcia',
    username: 'ramon.garcia@davao.test',
    role: 'resident',
    canLogin: false,
    passwordHash: DEFAULT_PASS_HASH,
    displayPassword: 'admin123',
    metadata: {
      id: 'RID-7',
      dateRegistered: 'Dec 21, 2026',
      fullName: 'Ramon Garcia',
      age: 50,
      gender: 'Male',
      nationality: 'Filipino',
      phoneNumber: '09237890123',
      email: 'ramon.garcia@davao.test',
      houseLot: 'Block 3 Lot 9, Purok 1',
      barangay: 'Barangay 3-A',
      civilStatus: 'Widowed',
    },
  },
  {
    id: 'RID-8',
    name: 'Liza Aquino',
    username: 'liza.aquino@davao.test',
    role: 'resident',
    canLogin: false,
    passwordHash: DEFAULT_PASS_HASH,
    displayPassword: 'admin123',
    metadata: {
      id: 'RID-8',
      dateRegistered: 'Dec 20, 2026',
      fullName: 'Liza Aquino',
      age: 38,
      gender: 'Female',
      nationality: 'Filipino',
      phoneNumber: '09248901234',
      email: 'liza.aquino@davao.test',
      houseLot: 'Block 5 Lot 3, Purok 2',
      barangay: 'Barangay 4-A',
      civilStatus: 'Married',
    },
  },
  {
    id: 'RID-9',
    name: 'Mark Anthony Lim',
    username: 'mark.lim@davao.test',
    role: 'resident',
    canLogin: false,
    passwordHash: DEFAULT_PASS_HASH,
    displayPassword: 'admin123',
    metadata: {
      id: 'RID-9',
      dateRegistered: 'Dec 20, 2026',
      fullName: 'Mark Anthony Lim',
      age: 27,
      gender: 'Male',
      nationality: 'Filipino',
      phoneNumber: '09259012345',
      email: 'mark.lim@davao.test',
      houseLot: 'Lot 21, Purok 5',
      barangay: 'Barangay 4-A',
      civilStatus: 'Single',
    },
  },
  {
    id: 'RID-10',
    name: 'Grace Bautista',
    username: 'grace.bautista@davao.test',
    role: 'resident',
    canLogin: false,
    passwordHash: DEFAULT_PASS_HASH,
    displayPassword: 'admin123',
    metadata: {
      id: 'RID-10',
      dateRegistered: 'Dec 19, 2026',
      fullName: 'Grace Bautista',
      age: 31,
      gender: 'Female',
      nationality: 'Filipino',
      phoneNumber: '09260123456',
      email: 'grace.bautista@davao.test',
      houseLot: 'Block 7 Lot 4, Purok 3',
      barangay: 'Barangay 5-A',
      civilStatus: 'Separated',
    },
  },
];

const SEEDED_IDS = new Set([
  SUPERADMIN_SEED.id,
  ...SEEDED_BARANGAYS.map((b) => b.id),
  ...SEEDED_RESIDENTS.map((r) => r.id),
]);

// In-memory + optional local JSON fallback store
const localUsers = [SUPERADMIN_SEED, ...SEEDED_BARANGAYS, ...SEEDED_RESIDENTS];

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
    // Ignore read errors (e.g. read-only serverless FS)
  }
}

function persistLocalUsers() {
  if (db) return;
  try {
    const dir = path.dirname(DATA_FILE);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    const toSave = localUsers.filter((u) => !SEEDED_IDS.has(u.id));
    fs.writeFileSync(DATA_FILE, JSON.stringify(toSave, null, 2), 'utf8');
  } catch {
    // Ignore write errors on read-only serverless filesystems (Vercel)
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
      canLogin: true,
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
    canLogin: true,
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
        await db.collection(COLLECTION).orderBy('createdAtMs', 'desc').get()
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
          name:
            typeof name === 'string' && name.trim()
              ? name.trim()
              : SUPERADMIN_SEED.name,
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
      const found = snap.docs[0].data();
      return found.canLogin === false ? null : found;
    }
    if (normalized === SUPERADMIN_SEED.username) {
      const superDoc = await db
        .collection(COLLECTION)
        .doc(SUPERADMIN_SEED.id)
        .get();
      return superDoc.exists ? superDoc.data() : SUPERADMIN_SEED;
    }
    return null;
  }

  const found = localUsers.find((user) => user.username === normalized) ?? null;
  if (!found || found.canLogin === false) return null;
  return found;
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
