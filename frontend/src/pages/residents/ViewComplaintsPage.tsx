import { Eye, Search } from 'lucide-react';
import { useMemo, useState } from 'react';
import { ComplaintViewModal } from '../../components/modals/ComplaintViewModal';
import { useAuth } from '../../hooks/useAuth';
import { useComplaints } from '../../hooks/useComplaints';
import { MainLayout } from '../../layouts/MainLayout';
import { COMPLAINT_STATUS_CONFIG } from '../../types/complaint';

const PAGE_SIZE = 10;

export function ViewComplaintsPage() {
  const { user } = useAuth();
  const { complaints } = useComplaints();
  const [searchQuery, setSearchQuery] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const myComplaints = useMemo(() => {
    const residentName = (user?.name ?? '').trim().toLowerCase();
    if (!residentName) return complaints;
    return complaints.filter(
      (item) => item.residentName.trim().toLowerCase() === residentName
    );
  }, [complaints, user?.name]);

  const selectedComplaint = useMemo(
    () => myComplaints.find((item) => item.id === selectedId) ?? null,
    [myComplaints, selectedId]
  );

  const stats = useMemo(() => {
    let pending = 0;
    let underReview = 0;
    let inProgress = 0;
    let resolved = 0;

    for (const item of myComplaints) {
      if (item.status === 'PENDING') pending += 1;
      else if (item.status === 'UNDER_REVIEW') underReview += 1;
      else if (item.status === 'IN_PROGRESS') inProgress += 1;
      else if (item.status === 'RESOLVED') resolved += 1;
    }

    return {
      total: myComplaints.length,
      pending,
      underReview,
      inProgress,
      resolved,
    };
  }, [myComplaints]);

  const filtered = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return myComplaints.filter((item) => {
      return (
        !query ||
        item.id.toLowerCase().includes(query) ||
        item.complaintType.toLowerCase().includes(query) ||
        item.barangay.toLowerCase().includes(query)
      );
    });
  }, [myComplaints, searchQuery]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(currentPage, totalPages);
  const startIndex = (safePage - 1) * PAGE_SIZE;
  const paginated = filtered.slice(startIndex, startIndex + PAGE_SIZE);
  const showingFrom = filtered.length === 0 ? 0 : startIndex + 1;
  const showingTo = Math.min(startIndex + PAGE_SIZE, filtered.length);

  return (
    <MainLayout title="View My Complaints" portalLabel="Resident Portal">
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

        <section className="flex flex-1 flex-col overflow-hidden rounded-lg border border-slate-200/90 bg-white">
          {/* Search toolbar */}
          <div className="border-b border-slate-200/80 px-5 py-3">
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
                placeholder="Search ID, barangay, or type..."
                aria-label="Search my complaints"
                className="block h-9 w-full rounded-md border border-slate-300 bg-white ps-8.5 pe-3 text-[13px] text-slate-900 placeholder:text-slate-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1449a8]"
              />
            </div>
          </div>

          {/* Table */}
          <div className="flex-1 overflow-x-auto">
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
                    Barangay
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
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-200/80 bg-white">
                {paginated.length === 0 ? (
                  <tr>
                    <td
                      colSpan={6}
                      className="px-5 py-12 text-center text-sm text-slate-500"
                    >
                      No active complaints found.
                    </td>
                  </tr>
                ) : (
                  paginated.map((item) => {
                    const statusConfig = COMPLAINT_STATUS_CONFIG[item.status];

                    return (
                      <tr
                        key={item.id}
                        className="divide-x divide-slate-200/80 transition hover:bg-slate-50/80"
                      >
                        <td className="px-5 py-3.5 font-semibold whitespace-nowrap text-black tabular-nums">
                          {item.id}
                        </td>
                        <td className="px-5 py-3.5 whitespace-nowrap text-black tabular-nums">
                          {item.timestamp}
                        </td>
                        <td className="px-5 py-3.5 whitespace-nowrap text-black">
                          {item.barangay}
                        </td>
                        <td className="px-5 py-3.5 whitespace-nowrap text-black">
                          {item.complaintType}
                        </td>
                        <td className="px-5 py-3.5 whitespace-nowrap">
                          <button
                            type="button"
                            onClick={() => setSelectedId(item.id)}
                            className="inline-flex h-8 items-center gap-1.5 rounded-md border border-slate-300 bg-white px-2.5 text-xs font-medium text-slate-800 transition hover:border-[#1449a8] hover:text-[#1449a8] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1449a8]"
                          >
                            <Eye aria-hidden="true" className="h-3.5 w-3.5" />
                            <span>View Details</span>
                          </button>
                        </td>
                        <td className="px-5 py-3.5 whitespace-nowrap">
                          <span
                            className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium ${statusConfig.badgeClass}`}
                          >
                            <span
                              aria-hidden="true"
                              className={`h-1.5 w-1.5 shrink-0 rounded-full ${statusConfig.dotClass}`}
                            />
                            {statusConfig.label}
                          </span>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200/80 bg-white px-5 py-3 text-xs text-slate-500">
            <span className="tabular-nums">
              Showing {showingFrom} to {showingTo} of {filtered.length}{' '}
              complaints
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
        onClose={() => setSelectedId(null)}
      />
    </MainLayout>
  );
}
