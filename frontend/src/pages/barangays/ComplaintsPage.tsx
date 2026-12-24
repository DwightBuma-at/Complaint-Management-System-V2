import { Clock, Eye, Search } from 'lucide-react';
import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router';
import { ComplaintTimelineModal } from '../../components/modals/ComplaintTimelineModal';
import { ComplaintViewModal } from '../../components/modals/ComplaintViewModal';
import { RejectComplaintModal } from '../../components/modals/RejectComplaintModal';
import { ActionDropdown } from '../../components/ui/ActionDropdown';
import { useComplaints } from '../../hooks/useComplaints';
import { MainLayout } from '../../layouts/MainLayout';
import {
  ALL_COMPLAINT_ACTIONS,
  COMPLAINT_NEXT_ACTIONS,
  COMPLAINT_STATUS_CONFIG,
  type ComplaintStatus,
} from '../../types/complaint';

const PAGE_SIZE = 10;

export function ComplaintsPage() {
  const { complaints, updateComplaintStatus, rejectComplaint } =
    useComplaints();
  const [searchParams, setSearchParams] = useSearchParams();
  const [searchQuery, setSearchQuery] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedComplaintId, setSelectedComplaintId] = useState<string | null>(
    null
  );
  const [rejectingComplaintId, setRejectingComplaintId] = useState<
    string | null
  >(null);
  const [timelineId, setTimelineId] = useState<string | null>(null);

  const timelineComplaint = useMemo(
    () => complaints.find((item) => item.id === timelineId) ?? null,
    [complaints, timelineId]
  );

  const activeViewId = selectedComplaintId ?? searchParams.get('view');

  const selectedComplaint = useMemo(
    () => complaints.find((item) => item.id === activeViewId) ?? null,
    [complaints, activeViewId]
  );

  function handleCloseViewModal() {
    setSelectedComplaintId(null);
    if (searchParams.has('view')) {
      const nextParams = new URLSearchParams(searchParams);
      nextParams.delete('view');
      setSearchParams(nextParams, { replace: true });
    }
  }

  const rejectingComplaint = useMemo(
    () => complaints.find((item) => item.id === rejectingComplaintId) ?? null,
    [complaints, rejectingComplaintId]
  );

  const stats = useMemo(() => {
    let pending = 0;
    let underReview = 0;
    let inProgress = 0;
    let resolved = 0;

    for (const item of complaints) {
      if (item.status === 'PENDING') pending += 1;
      else if (item.status === 'UNDER_REVIEW') underReview += 1;
      else if (item.status === 'IN_PROGRESS') inProgress += 1;
      else if (item.status === 'RESOLVED') resolved += 1;
    }

    return {
      total: complaints.length,
      pending,
      underReview,
      inProgress,
      resolved,
    };
  }, [complaints]);

  const filteredComplaints = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return complaints.filter((item) => {
      return (
        !query ||
        item.id.toLowerCase().includes(query) ||
        item.residentName.toLowerCase().includes(query) ||
        item.barangay.toLowerCase().includes(query) ||
        item.complaintType.toLowerCase().includes(query)
      );
    });
  }, [complaints, searchQuery]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredComplaints.length / PAGE_SIZE)
  );
  const safePage = Math.min(currentPage, totalPages);
  const startIndex = (safePage - 1) * PAGE_SIZE;
  const paginatedComplaints = filteredComplaints.slice(
    startIndex,
    startIndex + PAGE_SIZE
  );
  const showingFrom = filteredComplaints.length === 0 ? 0 : startIndex + 1;
  const showingTo = Math.min(
    startIndex + PAGE_SIZE,
    filteredComplaints.length
  );

  function handleActionSelect(id: string, nextStatus: ComplaintStatus) {
    if (nextStatus === 'REJECTED') {
      setRejectingComplaintId(id);
      return;
    }
    updateComplaintStatus(id, nextStatus);
  }

  return (
    <MainLayout title="Complaints">
      <div className="flex flex-1 flex-col gap-4">
        {/* Compact 4-card summary row */}
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          <div className="rounded-lg border border-slate-200/90 bg-white px-4 py-3">
            <p className="text-xs font-medium text-slate-500">
              Total Complaints
            </p>
            <p className="mt-1 text-xl font-bold tracking-tight text-slate-950 tabular-nums">
              {stats.total}
            </p>
          </div>

          <div className="rounded-lg border border-amber-200/80 bg-[#fffaf0] px-4 py-3">
            <p className="text-xs font-medium text-slate-600">Pending</p>
            <p className="mt-1 text-xl font-bold tracking-tight text-amber-600 tabular-nums">
              {stats.pending}
            </p>
          </div>

          <div className="rounded-lg border border-blue-200/80 bg-[#f0f6ff] px-4 py-3">
            <p className="text-xs font-medium text-slate-600">Under Review</p>
            <p className="mt-1 text-xl font-bold tracking-tight text-[#1449a8] tabular-nums">
              {stats.underReview}
            </p>
          </div>

          <div className="rounded-lg border border-emerald-200/80 bg-[#f3faf6] px-4 py-3">
            <p className="text-xs font-medium text-slate-600">
              In Progress / Resolved
            </p>
            <p className="mt-1 text-xl font-bold tracking-tight tabular-nums">
              <span className="text-violet-600">{stats.inProgress}</span>
              <span className="mx-1 text-slate-300">/</span>
              <span className="text-emerald-600">{stats.resolved}</span>
            </p>
          </div>
        </div>

        {/* Main Complaints table card */}
        <section className="flex flex-1 flex-col overflow-hidden rounded-lg border border-slate-200/90 bg-white">
          {/* Search toolbar */}
          <div className="border-b border-slate-200/80 px-4 py-3 sm:px-5">
            <div className="relative w-full sm:max-w-xs">
              <Search
                aria-hidden="true"
                className="pointer-events-none absolute top-1/2 start-3 h-3.5 w-3.5 -translate-y-1/2 text-slate-400"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(event) => {
                  setSearchQuery(event.target.value);
                  setCurrentPage(1);
                }}
                placeholder="Search ID, resident, barangay, or type..."
                aria-label="Search complaints"
                className="block h-9 w-full rounded-md border border-slate-300 bg-white ps-8.5 pe-3 text-[13px] text-slate-900 placeholder:text-slate-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1449a8]"
              />
            </div>
          </div>

          {/* Mobile card list */}
          <div className="flex-1 divide-y divide-slate-200/80 md:hidden">
            {paginatedComplaints.length === 0 ? (
              <p className="px-4 py-12 text-center text-sm text-slate-500">
                No complaints found.
              </p>
            ) : (
              paginatedComplaints.map((complaint) => {
                const statusConfig = COMPLAINT_STATUS_CONFIG[complaint.status];
                return (
                  <div key={complaint.id} className="space-y-2.5 p-4 text-xs">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-sm font-semibold text-slate-950 tabular-nums">
                        {complaint.id}
                      </span>
                      <div className="inline-flex items-center gap-1.5">
                        <span
                          className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium ${statusConfig.badgeClass}`}
                        >
                          <span
                            aria-hidden="true"
                            className={`h-1.5 w-1.5 shrink-0 rounded-full ${statusConfig.dotClass}`}
                          />
                          {statusConfig.label}
                        </span>
                        {complaint.status === 'RESOLVED' && (
                          <button
                            type="button"
                            onClick={() => setTimelineId(complaint.id)}
                            title="View process timeline"
                            aria-label={`View process timeline for ${complaint.id}`}
                            className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-slate-200 bg-white text-slate-500 transition hover:border-[#1449a8] hover:text-[#1449a8]"
                          >
                            <Clock aria-hidden="true" className="h-3.5 w-3.5" />
                          </button>
                        )}
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2 text-slate-700">
                      <div className="min-w-0">
                        <p className="text-[11px] text-slate-400">Resident</p>
                        <p className="truncate font-medium text-slate-900">
                          {complaint.residentName}
                        </p>
                      </div>
                      <div className="min-w-0">
                        <p className="text-[11px] text-slate-400">District</p>
                        <p className="truncate font-medium text-slate-900">
                          {complaint.barangay}
                        </p>
                      </div>
                      <div className="min-w-0">
                        <p className="text-[11px] text-slate-400">Type</p>
                        <p className="truncate font-medium text-slate-900">
                          {complaint.complaintType}
                        </p>
                      </div>
                      <div className="min-w-0">
                        <p className="text-[11px] text-slate-400">Timestamp</p>
                        <p className="truncate text-slate-600 tabular-nums">
                          {complaint.timestamp}
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => setSelectedComplaintId(complaint.id)}
                        className="inline-flex h-8 items-center gap-1.5 rounded-md border border-slate-300 bg-white px-2.5 text-xs font-medium text-slate-800 transition hover:border-[#1449a8] hover:text-[#1449a8] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1449a8]"
                      >
                        <Eye aria-hidden="true" className="h-3.5 w-3.5" />
                        <span>View Details</span>
                      </button>

                      <ActionDropdown
                        actions={ALL_COMPLAINT_ACTIONS}
                        allowedStatuses={COMPLAINT_NEXT_ACTIONS[
                          complaint.status
                        ].map((action) => action.nextStatus)}
                        ariaLabel={`Actions for ${complaint.residentName}`}
                        onSelect={(nextStatus) =>
                          handleActionSelect(complaint.id, nextStatus)
                        }
                      />
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {/* Desktop & tablet table */}
          <div className="hidden flex-1 overflow-x-auto md:block">
            <table className="min-w-full divide-y divide-slate-200/80 text-left text-[13px]">
              <thead className="bg-slate-50/70 text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
                <tr className="divide-x divide-slate-200/80">
                  <th scope="col" className="px-5 py-2.5">
                    Complaint ID
                  </th>
                  <th scope="col" className="px-5 py-2.5">
                    Timestamp
                  </th>
                  <th scope="col" className="px-5 py-2.5">
                    Resident
                  </th>
                  <th scope="col" className="px-5 py-2.5">
                    District
                  </th>
                  <th scope="col" className="px-5 py-2.5">
                    Complaint Type
                  </th>
                  <th scope="col" className="px-5 py-2.5">
                    Details / View
                  </th>
                  <th scope="col" className="w-40 px-5 py-2.5">
                    Status
                  </th>
                  <th scope="col" className="w-32 px-5 py-2.5">
                    Actions
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-200/80 bg-white">
                {paginatedComplaints.length === 0 ? (
                  <tr>
                    <td
                      colSpan={8}
                      className="px-5 py-12 text-center text-sm text-slate-500"
                    >
                      No complaints found.
                    </td>
                  </tr>
                ) : (
                  paginatedComplaints.map((complaint) => {
                    const statusConfig =
                      COMPLAINT_STATUS_CONFIG[complaint.status];

                    return (
                      <tr
                        key={complaint.id}
                        className="divide-x divide-slate-200/80 transition hover:bg-slate-50/80"
                      >
                        <td className="px-5 py-3.5 font-semibold whitespace-nowrap text-black tabular-nums">
                          {complaint.id}
                        </td>
                        <td className="px-5 py-3.5 whitespace-nowrap text-black tabular-nums">
                          {complaint.timestamp}
                        </td>
                        <td className="px-5 py-3.5 font-medium whitespace-nowrap text-black">
                          {complaint.residentName}
                        </td>
                        <td className="px-5 py-3.5 whitespace-nowrap text-black">
                          {complaint.barangay}
                        </td>
                        <td className="px-5 py-3.5 whitespace-nowrap text-black">
                          {complaint.complaintType}
                        </td>
                        <td className="px-5 py-3.5 whitespace-nowrap">
                          <button
                            type="button"
                            onClick={() => setSelectedComplaintId(complaint.id)}
                            className="inline-flex h-8 items-center gap-1.5 rounded-md border border-slate-300 bg-white px-2.5 text-xs font-medium text-slate-800 transition hover:border-[#1449a8] hover:text-[#1449a8] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1449a8]"
                          >
                            <Eye aria-hidden="true" className="h-3.5 w-3.5" />
                            <span>View Details</span>
                          </button>
                        </td>
                        <td className="px-5 py-3.5 whitespace-nowrap">
                          <div className="inline-flex items-center gap-1.5">
                            <span
                              className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium ${statusConfig.badgeClass}`}
                            >
                              <span
                                aria-hidden="true"
                                className={`h-1.5 w-1.5 shrink-0 rounded-full ${statusConfig.dotClass}`}
                              />
                              {statusConfig.label}
                            </span>
                            {complaint.status === 'RESOLVED' && (
                              <button
                                type="button"
                                onClick={() => setTimelineId(complaint.id)}
                                title="View process timeline"
                                aria-label={`View process timeline for ${complaint.id}`}
                                className="inline-flex h-6 w-6 items-center justify-center rounded-md border border-slate-200 bg-white text-slate-500 transition hover:border-[#1449a8] hover:text-[#1449a8]"
                              >
                                <Clock
                                  aria-hidden="true"
                                  className="h-3.5 w-3.5"
                                />
                              </button>
                            )}
                          </div>
                        </td>
                        <td className="px-5 py-3.5 whitespace-nowrap">
                          <ActionDropdown
                            actions={ALL_COMPLAINT_ACTIONS}
                            allowedStatuses={COMPLAINT_NEXT_ACTIONS[
                              complaint.status
                            ].map((action) => action.nextStatus)}
                            ariaLabel={`Actions for ${complaint.residentName}`}
                            onSelect={(nextStatus) =>
                              handleActionSelect(complaint.id, nextStatus)
                            }
                          />
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination bar aligned at the bottom */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200/80 bg-white px-4 py-3 text-xs text-slate-500 sm:px-5">
            <span className="tabular-nums">
              Showing {showingFrom} to {showingTo} of{' '}
              {filteredComplaints.length} complaints
            </span>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setCurrentPage((prev) => Math.max(1, prev - 1))}
                disabled={safePage <= 1}
                className="inline-flex h-8 items-center rounded-md border border-slate-300 bg-white px-2.5 font-medium text-slate-700 transition hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1449a8] disabled:cursor-not-allowed disabled:opacity-45"
              >
                Previous
              </button>

              <span className="inline-flex h-8 min-w-8 items-center justify-center rounded-md bg-[#eef3fb] px-2 font-semibold text-[#1449a8] tabular-nums">
                {safePage}
              </span>

              <button
                type="button"
                onClick={() =>
                  setCurrentPage((prev) => Math.min(totalPages, prev + 1))
                }
                disabled={safePage >= totalPages}
                className="inline-flex h-8 items-center rounded-md border border-slate-300 bg-white px-2.5 font-medium text-slate-700 transition hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1449a8] disabled:cursor-not-allowed disabled:opacity-45"
              >
                Next
              </button>
            </div>
          </div>
        </section>
      </div>

      <ComplaintViewModal
        complaint={selectedComplaint}
        onClose={handleCloseViewModal}
      />

      <ComplaintTimelineModal
        complaint={timelineComplaint}
        onClose={() => setTimelineId(null)}
      />

      <RejectComplaintModal
        complaint={rejectingComplaint}
        onClose={() => setRejectingComplaintId(null)}
        onConfirm={rejectComplaint}
      />
    </MainLayout>
  );
}
