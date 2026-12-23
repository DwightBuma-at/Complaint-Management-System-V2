import { createContext } from 'react';
import type { Complaint, ComplaintStatus } from '../types/complaint';

export interface NewComplaintInput {
  residentName: string;
  barangay: string;
  complaintType: string;
  description: string;
  images: string[];
}

export interface ComplaintsContextValue {
  complaints: Complaint[];
  reportLogs: Complaint[];
  addComplaint: (input: NewComplaintInput) => Promise<Complaint>;
  updateComplaintStatus: (id: string, nextStatus: ComplaintStatus) => Promise<void>;
  rejectComplaint: (id: string, reason: string) => Promise<void>;
}

export const ComplaintsContext = createContext<ComplaintsContextValue | null>(
  null
);
