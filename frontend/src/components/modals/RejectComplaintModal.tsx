import { AlertCircle, CheckCircle2 } from 'lucide-react';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import type { Complaint } from '../../types/complaint';
import { Button } from '../ui/Button';
import { Modal } from './Modal';

interface RejectComplaintModalProps {
  complaint: Complaint | null;
  onClose: () => void;
  onConfirm: (id: string, reason: string) => void;
}

export function RejectComplaintModal({
  complaint,
  onClose,
  onConfirm,
}: RejectComplaintModalProps) {
  const [reason, setReason] = useState('');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [rejectedSummary, setRejectedSummary] = useState<{
    id: string;
    residentName: string;
  } | null>(null);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  const isOpen = Boolean(complaint) || Boolean(rejectedSummary);
  if (!isOpen) return null;

  function handleClose() {
    if (isSubmitting) return;
    setReason('');
    setError('');
    setRejectedSummary(null);
    onClose();
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!complaint) return;

    const trimmed = reason.trim();
    if (!trimmed) {
      setError('Enter the reason why this complaint is being rejected.');
      return;
    }

    setError('');
    setIsSubmitting(true);

    const summary = {
      id: complaint.id,
      residentName: complaint.residentName,
    };

    timerRef.current = window.setTimeout(() => {
      onConfirm(complaint.id, trimmed);
      setIsSubmitting(false);
      setReason('');
      setRejectedSummary(summary);
    }, 600);
  }

  if (rejectedSummary) {
    return (
      <Modal
        isOpen
        title="Complaint Rejected"
        onClose={handleClose}
        maxWidthClass="max-w-sm"
      >
        <div className="space-y-5">
          <div className="flex flex-col items-center gap-2.5 py-2 text-center">
            <CheckCircle2
              aria-hidden="true"
              className="h-10 w-10 text-emerald-600"
              strokeWidth={1.75}
            />
            <div className="space-y-1">
              <p className="text-sm font-semibold text-slate-950">
                {rejectedSummary.id} has been rejected
              </p>
              <p className="text-xs text-slate-600">
                {rejectedSummary.residentName}&apos;s complaint was moved to{' '}
                <span className="font-medium text-slate-900">Report Logs</span>.
              </p>
            </div>
          </div>

          <div className="-mx-5 -mb-4 flex items-center justify-end border-t border-slate-200/90 bg-slate-50/80 px-5 py-3">
            <Button
              type="button"
              onClick={handleClose}
              className="min-h-9 rounded-md px-4 py-1.5 text-xs font-medium"
            >
              Done
            </Button>
          </div>
        </div>
      </Modal>
    );
  }

  if (!complaint) return null;

  return (
    <Modal
      isOpen
      title={`Reject Complaint — ${complaint.id}`}
      onClose={handleClose}
      maxWidthClass="max-w-lg"
    >
      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <p className="text-sm text-slate-600">
          Provide a clear reason for rejecting{' '}
          <span className="font-semibold text-slate-950">{complaint.id}</span> (
          {complaint.residentName}). This complaint will be moved to{' '}
          <span className="font-medium text-slate-900">Report Logs</span>.
        </p>

        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center justify-between gap-1.5">
            <label
              htmlFor="rejection-reason"
              className="text-sm font-medium text-slate-800"
            >
              Reason for rejection <span className="text-red-600">*</span>
            </label>
            {error && (
              <span className="inline-flex items-center gap-1 text-xs font-medium text-red-700">
                <AlertCircle aria-hidden="true" className="h-3.5 w-3.5" />
                {error}
              </span>
            )}
          </div>

          <textarea
            id="rejection-reason"
            rows={4}
            disabled={isSubmitting}
            value={reason}
            onChange={(event) => {
              setReason(event.target.value);
              if (error) setError('');
            }}
            placeholder="Explain why this complaint is rejected..."
            className={`block w-full rounded-md border bg-white p-3 text-sm text-slate-900 placeholder:text-slate-400 focus-visible:outline-2 focus-visible:outline-offset-2 disabled:opacity-60 ${
              error
                ? 'border-red-600 focus-visible:outline-red-600'
                : 'border-slate-300 focus-visible:border-[#1449a8] focus-visible:outline-[#1449a8]'
            }`}
          />
        </div>

        <div className="-mx-5 -mb-4 flex items-center justify-end gap-2 border-t border-slate-200/90 bg-slate-50/80 px-5 py-3">
          <Button
            variant="secondary"
            onClick={handleClose}
            disabled={isSubmitting}
            className="min-h-9 rounded-md border-slate-300 px-3.5 py-1.5 text-xs font-medium"
          >
            Cancel
          </Button>
          <Button
            type="submit"
            isLoading={isSubmitting}
            className="min-h-9 rounded-md bg-red-600 px-3.5 py-1.5 text-xs font-medium hover:bg-red-700 active:bg-red-800 focus-visible:outline-red-600"
          >
            {isSubmitting ? 'Rejecting...' : 'Reject Complaint'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
