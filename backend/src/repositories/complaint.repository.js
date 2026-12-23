import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createNotification } from './notification.repository.js';

const TWO_MINUTES_MS = 2 * 60 * 1000;
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_FILE = path.resolve(__dirname, '../../data/complaints.json');

const STATUS_LABELS = {
  PENDING: 'Pending',
  UNDER_REVIEW: 'Under Review',
  IN_PROGRESS: 'In Progress',
  RESOLVED: 'Resolved',
  ENDORSED: 'Endorsed',
  REJECTED: 'Rejected',
};

let nextIdNumber = 1;
let activeComplaints = [];
let archivedReportLogs = [];

function loadComplaints() {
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

function persistComplaints() {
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

loadComplaints();

function archiveExpiredResolved() {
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
  if (changed) {
    persistComplaints();
  }
}

export function listComplaintsAndLogs() {
  archiveExpiredResolved();
  return {
    complaints: [...activeComplaints],
    reportLogs: [...archivedReportLogs],
  };
}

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

export function createComplaint({
  residentName,
  barangay,
  complaintType,
  description,
  images = [],
}) {
  const timestamp = formatTimestamp();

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
  persistComplaints();

  createNotification({
    targetRole: 'barangay',
    targetBarangay: created.barangay,
    type: 'complaint',
    title: 'New complaint submitted',
    description: `${created.id} — ${created.residentName} reported ${created.complaintType}.`,
    to: `/barangays/complaints?view=${created.id}`,
  });

  return created;
}

export function updateComplaintStatus(id, nextStatus) {
  archiveExpiredResolved();
  const target = activeComplaints.find((item) => item.id === id);
  if (!target) return null;

  const timestamp = formatTimestamp();
  if (!Array.isArray(target.statusHistory)) {
    target.statusHistory = [
      { status: 'PENDING', timestamp: target.timestamp },
    ];
  }
  target.status = nextStatus;
  target.resolvedAt = nextStatus === 'RESOLVED' ? Date.now() : undefined;
  target.statusHistory.push({ status: nextStatus, timestamp });
  persistComplaints();

  const label = STATUS_LABELS[nextStatus] ?? nextStatus;
  createNotification({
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

export function rejectComplaint(id, reason) {
  archiveExpiredResolved();
  const index = activeComplaints.findIndex((item) => item.id === id);
  if (index === -1) return null;

  const [target] = activeComplaints.splice(index, 1);
  const timestamp = formatTimestamp();
  if (!Array.isArray(target.statusHistory)) {
    target.statusHistory = [
      { status: 'PENDING', timestamp: target.timestamp },
    ];
  }
  target.status = 'REJECTED';
  target.rejectionReason = reason.trim();
  target.statusHistory.push({ status: 'REJECTED', timestamp });
  archivedReportLogs.unshift(target);
  persistComplaints();

  createNotification({
    targetRole: 'resident',
    targetResidentName: target.residentName,
    type: 'complaint',
    title: 'Complaint status updated',
    description: `${target.id} (${target.complaintType}) is now Rejected.`,
    to: '/residents/reports',
  });

  return target;
}
