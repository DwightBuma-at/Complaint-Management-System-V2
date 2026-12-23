const TWO_MINUTES_MS = 2 * 60 * 1000;

function createSamplePhoto(label) {
  return `data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='640' height='360' viewBox='0 0 640 360'><rect width='640' height='360' fill='%23eef3fb'/><rect x='24' y='24' width='592' height='312' rx='12' fill='%23ffffff' stroke='%23cbd5e1' stroke-width='2'/><text x='320' y='175' text-anchor='middle' font-family='sans-serif' font-size='18' font-weight='600' fill='%231449a8'>${encodeURIComponent(label)}</text><text x='320' y='203' text-anchor='middle' font-family='sans-serif' font-size='13' fill='%2364748b'>Sample placeholder image (dev only)</text></svg>`;
}

let nextIdNumber = 5;

const activeComplaints = [
  {
    id: 'CID-1',
    timestamp: 'Dec 23, 2026, 2:15 PM',
    residentName: 'Maria Santos',
    barangay: 'Barangay 76-A Bucana',
    complaintType: 'Drainage & Flooding',
    description:
      'The street canal along Purok 4 has been clogged with debris for three days, causing water to overflow onto the walkway whenever it rains.',
    images: [
      createSamplePhoto('Photo 1 — Clogged Canal'),
      createSamplePhoto('Photo 2 — Overflowing Walkway'),
      createSamplePhoto('Photo 3 — Street Corner View'),
    ],
    status: 'PENDING',
  },
  {
    id: 'CID-2',
    timestamp: 'Dec 23, 2026, 10:40 AM',
    residentName: 'Juan Dela Cruz',
    barangay: 'Barangay 76-A Bucana',
    complaintType: 'Street Lighting',
    description:
      'Two streetlights near the corner of Tulip Drive have been out since last week, making the area very dark for commuters at night.',
    images: [
      createSamplePhoto('Photo 1 — Dark Street Corner'),
      createSamplePhoto('Photo 2 — Broken Lamp Post'),
    ],
    status: 'PENDING',
  },
  {
    id: 'CID-3',
    timestamp: 'Dec 22, 2026, 4:05 PM',
    residentName: 'Elena Reyes',
    barangay: 'Barangay 76-A Bucana',
    complaintType: 'Waste Management',
    description:
      'Uncollected garbage bags have been piling up beside the Purok 2 drop-off point since Monday morning.',
    images: [createSamplePhoto('Photo 1 — Drop-off Point')],
    status: 'PENDING',
  },
  {
    id: 'CID-4',
    timestamp: 'Dec 21, 2026, 9:20 AM',
    residentName: 'Roberto Villanueva',
    barangay: 'Barangay 76-A Bucana',
    complaintType: 'Noise Disturbance',
    description:
      'Loud videoke past 10:00 PM has been occurring repeatedly near Block 8 residential compound.',
    images: [],
    status: 'PENDING',
  },
];

const archivedReportLogs = [
  {
    id: 'CID-101',
    timestamp: 'Dec 20, 2026, 3:45 PM',
    residentName: 'Carlos Mendoza',
    barangay: 'Barangay 76-A Bucana',
    complaintType: 'Waste Management',
    description:
      'Uncollected trash bags beside Purok 5 corner. Cleared by barangay sanitation team.',
    images: [
      createSamplePhoto('Photo 1 — Before Clearing'),
      createSamplePhoto('Photo 2 — After Clearing'),
    ],
    status: 'RESOLVED',
  },
  {
    id: 'CID-102',
    timestamp: 'Dec 19, 2026, 11:10 AM',
    residentName: 'Liza Aquino',
    barangay: 'Barangay 76-A Bucana',
    complaintType: 'Illegal Parking',
    description:
      'Duplicate submission for an already closed report outside barangay jurisdiction.',
    images: [],
    status: 'REJECTED',
    rejectionReason:
      'Duplicate report and location falls outside Barangay 76-A jurisdiction.',
  },
];

function archiveExpiredResolved() {
  const now = Date.now();
  for (let i = activeComplaints.length - 1; i >= 0; i -= 1) {
    const item = activeComplaints[i];
    if (
      item.status === 'RESOLVED' &&
      typeof item.resolvedAt === 'number' &&
      now - item.resolvedAt >= TWO_MINUTES_MS
    ) {
      activeComplaints.splice(i, 1);
      archivedReportLogs.unshift(item);
    }
  }
}

export function listComplaintsAndLogs() {
  archiveExpiredResolved();
  return {
    complaints: [...activeComplaints],
    reportLogs: [...archivedReportLogs],
  };
}

export function createComplaint({
  residentName,
  barangay,
  complaintType,
  description,
  images = [],
}) {
  const now = new Date();
  const timestamp = now.toLocaleString('en-PH', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  });

  const created = {
    id: `CID-${nextIdNumber}`,
    timestamp,
    residentName,
    barangay,
    complaintType,
    description: description.trim(),
    images: Array.isArray(images) ? images.slice(0, 3) : [],
    status: 'PENDING',
  };
  nextIdNumber += 1;

  activeComplaints.unshift(created);
  return created;
}

export function updateComplaintStatus(id, nextStatus) {
  archiveExpiredResolved();
  const target = activeComplaints.find((item) => item.id === id);
  if (!target) return null;

  target.status = nextStatus;
  target.resolvedAt = nextStatus === 'RESOLVED' ? Date.now() : undefined;
  return target;
}

export function rejectComplaint(id, reason) {
  archiveExpiredResolved();
  const index = activeComplaints.findIndex((item) => item.id === id);
  if (index === -1) return null;

  const [target] = activeComplaints.splice(index, 1);
  target.status = 'REJECTED';
  target.rejectionReason = reason.trim();
  archivedReportLogs.unshift(target);
  return target;
}
