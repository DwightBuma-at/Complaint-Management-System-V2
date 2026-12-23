import {
  COMPLAINT_STATUS_CONFIG,
  type Complaint,
  type ComplaintStatusHistoryEntry,
} from '../../types/complaint';
import { Modal } from './Modal';

interface ComplaintTimelineModalProps {
  complaint: Complaint | null;
  onClose: () => void;
}

export function ComplaintTimelineModal({
  complaint,
  onClose,
}: ComplaintTimelineModalProps) {
  const history: ComplaintStatusHistoryEntry[] = complaint
    ? complaint.statusHistory && complaint.statusHistory.length > 0
      ? complaint.statusHistory
      : [
          { status: 'PENDING', timestamp: complaint.timestamp },
          ...(complaint.status !== 'PENDING'
            ? [{ status: complaint.status, timestamp: complaint.timestamp }]
            : []),
        ]
    : [];

  return (
    <Modal
      isOpen={Boolean(complaint)}
      title={complaint ? `Process Timeline — ${complaint.id}` : 'Process Timeline'}
      onClose={onClose}
      maxWidthClass="max-w-sm"
    >
      {complaint && (
        <div className="space-y-4">
          <ol className="relative ms-2 space-y-4 border-s border-slate-200 ps-5">
            {history.map((entry, index) => {
              const cfg = COMPLAINT_STATUS_CONFIG[entry.status];
              return (
                <li key={`${entry.status}-${index}`} className="relative">
                  <span
                    aria-hidden="true"
                    className={`absolute top-1 -start-[25px] h-2.5 w-2.5 rounded-full ring-4 ring-white ${cfg.dotClass}`}
                  />
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[11px] font-medium ${cfg.badgeClass}`}
                    >
                      {cfg.label}
                    </span>
                    <span className="text-[11px] text-slate-500 tabular-nums">
                      {entry.timestamp}
                    </span>
                  </div>
                </li>
              );
            })}
          </ol>
        </div>
      )}
    </Modal>
  );
}

