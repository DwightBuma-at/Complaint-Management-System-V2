import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { db } from '../config/firebase.js';
import { createNotification } from './notification.repository.js';

const TWO_MINUTES_MS = 2 * 60 * 1000;
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_FILE = path.resolve(__dirname, '../../data/complaints.json');
const COLLECTION = 'complaints';

const STATUS_LABELS = {
  PENDING: 'Pending',
  UNDER_REVIEW: 'Under Review',
  IN_PROGRESS: 'In Progress',
  RESOLVED: 'Resolved',
  ENDORSED: 'Endorsed',
  REJECTED: 'Rejected',
};

let nextIdNumber = 11;
let activeComplaints = [
  {
    id: 'CID-1',
    timestamp: 'Dec 24, 2026, 8:15 AM',
    residentName: 'Test User',
    barangay: 'Barangay 1-A',
    complaintType: 'Drainage & Flooding',
    description:
      'Street drainage along Purok 1 is clogged with silt and leaves, causing rainwater to pool near the pedestrian crossing.',
    images: [],
    status: 'PENDING',
    statusHistory: [{ status: 'PENDING', timestamp: 'Dec 24, 2026, 8:15 AM' }],
  },
  {
    id: 'CID-2',
    timestamp: 'Dec 23, 2026, 5:40 PM',
    residentName: 'Test User',
    barangay: 'Barangay 1-A',
    complaintType: 'Street Lighting',
    description:
      'Two LED streetlights along Block 1 main walkway have been flickering and shutting off at night.',
    images: [],
    status: 'IN_PROGRESS',
    statusHistory: [
      { status: 'PENDING', timestamp: 'Dec 23, 2026, 5:40 PM' },
      { status: 'UNDER_REVIEW', timestamp: 'Dec 23, 2026, 6:10 PM' },
      { status: 'IN_PROGRESS', timestamp: 'Dec 24, 2026, 7:30 AM' },
    ],
  },
  {
    id: 'CID-3',
    timestamp: 'Dec 23, 2026, 2:20 PM',
    residentName: 'Maria Clara Santos',
    barangay: 'Barangay 1-A',
    complaintType: 'Waste Management',
    description:
      'Uncollected waste bins at the Purok 2 drop-off corner since yesterday afternoon.',
    images: [],
    status: 'UNDER_REVIEW',
    statusHistory: [
      { status: 'PENDING', timestamp: 'Dec 23, 2026, 2:20 PM' },
      { status: 'UNDER_REVIEW', timestamp: 'Dec 23, 2026, 3:05 PM' },
    ],
  },
  {
    id: 'CID-4',
    timestamp: 'Dec 23, 2026, 10:05 AM',
    residentName: 'Jose Rizalino Cruz',
    barangay: 'Barangay 1-A',
    complaintType: 'Noise Disturbance',
    description:
      'Repeated loud construction hammering past 10:00 PM near Lot 14 residential compound.',
    images: [],
    status: 'PENDING',
    statusHistory: [
      { status: 'PENDING', timestamp: 'Dec 23, 2026, 10:05 AM' },
    ],
  },
  {
    id: 'CID-5',
    timestamp: 'Dec 22, 2026, 4:30 PM',
    residentName: 'Elena Reyes',
    barangay: 'Barangay 2-A',
    complaintType: 'Road Repair',
    description:
      'Deep pothole at the intersection near Block 4 causing traffic slowdown and hazard for motorcycles.',
    images: [],
    status: 'ENDORSED',
    statusHistory: [
      { status: 'PENDING', timestamp: 'Dec 22, 2026, 4:30 PM' },
      { status: 'UNDER_REVIEW', timestamp: 'Dec 22, 2026, 5:00 PM' },
      { status: 'ENDORSED', timestamp: 'Dec 23, 2026, 9:15 AM' },
    ],
  },
  {
    id: 'CID-6',
    timestamp: 'Dec 22, 2026, 1:15 PM',
    residentName: 'Carlo Mendoza',
    barangay: 'Barangay 2-A',
    complaintType: 'Illegal Parking',
    description:
      'Delivery vans parked overnight blocking the emergency access lane in Purok 2.',
    images: [],
    status: 'IN_PROGRESS',
    statusHistory: [
      { status: 'PENDING', timestamp: 'Dec 22, 2026, 1:15 PM' },
      { status: 'UNDER_REVIEW', timestamp: 'Dec 22, 2026, 2:00 PM' },
      { status: 'IN_PROGRESS', timestamp: 'Dec 23, 2026, 8:45 AM' },
    ],
  },
];

let archivedReportLogs = [
  {
    id: 'CID-7',
    timestamp: 'Dec 21, 2026, 9:30 AM',
    residentName: 'Test User',
    barangay: 'Barangay 1-A',
    complaintType: 'Waste Management',
    description:
      'Overflowing trash sacks beside Block 1 alley. Cleared and disinfected by the district sanitation crew.',
    images: [],
    status: 'RESOLVED',
    statusHistory: [
      { status: 'PENDING', timestamp: 'Dec 21, 2026, 9:30 AM' },
      { status: 'UNDER_REVIEW', timestamp: 'Dec 21, 2026, 10:15 AM' },
      { status: 'IN_PROGRESS', timestamp: 'Dec 21, 2026, 1:00 PM' },
      { status: 'RESOLVED', timestamp: 'Dec 21, 2026, 3:45 PM' },
    ],
  },
  {
    id: 'CID-8',
    timestamp: 'Dec 20, 2026, 6:10 PM',
    residentName: 'Maria Clara Santos',
    barangay: 'Barangay 1-A',
    complaintType: 'Street Lighting',
    description:
      'Lamp post #14 near Purok 2 basketball court was out. Bulb and ballast replaced.',
    images: [],
    status: 'RESOLVED',
    statusHistory: [
      { status: 'PENDING', timestamp: 'Dec 20, 2026, 6:10 PM' },
      { status: 'UNDER_REVIEW', timestamp: 'Dec 21, 2026, 8:05 AM' },
      { status: 'IN_PROGRESS', timestamp: 'Dec 21, 2026, 11:20 AM' },
      { status: 'RESOLVED', timestamp: 'Dec 21, 2026, 2:30 PM' },
    ],
  },
  {
    id: 'CID-9',
    timestamp: 'Dec 19, 2026, 11:20 AM',
    residentName: 'Jose Rizalino Cruz',
    barangay: 'Barangay 1-A',
    complaintType: 'Illegal Parking',
    description:
      'Duplicate submission for an already resolved parking notice on the national highway.',
    images: [],
    status: 'REJECTED',
    rejectionReason:
      'Duplicate report — location falls under city traffic jurisdiction and was already closed.',
    statusHistory: [
      { status: 'PENDING', timestamp: 'Dec 19, 2026, 11:20 AM' },
      { status: 'REJECTED', timestamp: 'Dec 19, 2026, 1:05 PM' },
    ],
  },
  {
    id: 'CID-10',
    timestamp: 'Dec 18, 2026, 3:00 PM',
    residentName: 'Ana Villanueva',
    barangay: 'Barangay 3-A',
    complaintType: 'Drainage & Flooding',
    description:
      'Blocked storm grate along Purok 4 cleared by maintenance team before heavy rain.',
    images: [],
    status: 'RESOLVED',
    statusHistory: [
      { status: 'PENDING', timestamp: 'Dec 18, 2026, 3:00 PM' },
      { status: 'UNDER_REVIEW', timestamp: 'Dec 18, 2026, 4:10 PM' },
      { status: 'IN_PROGRESS', timestamp: 'Dec 19, 2026, 8:30 AM' },
      { status: 'RESOLVED', timestamp: 'Dec 19, 2026, 11:45 AM' },
    ],
  },
];

function loadLocalComplaints() {
  if (db) return;
  try {
    if (!fs.existsSync(DATA_FILE)) return;
    const raw = fs.readFileSync(DATA_FILE, 'utf8');
    const saved = JSON.parse(raw);
    if (saved && typeof saved === 'object') {
      if (typeof saved.nextIdNumber === 'number') {
        nextIdNumber = saved.nextIdNumber;
      }
      if (Array.isArray(saved.activeComplaints)) {
        activeComplaints = saved.activeComplaints;
      }
      if (Array.isArray(saved.archivedReportLogs)) {
        archivedReportLogs = saved.archivedReportLogs;
      }
    }
  } catch {
    // Ignore read errors
  }
}

function persistLocalComplaints() {
  if (db) return;
  try {
    const dir = path.dirname(DATA_FILE);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    fs.writeFileSync(
      DATA_FILE,
      JSON.stringify(
        { nextIdNumber, activeComplaints, archivedReportLogs },
        null,
        2
      ),
      'utf8'
    );
  } catch {
    // Ignore write errors
  }
}

loadLocalComplaints();

function formatTimestamp() {
  return new Date().toLocaleString('en-PH', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  });
}

function archiveExpiredLocal() {
  const now = Date.now();
  let changed = false;
  for (let i = activeComplaints.length - 1; i >= 0; i -= 1) {
    const item = activeComplaints[i];
    if (
      item.status === 'RESOLVED' &&
      typeof item.resolvedAt === 'number' &&
      now - item.resolvedAt >= TWO_MINUTES_MS
    ) {
      activeComplaints.splice(i, 1);
      archivedReportLogs.unshift(item);
      changed = true;
    }
  }
  if (changed) persistLocalComplaints();
}

export async function listComplaintsAndLogs() {
  if (db) {
    const snap = await db
      .collection(COLLECTION)
      .orderBy('createdAtMs', 'desc')
      .get();
    const now = Date.now();
    const complaints = [];
    const reportLogs = [];
    const batch = db.batch();
    let hasUpdates = false;

    for (const doc of snap.docs) {
      const item = doc.data();
      if (
        !item.archived &&
        item.status === 'RESOLVED' &&
        typeof item.resolvedAt === 'number' &&
        now - item.resolvedAt >= TWO_MINUTES_MS
      ) {
        item.archived = true;
        batch.update(doc.ref, { archived: true });
        hasUpdates = true;
      }
      if (item.archived) {
        reportLogs.push(item);
      } else {
        complaints.push(item);
      }
    }

    if (hasUpdates) {
      await batch.commit();
    }

    return { complaints, reportLogs };
  }

  archiveExpiredLocal();
  return {
    complaints: [...activeComplaints],
    reportLogs: [...archivedReportLogs],
  };
}

export async function createComplaint({
  residentName,
  barangay,
  complaintType,
  description,
  images = [],
}) {
  const timestamp = formatTimestamp();

  if (db) {
    const counterRef = db.collection('meta').doc('counters');
    const nextNum = await db.runTransaction(async (tx) => {
      const counterDoc = await tx.get(counterRef);
      const current = counterDoc.exists
        ? (counterDoc.data().nextComplaintId ?? 1)
        : 1;
      tx.set(counterRef, { nextComplaintId: current + 1 }, { merge: true });
      return current;
    });

    const created = {
      id: `CID-${nextNum}`,
      timestamp,
      residentName,
      barangay,
      complaintType,
      description: description.trim(),
      images: Array.isArray(images) ? images.slice(0, 3) : [],
      status: 'PENDING',
      archived: false,
      createdAtMs: Date.now(),
      statusHistory: [{ status: 'PENDING', timestamp }],
    };

    await db.collection(COLLECTION).doc(created.id).set(created);

    await createNotification({
      targetRole: 'barangay',
      targetBarangay: created.barangay,
      type: 'complaint',
      title: 'New complaint submitted',
      description: `${created.id} — ${created.residentName} reported ${created.complaintType}.`,
      to: `/barangays/complaints?view=${created.id}`,
    });

    return created;
  }

  const created = {
    id: `CID-${nextIdNumber}`,
    timestamp,
    residentName,
    barangay,
    complaintType,
    description: description.trim(),
    images: Array.isArray(images) ? images.slice(0, 3) : [],
    status: 'PENDING',
    statusHistory: [{ status: 'PENDING', timestamp }],
  };
  nextIdNumber += 1;

  activeComplaints.unshift(created);
  persistLocalComplaints();

  await createNotification({
    targetRole: 'barangay',
    targetBarangay: created.barangay,
    type: 'complaint',
    title: 'New complaint submitted',
    description: `${created.id} — ${created.residentName} reported ${created.complaintType}.`,
    to: `/barangays/complaints?view=${created.id}`,
  });

  return created;
}

export async function updateComplaintStatus(id, nextStatus) {
  const timestamp = formatTimestamp();
  const label = STATUS_LABELS[nextStatus] ?? nextStatus;

  if (db) {
    const ref = db.collection(COLLECTION).doc(id);
    const doc = await ref.get();
    if (!doc.exists) return null;

    const target = doc.data();
    const history = Array.isArray(target.statusHistory)
      ? [...target.statusHistory]
      : [{ status: 'PENDING', timestamp: target.timestamp }];
    history.push({ status: nextStatus, timestamp });

    const updates = {
      status: nextStatus,
      resolvedAt: nextStatus === 'RESOLVED' ? Date.now() : null,
      statusHistory: history,
    };

    await ref.update(updates);
    const updated = { ...target, ...updates };

    await createNotification({
      targetRole: 'resident',
      targetResidentName: updated.residentName,
      type: 'complaint',
      title: 'Complaint status updated',
      description: `${updated.id} (${updated.complaintType}) is now ${label}.`,
      to:
        nextStatus === 'RESOLVED' || nextStatus === 'REJECTED'
          ? '/residents/reports'
          : '/residents/complaints',
    });

    return updated;
  }

  archiveExpiredLocal();
  const target = activeComplaints.find((item) => item.id === id);
  if (!target) return null;

  if (!Array.isArray(target.statusHistory)) {
    target.statusHistory = [
      { status: 'PENDING', timestamp: target.timestamp },
    ];
  }
  target.status = nextStatus;
  target.resolvedAt = nextStatus === 'RESOLVED' ? Date.now() : undefined;
  target.statusHistory.push({ status: nextStatus, timestamp });
  persistLocalComplaints();

  await createNotification({
    targetRole: 'resident',
    targetResidentName: target.residentName,
    type: 'complaint',
    title: 'Complaint status updated',
    description: `${target.id} (${target.complaintType}) is now ${label}.`,
    to:
      nextStatus === 'RESOLVED' || nextStatus === 'REJECTED'
        ? '/residents/reports'
        : '/residents/complaints',
  });

  return target;
}

export async function rejectComplaint(id, reason) {
  const timestamp = formatTimestamp();

  if (db) {
    const ref = db.collection(COLLECTION).doc(id);
    const doc = await ref.get();
    if (!doc.exists) return null;

    const target = doc.data();
    const history = Array.isArray(target.statusHistory)
      ? [...target.statusHistory]
      : [{ status: 'PENDING', timestamp: target.timestamp }];
    history.push({ status: 'REJECTED', timestamp });

    const updates = {
      status: 'REJECTED',
      rejectionReason: reason.trim(),
      archived: true,
      statusHistory: history,
    };

    await ref.update(updates);
    const updated = { ...target, ...updates };

    await createNotification({
      targetRole: 'resident',
      targetResidentName: updated.residentName,
      type: 'complaint',
      title: 'Complaint status updated',
      description: `${updated.id} (${updated.complaintType}) is now Rejected.`,
      to: '/residents/reports',
    });

    return updated;
  }

  archiveExpiredLocal();
  const index = activeComplaints.findIndex((item) => item.id === id);
  if (index === -1) return null;

  const [target] = activeComplaints.splice(index, 1);
  if (!Array.isArray(target.statusHistory)) {
    target.statusHistory = [
      { status: 'PENDING', timestamp: target.timestamp },
    ];
  }
  target.status = 'REJECTED';
  target.rejectionReason = reason.trim();
  target.statusHistory.push({ status: 'REJECTED', timestamp });
  archivedReportLogs.unshift(target);
  persistLocalComplaints();

  await createNotification({
    targetRole: 'resident',
    targetResidentName: target.residentName,
    type: 'complaint',
    title: 'Complaint status updated',
    description: `${target.id} (${target.complaintType}) is now Rejected.`,
    to: '/residents/reports',
  });

  return target;
}
