import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { useAuth } from '../hooks/useAuth';
import {
  createComplaintRequest,
  fetchComplaintsRequest,
  rejectComplaintRequest,
  updateComplaintStatusRequest,
} from '../services/complaints.service';
import type { Complaint, ComplaintStatus } from '../types/complaint';
import {
  ComplaintsContext,
  type ComplaintsContextValue,
  type NewComplaintInput,
} from './complaints-context';

interface ComplaintsProviderProps {
  children: ReactNode;
}

export function ComplaintsProvider({ children }: ComplaintsProviderProps) {
  const { isAuthenticated } = useAuth();
  const [complaints, setComplaints] = useState<Complaint[]>([]);
  const [reportLogs, setReportLogs] = useState<Complaint[]>([]);

  const refresh = useCallback(async () => {
    try {
      const data = await fetchComplaintsRequest();
      setComplaints(data.complaints);
      setReportLogs(data.reportLogs);
    } catch {
      // Ignore transient polling errors
    }
  }, []);

  useEffect(() => {
    if (!isAuthenticated) {
      return;
    }

    const initialTimer = window.setTimeout(() => {
      void refresh();
    }, 0);

    const intervalId = window.setInterval(() => {
      void refresh();
    }, 3000);

    function handleFocus() {
      void refresh();
    }

    window.addEventListener('focus', handleFocus);
    return () => {
      window.clearTimeout(initialTimer);
      window.clearInterval(intervalId);
      window.removeEventListener('focus', handleFocus);
    };
  }, [isAuthenticated, refresh]);

  const addComplaint = useCallback(async (input: NewComplaintInput) => {
    const created = await createComplaintRequest(input);
    setComplaints((prev) => [created, ...prev]);
    return created;
  }, []);

  const updateComplaintStatus = useCallback(
    async (id: string, nextStatus: ComplaintStatus) => {
      const updated = await updateComplaintStatusRequest(id, nextStatus);
      setComplaints((prev) =>
        prev.map((item) => (item.id === id ? updated : item))
      );
    },
    []
  );

  const rejectComplaint = useCallback(async (id: string, reason: string) => {
    const rejected = await rejectComplaintRequest(id, reason);
    setComplaints((prev) => prev.filter((item) => item.id !== id));
    setReportLogs((prev) => [
      rejected,
      ...prev.filter((item) => item.id !== id),
    ]);
  }, []);

  const value = useMemo<ComplaintsContextValue>(
    () => ({
      complaints,
      reportLogs,
      addComplaint,
      updateComplaintStatus,
      rejectComplaint,
    }),
    [complaints, reportLogs, addComplaint, updateComplaintStatus, rejectComplaint]
  );

  return (
    <ComplaintsContext.Provider value={value}>
      {children}
    </ComplaintsContext.Provider>
  );
}
