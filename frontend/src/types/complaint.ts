export type ComplaintStatus =
  | 'PENDING'
  | 'UNDER_REVIEW'
  | 'IN_PROGRESS'
  | 'RESOLVED'
  | 'ENDORSED'
  | 'REJECTED';

export const MAX_COMPLAINT_PHOTOS = 3;

export interface ComplaintStatusHistoryEntry {
  status: ComplaintStatus;
  timestamp: string;
}

export interface Complaint {
  id: string;
  timestamp: string;
  residentName: string;
  barangay: string;
  complaintType: string;
  description: string;
  images?: string[];
  status: ComplaintStatus;
  rejectionReason?: string;
  resolvedAt?: number;
  statusHistory?: ComplaintStatusHistoryEntry[];
}

export interface ComplaintAction {
  nextStatus: ComplaintStatus;
  label: string;
  variant: 'primary' | 'secondary' | 'danger';
}

export const COMPLAINT_STATUS_CONFIG: Record<
  ComplaintStatus,
  { label: string; dotClass: string; badgeClass: string }
> = {
  PENDING: {
    label: 'Pending',
    dotClass: 'bg-amber-500',
    badgeClass: 'border-amber-200 bg-amber-50 text-amber-800',
  },
  UNDER_REVIEW: {
    label: 'Under Review',
    dotClass: 'bg-blue-500',
    badgeClass: 'border-blue-200 bg-blue-50 text-blue-800',
  },
  IN_PROGRESS: {
    label: 'In Progress',
    dotClass: 'bg-violet-500',
    badgeClass: 'border-violet-200 bg-violet-50 text-violet-800',
  },
  RESOLVED: {
    label: 'Resolved',
    dotClass: 'bg-emerald-600',
    badgeClass: 'border-emerald-200 bg-emerald-50 text-emerald-800',
  },
  ENDORSED: {
    label: 'Endorsed',
    dotClass: 'bg-sky-600',
    badgeClass: 'border-sky-200 bg-sky-50 text-sky-800',
  },
  REJECTED: {
    label: 'Rejected',
    dotClass: 'bg-red-600',
    badgeClass: 'border-red-200 bg-red-50 text-red-800',
  },
};

export const ALL_COMPLAINT_ACTIONS: ComplaintAction[] = [
  { nextStatus: 'UNDER_REVIEW', label: 'Start Review', variant: 'primary' },
  { nextStatus: 'IN_PROGRESS', label: 'Start Action', variant: 'primary' },
  { nextStatus: 'RESOLVED', label: 'Mark as Resolved', variant: 'primary' },
  {
    nextStatus: 'ENDORSED',
    label: 'Endorse to Higher Office',
    variant: 'secondary',
  },
  { nextStatus: 'REJECTED', label: 'Reject Complaint', variant: 'danger' },
];

export const COMPLAINT_NEXT_ACTIONS: Record<
  ComplaintStatus,
  ComplaintAction[]
> = {
  PENDING: [
    { nextStatus: 'UNDER_REVIEW', label: 'Start Review', variant: 'primary' },
    { nextStatus: 'REJECTED', label: 'Reject Complaint', variant: 'danger' },
  ],
  UNDER_REVIEW: [
    { nextStatus: 'IN_PROGRESS', label: 'Start Action', variant: 'primary' },
    {
      nextStatus: 'ENDORSED',
      label: 'Endorse to Higher Office',
      variant: 'secondary',
    },
    { nextStatus: 'REJECTED', label: 'Reject Complaint', variant: 'danger' },
  ],
  IN_PROGRESS: [
    { nextStatus: 'RESOLVED', label: 'Mark as Resolved', variant: 'primary' },
    {
      nextStatus: 'ENDORSED',
      label: 'Endorse to Higher Office',
      variant: 'secondary',
    },
  ],
  RESOLVED: [],
  ENDORSED: [
    { nextStatus: 'RESOLVED', label: 'Mark as Resolved', variant: 'primary' },
  ],
  REJECTED: [],
};

export const ALL_COMPLAINT_STATUSES: ComplaintStatus[] = [
  'PENDING',
  'UNDER_REVIEW',
  'IN_PROGRESS',
  'RESOLVED',
  'ENDORSED',
  'REJECTED',
];
