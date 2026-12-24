import {
  Calendar,
  ChevronLeft,
  ChevronRight,
  Image as ImageIcon,
  MapPin,
  Tag,
  User,
} from 'lucide-react';
import { useState } from 'react';
import {
  COMPLAINT_STATUS_CONFIG,
  MAX_COMPLAINT_PHOTOS,
  type Complaint,
} from '../../types/complaint';
import { Modal } from './Modal';

interface ComplaintViewModalProps {
  complaint: Complaint | null;
  onClose: () => void;
}

function ComplaintViewModalBody({ complaint }: { complaint: Complaint }) {
  const [photoIndex, setPhotoIndex] = useState(0);

  const photos = (complaint.images ?? []).slice(0, MAX_COMPLAINT_PHOTOS);
  const safeIndex = Math.min(photoIndex, Math.max(photos.length - 1, 0));
  const currentPhoto = photos[safeIndex];

  function handlePrevPhoto() {
    setPhotoIndex((prev) => (prev > 0 ? prev - 1 : photos.length - 1));
  }

  function handleNextPhoto() {
    setPhotoIndex((prev) => (prev < photos.length - 1 ? prev + 1 : 0));
  }

  return (
    <div className="grid gap-5 lg:grid-cols-12">
      {/* Left column: Metadata + Description */}
      <div className="flex flex-col space-y-4 lg:col-span-6">
        <div className="grid gap-x-6 gap-y-3.5 rounded-lg border border-slate-200 bg-slate-50/70 p-4 text-sm sm:grid-cols-2">
          <div className="flex items-start gap-2.5">
            <User
              aria-hidden="true"
              className="mt-0.5 h-4 w-4 shrink-0 text-slate-500"
            />
            <div className="min-w-0">
              <p className="text-xs text-slate-500">Name of Resident</p>
              <p className="font-medium break-words text-slate-950">
                {complaint.residentName}
              </p>
            </div>
          </div>

          <div className="flex items-start gap-2.5">
            <MapPin
              aria-hidden="true"
              className="mt-0.5 h-4 w-4 shrink-0 text-slate-500"
            />
            <div className="min-w-0">
              <p className="text-xs text-slate-500">District</p>
              <p className="font-medium break-words text-slate-950">
                {complaint.barangay}
              </p>
            </div>
          </div>

          <div className="flex items-start gap-2.5">
            <Tag
              aria-hidden="true"
              className="mt-0.5 h-4 w-4 shrink-0 text-slate-500"
            />
            <div className="min-w-0">
              <p className="text-xs text-slate-500">Complaint Type</p>
              <p className="font-medium break-words text-slate-950">
                {complaint.complaintType}
              </p>
            </div>
          </div>

          <div className="flex items-start gap-2.5">
            <Calendar
              aria-hidden="true"
              className="mt-0.5 h-4 w-4 shrink-0 text-slate-500"
            />
            <div className="min-w-0">
              <p className="text-xs text-slate-500">Timestamp</p>
              <p className="font-medium break-words text-slate-950 tabular-nums">
                {complaint.timestamp}
              </p>
            </div>
          </div>
        </div>

        <div className="flex flex-1 flex-col space-y-1.5">
          <h3 className="text-xs font-semibold tracking-wide text-slate-500 uppercase">
            Description
          </h3>
          <p className="min-h-[120px] flex-1 rounded-lg border border-slate-200 bg-white p-4 text-sm leading-relaxed break-words text-slate-900 sm:min-h-[180px] lg:min-h-[240px]">
            {complaint.description}
          </p>
        </div>

        {complaint.rejectionReason && (
          <div className="space-y-1.5">
            <h3 className="text-xs font-semibold tracking-wide text-red-700 uppercase">
              Rejection Reason
            </h3>
            <p className="rounded-lg border border-red-200 bg-red-50/70 p-3.5 text-sm leading-relaxed text-red-900">
              {complaint.rejectionReason}
            </p>
          </div>
        )}
      </div>

      {/* Right column: Attached photos (max 3) with Prev / Next */}
      <div className="flex flex-col space-y-2 lg:col-span-6">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-semibold tracking-wide text-slate-500 uppercase">
            Attached Photos
          </h3>
          <span className="text-xs font-medium text-slate-500 tabular-nums">
            {photos.length} / {MAX_COMPLAINT_PHOTOS} uploaded
          </span>
        </div>

        {currentPhoto ? (
          <div className="flex flex-1 flex-col overflow-hidden rounded-lg border border-slate-200 bg-slate-50">
            <div className="flex min-h-[220px] flex-1 items-center justify-center p-3 sm:min-h-[340px] sm:p-4 lg:min-h-[460px]">
              <img
                src={currentPhoto}
                alt={`Complaint evidence ${safeIndex + 1} of ${photos.length} submitted by ${complaint.residentName}`}
                className="max-h-[320px] w-full object-contain sm:max-h-[440px] lg:max-h-[540px]"
              />
            </div>

            <div className="flex items-center justify-between border-t border-slate-200 bg-white px-3 py-2">
              <button
                type="button"
                onClick={handlePrevPhoto}
                disabled={photos.length <= 1}
                className="inline-flex h-8 items-center gap-1 rounded-md border border-slate-300 bg-white px-2.5 text-xs font-medium text-slate-900 transition hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1449a8] disabled:cursor-not-allowed disabled:opacity-40"
              >
                <ChevronLeft aria-hidden="true" className="h-3.5 w-3.5" />
                <span>Previous</span>
              </button>

              <span className="text-xs font-medium text-slate-600 tabular-nums">
                Photo {safeIndex + 1} of {photos.length}
              </span>

              <button
                type="button"
                onClick={handleNextPhoto}
                disabled={photos.length <= 1}
                className="inline-flex h-8 items-center gap-1 rounded-md border border-slate-300 bg-white px-2.5 text-xs font-medium text-slate-900 transition hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1449a8] disabled:cursor-not-allowed disabled:opacity-40"
              >
                <span>Next</span>
                <ChevronRight aria-hidden="true" className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        ) : (
          <div className="flex min-h-[220px] flex-1 flex-col items-center justify-center gap-1.5 rounded-lg border border-dashed border-slate-300 bg-slate-50 px-4 py-10 text-center sm:min-h-[320px] lg:min-h-[460px]">
            <ImageIcon aria-hidden="true" className="h-6 w-6 text-slate-400" />
            <p className="text-sm font-medium text-slate-600">
              No photos attached
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

export function ComplaintViewModal({
  complaint,
  onClose,
}: ComplaintViewModalProps) {
  if (!complaint) return null;

  const statusConfig = COMPLAINT_STATUS_CONFIG[complaint.status];

  return (
    <Modal
      isOpen={Boolean(complaint)}
      title={`Complaint Details — ${complaint.id}`}
      headerBadge={
        <span
          className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-0.5 text-xs font-medium ${statusConfig.badgeClass}`}
        >
          <span
            aria-hidden="true"
            className={`h-1.5 w-1.5 rounded-full ${statusConfig.dotClass}`}
          />
          {statusConfig.label}
        </span>
      }
      onClose={onClose}
      maxWidthClass="max-w-6xl"
    >
      <ComplaintViewModalBody key={complaint.id} complaint={complaint} />
    </Modal>
  );
}
