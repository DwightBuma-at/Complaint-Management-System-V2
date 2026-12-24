import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { db } from '../config/firebase.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_FILE = path.resolve(__dirname, '../../data/notifications.json');
const COLLECTION = 'notifications';

let localNotifications = [
  {
    id: 'notif-seed-1',
    targetRole: 'barangay',
    targetResidentName: '',
    targetBarangay: 'barangay 1-a',
    type: 'complaint',
    title: 'New complaint submitted',
    description: 'CID-1 — Test User reported Drainage & Flooding.',
    timestamp: '8:15 AM',
    to: '/barangays/complaints?view=CID-1',
    read: false,
  },
  {
    id: 'notif-seed-2',
    targetRole: 'barangay',
    targetResidentName: '',
    targetBarangay: 'barangay 1-a',
    type: 'complaint',
    title: 'New complaint submitted',
    description: 'CID-4 — Jose Rizalino Cruz reported Noise Disturbance.',
    timestamp: '10:05 AM',
    to: '/barangays/complaints?view=CID-4',
    read: false,
  },
  {
    id: 'notif-seed-3',
    targetRole: 'resident',
    targetResidentName: 'test user',
    targetBarangay: '',
    type: 'complaint',
    title: 'Complaint status updated',
    description: 'CID-2 (Street Lighting) is now In Progress.',
    timestamp: '7:30 AM',
    to: '/residents/complaints',
    read: false,
  },
  {
    id: 'notif-seed-4',
    targetRole: 'resident',
    targetResidentName: 'test user',
    targetBarangay: '',
    type: 'complaint',
    title: 'Complaint status updated',
    description: 'CID-7 (Waste Management) is now Resolved.',
    timestamp: '3:45 PM',
    to: '/residents/reports',
    read: false,
  },
];

function loadLocalNotifications() {
  if (db) return;
  try {
    if (!fs.existsSync(DATA_FILE)) return;
    const raw = fs.readFileSync(DATA_FILE, 'utf8');
    const saved = JSON.parse(raw);
    if (Array.isArray(saved)) {
      localNotifications = saved;
    }
  } catch {
    localNotifications = [];
  }
}

function persistLocalNotifications() {
  if (db) return;
  try {
    const dir = path.dirname(DATA_FILE);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    fs.writeFileSync(
      DATA_FILE,
      JSON.stringify(localNotifications, null, 2),
      'utf8'
    );
  } catch {
    // Ignore write errors
  }
}

loadLocalNotifications();

function formatTime() {
  return new Date().toLocaleTimeString('en-PH', {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  });
}

function filterForUser(items, user) {
  const role = (user?.role ?? '').toLowerCase();
  if (role === 'resident') {
    const name = (user?.name ?? '').trim().toLowerCase();
    if (!name) return [];
    return items.filter(
      (n) => n.targetRole === 'resident' && n.targetResidentName === name
    );
  }
  if (role === 'barangay' || role === 'barangay_admin') {
    const barangayName = (user?.metadata?.barangayName ?? user?.name ?? '')
      .trim()
      .toLowerCase();
    return items.filter(
      (n) =>
        n.targetRole === 'barangay' &&
        (!n.targetBarangay || !barangayName || n.targetBarangay === barangayName)
    );
  }
  return [];
}

export async function createNotification({
  targetRole,
  targetResidentName = '',
  targetBarangay = '',
  type = 'complaint',
  title,
  description,
  to,
}) {
  const item = {
    id: `notif-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    targetRole,
    targetResidentName: targetResidentName.trim().toLowerCase(),
    targetBarangay: targetBarangay.trim().toLowerCase(),
    type,
    title,
    description,
    timestamp: formatTime(),
    to,
    read: false,
    createdAtMs: Date.now(),
  };

  if (db) {
    await db.collection(COLLECTION).doc(item.id).set(item);
    return item;
  }

  localNotifications.unshift(item);
  persistLocalNotifications();
  return item;
}

export async function listNotificationsForUser(user) {
  if (db) {
    const snap = await db
      .collection(COLLECTION)
      .orderBy('createdAtMs', 'desc')
      .limit(100)
      .get();
    const all = snap.docs.map((d) => d.data());
    return filterForUser(all, user);
  }

  return filterForUser(localNotifications, user);
}

export async function markNotificationRead(id, user) {
  const allowed = await listNotificationsForUser(user);
  const target = allowed.find((n) => n.id === id);
  if (!target) return null;

  if (db) {
    await db.collection(COLLECTION).doc(id).update({ read: true });
    return { ...target, read: true };
  }

  target.read = true;
  persistLocalNotifications();
  return target;
}

export async function markAllNotificationsRead(user) {
  const allowed = await listNotificationsForUser(user);

  if (db) {
    const batch = db.batch();
    for (const item of allowed) {
      if (!item.read) {
        batch.update(db.collection(COLLECTION).doc(item.id), { read: true });
      }
    }
    await batch.commit();
    return allowed.map((item) => ({ ...item, read: true }));
  }

  for (const item of allowed) {
    item.read = true;
  }
  persistLocalNotifications();
  return allowed;
}
