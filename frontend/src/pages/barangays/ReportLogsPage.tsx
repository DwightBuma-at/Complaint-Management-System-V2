import { Clock, Eye, FileDown, Search } from 'lucide-react';
import { useMemo, useState } from 'react';
import { ComplaintTimelineModal } from '../../components/modals/ComplaintTimelineModal';
import { ComplaintViewModal } from '../../components/modals/ComplaintViewModal';
import { ExportReportLogsModal } from '../../components/modals/ExportReportLogsModal';
import { useComplaints } from '../../hooks/useComplaints';
import { MainLayout } from '../../layouts/MainLayout';

const REPORT_LOG_STATUS_CONFIG = {
  RESOLVED: {
    label: 'Completed',
    dotClass: 'bg-emerald-600',
    badgeClass: 'border-emerald-200 bg-emerald-50 text-emerald-800',
  },
  REJECTED: {
    label: 'Rejected',
    dotClass: 'bg-red-600',
    badgeClass: 'border-red-200 bg-red-50 text-red-800',
  },
} as const;

const PAGE_SIZE = 10;

export function ReportLogsPage() {
  const { reportLogs } = useComplaints();
  const [searchQuery, setSearchQuery] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedLogId, setSelectedLogId] = useState<string | null>(null);
  const [timelineLogId, setTimelineLogId] = useState<string | null>(null);
  const [isExportModalOpen, setIsExportModalOpen] = useState(false);

  const selectedLog = useMemo(
    () => reportLogs.find((item) => item.id === selectedLogId) ?? null,
    [reportLogs, selectedLogId]
  );

  const timelineLog = useMemo(
    () => reportLogs.find((item) => item.id === timelineLogId) ?? null,
    [reportLogs, timelineLogId]
  );

  const filteredLogs = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return reportLogs.filter((item) => {
      return (
        !query ||
        item.id.toLowerCase().includes(query) ||
        item.residentName.toLowerCase().includes(query) ||
        item.barangay.toLowerCase().includes(query) ||
        item.complaintType.toLowerCase().includes(query)
      );
    });
  }, [reportLogs, searchQuery]);

  const totalPages = Math.max(1, Math.ceil(filteredLogs.length / PAGE_SIZE));
  const safePage = Math.min(currentPage, totalPages);
  const startIndex = (safePage - 1) * PAGE_SIZE;
  const paginatedLogs = filteredLogs.slice(startIndex, startIndex + PAGE_SIZE);
  const showingFrom = filteredLogs.length === 0 ? 0 : startIndex + 1;
  const showingTo = Math.min(startIndex + PAGE_SIZE, filteredLogs.length);

  return (
    <MainLayout title="Report Logs">
      <div className="flex flex-1 flex-col">
        {/* Main Report Logs table card */}
        <section className="flex flex-1 flex-col overflow-hidden rounded-lg border border-slate-200/90 bg-white">
          {/* Search & Export toolbar */}
          <div className="flex flex-col gap-3 border-b border-slate-200/80 px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-5">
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
                aria-label="Search report logs"
                className="block h-9 w-full rounded-md border border-slate-300 bg-white ps-8.5 pe-3 text-[13px] text-slate-900 placeholder:text-slate-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1449a8]"
              />
            </div>

            <button
              type="button"
              onClick={() => setIsExportModalOpen(true)}
              className="inline-flex h-9 w-full items-center justify-center gap-1.5 rounded-md bg-[#1449a8] px-3.5 text-xs font-semibold text-white transition hover:bg-[#0f3b8c] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1449a8] sm:w-auto"
            >
              <FileDown aria-hidden="true" className="h-3.5 w-3.5" />
              <span>Export PDF</span>
            </button>
          </div>

          {/* Mobile card list */}
          <div className="flex-1 divide-y divide-slate-200/80 md:hidden">
            {paginatedLogs.length === 0 ? (
              <p className="px-4 py-12 text-center text-sm text-slate-500">
                No report logs found.
              </p>
            ) : (
              paginatedLogs.map((log) => {
                const statusConfig =
                  log.status === 'REJECTED'
                    ? REPORT_LOG_STATUS_CONFIG.REJECTED
                    : REPORT_LOG_STATUS_CONFIG.RESOLVED;

                return (
                  <div key={log.id} className="space-y-2.5 p-4 text-xs">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-sm font-semibold text-slate-950 tabular-nums">
                        {log.id}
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
                        {log.status === 'RESOLVED' && (
                          <button
                            type="button"
                            onClick={() => setTimelineLogId(log.id)}
                            title="View process timeline"
                            aria-label={`View process timeline for ${log.id}`}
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
                          {log.residentName}
                        </p>
                      </div>
                      <div className="min-w-0">
                        <p className="text-[11px] text-slate-400">District</p>
                        <p className="truncate font-medium text-slate-900">
                          {log.barangay}
                        </p>
                      </div>
                      <div className="min-w-0">
                        <p className="text-[11px] text-slate-400">Type</p>
                        <p className="truncate font-medium text-slate-900">
                          {log.complaintType}
                        </p>
                      </div>
                      <div className="min-w-0">
                        <p className="text-[11px] text-slate-400">Timestamp</p>
                        <p className="truncate text-slate-600 tabular-nums">
                          {log.timestamp}
                        </p>
                      </div>
                    </div>

                    <div className="flex justify-end pt-1">
                      <button
                        type="button"
                        onClick={() => setSelectedLogId(log.id)}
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
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-200/80 bg-white">
                {paginatedLogs.length === 0 ? (
                  <tr>
                    <td
                      colSpan={7}
                      className="px-5 py-12 text-center text-sm text-slate-500"
                    >
                      No report logs found.
                    </td>
                  </tr>
                ) : (
                  paginatedLogs.map((log) => {
                    const statusConfig =
                      log.status === 'REJECTED'
                        ? REPORT_LOG_STATUS_CONFIG.REJECTED
                        : REPORT_LOG_STATUS_CONFIG.RESOLVED;

                    return (
                      <tr
                        key={log.id}
                        className="divide-x divide-slate-200/80 transition hover:bg-slate-50/80"
                      >
                        <td className="px-5 py-3.5 font-semibold whitespace-nowrap text-black tabular-nums">
                          {log.id}
                        </td>
                        <td className="px-5 py-3.5 whitespace-nowrap text-black tabular-nums">
                          {log.timestamp}
                        </td>
                        <td className="px-5 py-3.5 font-medium whitespace-nowrap text-black">
                          {log.residentName}
                        </td>
                        <td className="px-5 py-3.5 whitespace-nowrap text-black">
                          {log.barangay}
                        </td>
                        <td className="px-5 py-3.5 whitespace-nowrap text-black">
                          {log.complaintType}
                        </td>
                        <td className="px-5 py-3.5 whitespace-nowrap">
                          <button
                            type="button"
                            onClick={() => setSelectedLogId(log.id)}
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
                            {log.status === 'RESOLVED' && (
                              <button
                                type="button"
                                onClick={() => setTimelineLogId(log.id)}
                                title="View process timeline"
                                aria-label={`View process timeline for ${log.id}`}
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
              Showing {showingFrom} to {showingTo} of {filteredLogs.length} logs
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
        complaint={selectedLog}
        onClose={() => setSelectedLogId(null)}
      />

      <ComplaintTimelineModal
        complaint={timelineLog}
        onClose={() => setTimelineLogId(null)}
      />

      <ExportReportLogsModal
        isOpen={isExportModalOpen}
        logs={filteredLogs}
        onClose={() => setIsExportModalOpen(false)}
      />
    </MainLayout>
  );
}
