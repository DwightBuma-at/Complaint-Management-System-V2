import type { NewComplaintInput } from '../context/complaints-context';
import type { Complaint, ComplaintStatus } from '../types/complaint';
import { api } from './api';

interface ComplaintsPayload {
  complaints: Complaint[];
  reportLogs: Complaint[];
}

export async function fetchComplaintsRequest(): Promise<ComplaintsPayload> {
  const { data } = await api.get<ComplaintsPayload>('/complaints');
  return data;
}

export async function createComplaintRequest(
  input: NewComplaintInput
): Promise<Complaint> {
  const { data } = await api.post<{ complaint: Complaint }>(
    '/complaints',
    input
  );
  return data.complaint;
}

export async function updateComplaintStatusRequest(
  id: string,
  status: ComplaintStatus
): Promise<Complaint> {
  const { data } = await api.patch<{ complaint: Complaint }>(
    `/complaints/${encodeURIComponent(id)}/status`,
    { status }
  );
  return data.complaint;
}

export async function rejectComplaintRequest(
  id: string,
  reason: string
): Promise<Complaint> {
  const { data } = await api.post<{ complaint: Complaint }>(
    `/complaints/${encodeURIComponent(id)}/reject`,
    { reason }
  );
  return data.complaint;
}
