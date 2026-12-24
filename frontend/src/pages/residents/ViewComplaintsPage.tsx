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
    return complaints.filter((item) => {
      if (item.status === 'RESOLVED' || item.status === 'REJECTED') {
        return false;
      }
      if (!residentName) return true;
      return item.residentName.trim().toLowerCase() === residentName;
    });
  }, [complaints, user?.name]);

  const selectedComplaint = useMemo(
    () => myComplaints.find((item) => item.id === selectedId) ?? null,
    [myComplaints, selectedId]
  );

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
      <div className="flex flex-1 flex-col">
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
                placeholder="Search ID, barangay, or type..."
                aria-label="Search my complaints"
                className="block h-9 w-full rounded-md border border-slate-300 bg-white ps-8.5 pe-3 text-[13px] text-slate-900 placeholder:text-slate-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1449a8]"
              />
            </div>
          </div>

          {/* Mobile card list */}
          <div className="flex-1 divide-y divide-slate-200/80 md:hidden">
            {paginated.length === 0 ? (
              <p className="px-4 py-12 text-center text-sm text-slate-500">
                No active complaints found.
              </p>
            ) : (
              paginated.map((item) => {
                const statusConfig = COMPLAINT_STATUS_CONFIG[item.status];
                return (
                  <div key={item.id} className="space-y-2.5 p-4 text-xs">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-sm font-semibold text-slate-950 tabular-nums">
                        {item.id}
                      </span>
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium ${statusConfig.badgeClass}`}
                      >
                        <span
                          aria-hidden="true"
                          className={`h-1.5 w-1.5 shrink-0 rounded-full ${statusConfig.dotClass}`}
                        />
                        {statusConfig.label}
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-2 text-slate-700">
                      <div className="min-w-0">
                        <p className="text-[11px] text-slate-400">Type</p>
                        <p className="truncate font-medium text-slate-900">
                          {item.complaintType}
                        </p>
                      </div>
                      <div className="min-w-0">
                        <p className="text-[11px] text-slate-400">District</p>
                        <p className="truncate font-medium text-slate-900">
                          {item.barangay}
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                      <span className="text-[11px] text-slate-500 tabular-nums">
                        {item.timestamp}
                      </span>
                      <button
                        type="button"
                        onClick={() => setSelectedId(item.id)}
                        className="inline-flex h-8 items-center gap-1.5 rounded-md border border-slate-300 bg-white px-2.5 text-xs font-medium text-slate-800 transition hover:border-[#1449a8] hover:text-[#1449a8] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1449a8]"
                      >
                        <Eye aria-hidden="true" className="h-3.5 w-3.5" />
                        <span>View Details</span>
                      </button>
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
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200/80 bg-white px-4 py-3 text-xs text-slate-500 sm:px-5">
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
