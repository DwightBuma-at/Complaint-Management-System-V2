import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_FILE = path.resolve(__dirname, '../../data/notifications.json');

let notifications = [];

function loadNotifications() {
  try {
    if (!fs.existsSync(DATA_FILE)) return;
    const raw = fs.readFileSync(DATA_FILE, 'utf8');
    const saved = JSON.parse(raw);
    if (Array.isArray(saved)) {
      notifications = saved;
    }
  } catch {
    notifications = [];
  }
}

function persistNotifications() {
  try {
    const dir = path.dirname(DATA_FILE);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    fs.writeFileSync(DATA_FILE, JSON.stringify(notifications, null, 2), 'utf8');
  } catch {
    // Ignore write errors
  }
}

loadNotifications();

function formatTime() {
  return new Date().toLocaleTimeString('en-PH', {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  });
}

export function createNotification({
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
  };
  notifications.unshift(item);
  persistNotifications();
  return item;
}

export function listNotificationsForUser(user) {
  const role = (user?.role ?? '').toLowerCase();
  if (role === 'resident') {
    const name = (user?.name ?? '').trim().toLowerCase();
    if (!name) return [];
    return notifications.filter(
      (n) => n.targetRole === 'resident' && n.targetResidentName === name
    );
  }
  if (role === 'barangay' || role === 'barangay_admin') {
    const barangayName = (user?.metadata?.barangayName ?? user?.name ?? '')
      .trim()
      .toLowerCase();
    return notifications.filter(
      (n) =>
        n.targetRole === 'barangay' &&
        (!n.targetBarangay || !barangayName || n.targetBarangay === barangayName)
    );
  }
  return [];
}

export function markNotificationRead(id, user) {
  const allowed = listNotificationsForUser(user);
  const target = allowed.find((n) => n.id === id);
  if (!target) return null;
  target.read = true;
  persistNotifications();
  return target;
}

export function markAllNotificationsRead(user) {
  const allowed = listNotificationsForUser(user);
  for (const item of allowed) {
    item.read = true;
  }
  persistNotifications();
  return allowed;
}

