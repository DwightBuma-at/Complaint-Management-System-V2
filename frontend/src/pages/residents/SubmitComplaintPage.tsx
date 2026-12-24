import {
  AlertCircle,
  CheckCircle2,
  ImagePlus,
  Send,
  X,
} from 'lucide-react';
import { useRef, useState, type ChangeEvent, type FormEvent } from 'react';
import { useNavigate } from 'react-router';
import { Modal } from '../../components/modals/Modal';
import { Button } from '../../components/ui/Button';
import { useAuth } from '../../hooks/useAuth';
import { useComplaints } from '../../hooks/useComplaints';
import { MainLayout } from '../../layouts/MainLayout';
import { getApiErrorMessage } from '../../services/api';
import { MAX_COMPLAINT_PHOTOS } from '../../types/complaint';

const COMPLAINT_TYPES = [
  'Drainage & Flooding',
  'Street Lighting',
  'Waste Management',
  'Noise Disturbance',
  'Illegal Parking',
  'Road Repair',
  'Other',
];

export function SubmitComplaintPage() {
  const { user } = useAuth();
  const { addComplaint } = useComplaints();
  const navigate = useNavigate();

  const [complaintType, setComplaintType] = useState('');
  const [customComplaintType, setCustomComplaintType] = useState('');
  const [description, setDescription] = useState('');
  const [photos, setPhotos] = useState<string[]>([]);
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittedId, setSubmittedId] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const barangay = String(user?.metadata?.barangay ?? '');

  function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    const files = Array.from(event.target.files ?? []);
    if (files.length === 0) return;

    const remainingSlots = MAX_COMPLAINT_PHOTOS - photos.length;
    if (remainingSlots <= 0) {
      setError(`You can upload up to ${MAX_COMPLAINT_PHOTOS} photos only.`);
      event.target.value = '';
      return;
    }

    const selected = files.slice(0, remainingSlots);
    setError('');

    for (const file of selected) {
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === 'string') {
          setPhotos((prev) =>
            prev.length < MAX_COMPLAINT_PHOTOS
              ? [...prev, reader.result as string]
              : prev
          );
        }
      };
      reader.readAsDataURL(file);
    }

    event.target.value = '';
  }

  function handleRemovePhoto(index: number) {
    setPhotos((prev) => prev.filter((_, idx) => idx !== index));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError('');

    if (!complaintType) {
      setError('Please choose a complaint category.');
      return;
    }

    const resolvedComplaintType =
      complaintType === 'Other' ? customComplaintType.trim() : complaintType;

    if (complaintType === 'Other' && !resolvedComplaintType) {
      setError('Please specify the complaint type.');
      return;
    }

    if (!description.trim()) {
      setError('Enter a description of your complaint.');
      return;
    }

    setIsSubmitting(true);
    try {
      const [created] = await Promise.all([
        addComplaint({
          residentName: user?.name ?? 'Resident',
          barangay,
          complaintType: resolvedComplaintType,
          description,
          images: photos,
        }),
        new Promise((resolve) => window.setTimeout(resolve, 550)),
      ]);
      setComplaintType('');
      setCustomComplaintType('');
      setDescription('');
      setPhotos([]);
      setSubmittedId(created.id);
    } catch (err) {
      setError(
        getApiErrorMessage(err, 'Unable to submit complaint. Please try again.')
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <MainLayout title="Submit a Complaint" portalLabel="Resident Portal">
      <div className="mx-auto w-full max-w-3xl">
        <section className="overflow-hidden rounded-lg border border-slate-200/90 bg-white">
          <div className="border-b border-slate-200/80 px-4 py-3.5 sm:px-5">
            <h2 className="text-sm font-semibold text-slate-950">
              File a District Complaint
            </h2>
            <p className="text-xs text-slate-500">
              Provide accurate details and attach up to {MAX_COMPLAINT_PHOTOS}{' '}
              photos as evidence.
            </p>
          </div>

          <form onSubmit={handleSubmit} noValidate>
            <div className="space-y-4 p-4 sm:p-5">
              {error && (
                <div
                  role="alert"
                  className="flex items-center gap-2 rounded-md border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-red-800"
                >
                  <AlertCircle aria-hidden="true" className="h-4 w-4 shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <label
                    htmlFor="resident-barangay"
                    className="block text-xs font-medium text-slate-700"
                  >
                    District
                  </label>
                  <input
                    id="resident-barangay"
                    type="text"
                    value={barangay}
                    disabled
                    className="block h-9 w-full cursor-not-allowed rounded-md border border-slate-200 bg-slate-100 px-3 text-sm font-medium text-slate-600 select-none"
                  />
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="complaint-type"
                    className="block text-xs font-medium text-slate-700"
                  >
                    Complaint Type <span className="text-[#1449a8]">*</span>
                  </label>
                  <select
                    id="complaint-type"
                    value={complaintType}
                    onChange={(event) => {
                      const next = event.target.value;
                      setComplaintType(next);
                      if (next !== 'Other') setCustomComplaintType('');
                      if (error) setError('');
                    }}
                    className="block h-9 w-full rounded-md border border-slate-300 bg-white px-3 text-sm text-slate-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1449a8]"
                  >
                    <option value="">Choose a category</option>
                    {COMPLAINT_TYPES.map((type) => (
                      <option key={type} value={type}>
                        {type}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {complaintType === 'Other' && (
                <div className="space-y-1.5">
                  <label
                    htmlFor="custom-complaint-type"
                    className="block text-xs font-medium text-slate-700"
                  >
                    Specify Complaint Type{' '}
                    <span className="text-[#1449a8]">*</span>
                  </label>
                  <input
                    id="custom-complaint-type"
                    type="text"
                    value={customComplaintType}
                    onChange={(event) => {
                      setCustomComplaintType(event.target.value);
                      if (error) setError('');
                    }}
                    placeholder="Type the kind of complaint (e.g., Stray Animals, Water Supply)..."
                    className="block h-9 w-full rounded-md border border-slate-300 bg-white px-3 text-sm text-slate-950 placeholder:text-slate-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1449a8]"
                  />
                </div>
              )}

              <div className="space-y-1.5">
                <label
                  htmlFor="complaint-description"
                  className="block text-xs font-medium text-slate-700"
                >
                  Description <span className="text-[#1449a8]">*</span>
                </label>
                <textarea
                  id="complaint-description"
                  rows={5}
                  value={description}
                  onChange={(event) => {
                    setDescription(event.target.value);
                    if (error) setError('');
                  }}
                  placeholder="Describe the issue, exact location/purok, and when it started..."
                  className="block w-full rounded-md border border-slate-300 bg-white p-3 text-sm text-slate-950 placeholder:text-slate-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1449a8]"
                />
              </div>

              {/* Photo uploader (max 3) */}
              <div className="space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-1">
                  <label
                    htmlFor="complaint-photos"
                    className="text-xs font-medium text-slate-700"
                  >
                    Attach Photos (optional, max {MAX_COMPLAINT_PHOTOS})
                  </label>
                  <span className="text-xs font-medium text-slate-500 tabular-nums">
                    {photos.length} / {MAX_COMPLAINT_PHOTOS} uploaded
                  </span>
                </div>

                <input
                  ref={fileInputRef}
                  id="complaint-photos"
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={handleFileChange}
                  className="sr-only"
                />

                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                  {photos.map((src, index) => (
                    <div
                      key={index}
                      className="relative h-28 overflow-hidden rounded-lg border border-slate-200 bg-slate-50"
                    >
                      <img
                        src={src}
                        alt={`Uploaded evidence ${index + 1}`}
                        className="h-full w-full object-cover"
                      />
                      <button
                        type="button"
                        onClick={() => handleRemovePhoto(index)}
                        aria-label={`Remove photo ${index + 1}`}
                        className="absolute top-1.5 end-1.5 inline-flex h-6 w-6 items-center justify-center rounded-full bg-slate-900/80 text-white hover:bg-red-600"
                      >
                        <X aria-hidden="true" className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ))}

                  {photos.length < MAX_COMPLAINT_PHOTOS && (
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="flex h-28 flex-col items-center justify-center gap-1.5 rounded-lg border border-dashed border-slate-300 bg-slate-50/70 text-xs font-medium text-slate-600 transition hover:border-[#1449a8] hover:text-[#1449a8] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1449a8]"
                    >
                      <ImagePlus aria-hidden="true" className="h-5 w-5" />
                      <span>Add photo</span>
                    </button>
                  )}
                </div>
              </div>
            </div>

            <div className="flex items-center justify-end border-t border-slate-200/80 bg-slate-50/70 px-4 py-3 sm:px-5">
              <Button
                type="submit"
                isLoading={isSubmitting}
                className="min-h-9 w-full rounded-md px-4 py-1.5 text-xs font-semibold sm:w-auto"
              >
                {!isSubmitting && (
                  <Send aria-hidden="true" className="h-3.5 w-3.5" />
                )}
                <span>
                  {isSubmitting ? 'Submitting...' : 'Submit Complaint'}
                </span>
              </Button>
            </div>
          </form>
        </section>
      </div>

      {/* Submission Success Modal */}
      <Modal
        isOpen={Boolean(submittedId)}
        title="Complaint Submitted"
        onClose={() => setSubmittedId(null)}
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
                Reference ID: {submittedId}
              </p>
              <p className="text-xs text-slate-600">
                Your complaint has been submitted as{' '}
                <span className="font-medium text-slate-900">Pending</span>. You
                can track its status in Report Logs.
              </p>
            </div>
          </div>

          <div className="-mx-5 -mb-4 flex items-center justify-end gap-2 border-t border-slate-200/90 bg-slate-50/80 px-5 py-3">
            <Button
              variant="secondary"
              onClick={() => setSubmittedId(null)}
              className="min-h-9 rounded-md border-slate-300 px-3.5 py-1.5 text-xs font-medium"
            >
              Close
            </Button>
            <Button
              type="button"
              onClick={() => {
                setSubmittedId(null);
                navigate('/residents/complaints');
              }}
              className="min-h-9 rounded-md px-4 py-1.5 text-xs font-medium"
            >
              View My Complaints
            </Button>
          </div>
        </div>
      </Modal>
    </MainLayout>
  );
}
