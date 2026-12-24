import {
  ArrowRight,
  CheckCircle2,
  ClipboardList,
  Clock,
  Loader2,
} from 'lucide-react';
import { useMemo } from 'react';
import { Link } from 'react-router';
import { useComplaints } from '../../hooks/useComplaints';
import { MainLayout } from '../../layouts/MainLayout';
import {
  COMPLAINT_STATUS_CONFIG,
  type ComplaintStatus,
} from '../../types/complaint';

const STATUS_RING_COLORS: Record<ComplaintStatus, string> = {
  PENDING: '#f59e0b',
  UNDER_REVIEW: '#2563eb',
  IN_PROGRESS: '#7c3aed',
  RESOLVED: '#059669',
  ENDORSED: '#0284c7',
  REJECTED: '#dc2626',
};

const CATEGORY_BAR_COLORS = [
  'bg-[#1449a8]',
  'bg-cyan-600',
  'bg-amber-500',
  'bg-violet-600',
  'bg-rose-500',
  'bg-emerald-600',
];

const RING_RADIUS = 66;
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;

export function OverviewPage() {
  const { complaints, reportLogs } = useComplaints();

  const allRecords = useMemo(
    () => [...complaints, ...reportLogs],
    [complaints, reportLogs]
  );

  const metrics = useMemo(() => {
    const counts: Record<ComplaintStatus, number> = {
      PENDING: 0,
      UNDER_REVIEW: 0,
      IN_PROGRESS: 0,
      RESOLVED: 0,
      ENDORSED: 0,
      REJECTED: 0,
    };

    for (const item of allRecords) {
      counts[item.status] += 1;
    }

    return {
      total: allRecords.length,
      counts,
    };
  }, [allRecords]);

  const categoryBreakdown = useMemo(() => {
    const map = new Map<string, number>();
    for (const item of allRecords) {
      map.set(item.complaintType, (map.get(item.complaintType) ?? 0) + 1);
    }

    const entries = Array.from(map.entries())
      .map(([category, count]) => ({ category, count }))
      .sort((a, b) => b.count - a.count);

    const maxCount = entries[0]?.count ?? 1;
    const total = allRecords.length || 1;

    return entries.map((entry, index) => ({
      ...entry,
      heightPercent: Math.max(16, Math.round((entry.count / maxCount) * 100)),
      sharePercent: ((entry.count / total) * 100).toFixed(1),
      colorClass: CATEGORY_BAR_COLORS[index % CATEGORY_BAR_COLORS.length],
    }));
  }, [allRecords]);

  const donutSegments = useMemo(() => {
    const statuses: ComplaintStatus[] = [
      'PENDING',
      'UNDER_REVIEW',
      'IN_PROGRESS',
      'RESOLVED',
      'ENDORSED',
      'REJECTED',
    ];

    const total = metrics.total || 1;
    const segments: {
      status: ComplaintStatus;
      count: number;
      length: number;
      offset: number;
    }[] = [];

    let cumulative = 0;
    for (const status of statuses) {
      const count = metrics.counts[status];
      if (count === 0) continue;
      const length = (count / total) * RING_CIRCUMFERENCE;
      segments.push({
        status,
        count,
        length,
        offset: -cumulative,
      });
      cumulative += length;
    }

    return segments;
  }, [metrics]);

  const recentComplaints = useMemo(() => complaints.slice(0, 3), [complaints]);
  const recentLogs = useMemo(() => reportLogs.slice(0, 3), [reportLogs]);

  return (
    <MainLayout title="Overview">
      <div className="flex flex-1 flex-col gap-3">
        {/* Top KPI Summary Row */}
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          <Link
            to="/barangays/complaints"
            className="rounded-lg border border-slate-200/90 bg-white px-4 py-2.5 transition hover:border-slate-300"
          >
            <div className="flex items-center justify-between">
              <p className="text-xs font-medium text-slate-500">
                Total Complaints
              </p>
              <span className="inline-flex h-7 w-7 items-center justify-center rounded-md bg-[#eef3fb] text-[#1449a8]">
                <ClipboardList
                  aria-hidden="true"
                  className="h-4 w-4"
                  strokeWidth={1.85}
                />
              </span>
            </div>
            <p className="mt-1 text-2xl font-bold tracking-tight text-slate-950 tabular-nums">
              {metrics.total}
            </p>
            <p className="mt-0.5 text-[11px] text-slate-500">All recorded cases</p>
          </Link>

          <Link
            to="/barangays/complaints"
            className="rounded-lg border border-amber-200/80 bg-[#fffaf0] px-4 py-2.5 transition hover:border-amber-300"
          >
            <div className="flex items-center justify-between">
              <p className="text-xs font-medium text-slate-600">Pending</p>
              <span className="inline-flex h-7 w-7 items-center justify-center rounded-md bg-amber-100/80 text-amber-700">
                <Clock
                  aria-hidden="true"
                  className="h-4 w-4"
                  strokeWidth={1.85}
                />
              </span>
            </div>
            <p className="mt-1 text-2xl font-bold tracking-tight text-amber-600 tabular-nums">
              {metrics.counts.PENDING}
            </p>
            <p className="mt-0.5 text-[11px] text-slate-500">Awaiting review</p>
          </Link>

          <Link
            to="/barangays/complaints"
            className="rounded-lg border border-violet-200/80 bg-[#f6f4ff] px-4 py-2.5 transition hover:border-violet-300"
          >
            <div className="flex items-center justify-between">
              <p className="text-xs font-medium text-slate-600">In Progress</p>
              <span className="inline-flex h-7 w-7 items-center justify-center rounded-md bg-violet-100/80 text-violet-700">
                <Loader2
                  aria-hidden="true"
                  className="h-4 w-4"
                  strokeWidth={1.85}
                />
              </span>
            </div>
            <p className="mt-1 text-2xl font-bold tracking-tight text-violet-700 tabular-nums">
              {metrics.counts.IN_PROGRESS}
            </p>
            <p className="mt-0.5 text-[11px] text-slate-500">
              Active investigation
            </p>
          </Link>

          <Link
            to="/barangays/reports"
            className="rounded-lg border border-emerald-200/80 bg-[#f3faf6] px-4 py-2.5 transition hover:border-emerald-300"
          >
            <div className="flex items-center justify-between">
              <p className="text-xs font-medium text-slate-600">Completed</p>
              <span className="inline-flex h-7 w-7 items-center justify-center rounded-md bg-emerald-100/80 text-emerald-700">
                <CheckCircle2
                  aria-hidden="true"
                  className="h-4 w-4"
                  strokeWidth={1.85}
                />
              </span>
            </div>
            <p className="mt-1 text-2xl font-bold tracking-tight text-emerald-700 tabular-nums">
              {metrics.counts.RESOLVED}
            </p>
            <p className="mt-0.5 text-[11px] text-slate-500">
              Resolved &amp; closed
            </p>
          </Link>
        </div>

        {/* Analytics Row: Standing Vertical Bar Chart + Status Donut */}
        <div className="grid gap-3 lg:grid-cols-12">
          {/* Standing Bar Chart: Complaints by Category */}
          <section className="flex flex-col rounded-lg border border-slate-200/90 bg-white lg:col-span-7">
            <div className="flex items-center justify-between border-b border-slate-200/80 px-4 py-2.5">
              <h2 className="text-sm font-semibold text-slate-950">
                Complaints by Category
              </h2>
              <span className="text-xs text-slate-500 tabular-nums">
                {categoryBreakdown.length} categories
              </span>
            </div>

            <div className="flex flex-1 flex-col justify-end overflow-x-auto p-3.5">
              {categoryBreakdown.length === 0 ? (
                <p className="py-8 text-center text-sm text-slate-500">
                  No complaint data yet.
                </p>
              ) : (
                <div className="min-w-[340px]">
                  <div className="relative flex h-36 items-end justify-between gap-2 border-b border-slate-300 px-2 pt-5">
                    {/* Subtle horizontal guide lines */}
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-x-0 top-6 bottom-0 flex flex-col justify-between"
                    >
                      <div className="border-t border-dashed border-slate-200" />
                      <div className="border-t border-dashed border-slate-200" />
                      <div className="border-t border-dashed border-slate-200" />
                      <div />
                    </div>

                    {categoryBreakdown.map((item) => (
                      <div
                        key={item.category}
                        className="relative z-10 flex h-full flex-1 flex-col items-center justify-end"
                      >
                        <span className="mb-1 text-xs font-semibold text-slate-900 tabular-nums">
                          {item.count}
                          <span className="ms-1 hidden text-[10px] font-normal text-slate-500 sm:inline">
                            ({item.sharePercent}%)
                          </span>
                        </span>
                        <div
                          style={{ height: `${item.heightPercent}%` }}
                          className={`w-full max-w-20 ${item.colorClass}`}
                        />
                      </div>
                    ))}
                  </div>

                  <div className="mt-2.5 flex justify-around gap-3">
                    {categoryBreakdown.map((item) => (
                      <p
                        key={item.category}
                        title={item.category}
                        className="flex-1 truncate text-center text-[11px] font-medium text-slate-700"
                      >
                        {item.category}
                      </p>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </section>

          {/* Status Breakdown Donut */}
          <section className="flex flex-col rounded-lg border border-slate-200/90 bg-white lg:col-span-5">
            <div className="border-b border-slate-200/80 px-4 py-2.5">
              <h2 className="text-sm font-semibold text-slate-950">
                Status Breakdown
              </h2>
            </div>

            <div className="flex flex-1 flex-col items-center justify-center gap-4 p-3.5 sm:flex-row sm:justify-between">
              <div className="relative flex h-36 w-36 shrink-0 items-center justify-center">
                <svg
                  viewBox="0 0 168 168"
                  className="h-full w-full -rotate-90"
                  aria-label="Complaint status breakdown chart"
                >
                  <circle
                    cx="84"
                    cy="84"
                    r={RING_RADIUS}
                    fill="none"
                    stroke="#f1f5f9"
                    strokeWidth="20"
                  />
                  {donutSegments.map((segment) => (
                    <circle
                      key={segment.status}
                      cx="84"
                      cy="84"
                      r={RING_RADIUS}
                      fill="none"
                      stroke={STATUS_RING_COLORS[segment.status]}
                      strokeWidth="20"
                      strokeDasharray={`${segment.length} ${RING_CIRCUMFERENCE}`}
                      strokeDashoffset={segment.offset}
                    />
                  ))}
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                  <span className="text-2xl font-bold text-slate-950 tabular-nums">
                    {metrics.total}
                  </span>
                  <span className="text-[11px] font-medium text-slate-500">
                    Total Cases
                  </span>
                </div>
              </div>

              <ul className="w-full space-y-2.5 text-xs">
                {(
                  [
                    'PENDING',
                    'UNDER_REVIEW',
                    'IN_PROGRESS',
                    'RESOLVED',
                    'ENDORSED',
                    'REJECTED',
                  ] as ComplaintStatus[]
                ).map((status) => {
                  const cfg = COMPLAINT_STATUS_CONFIG[status];
                  const label = status === 'RESOLVED' ? 'Completed' : cfg.label;
                  const count = metrics.counts[status];
                  const pct =
                    metrics.total > 0
                      ? ((count / metrics.total) * 100).toFixed(1)
                      : '0.0';

                  return (
                    <li
                      key={status}
                      className="flex items-center justify-between gap-2"
                    >
                      <span className="inline-flex items-center gap-2 font-medium text-slate-800">
                        <span
                          aria-hidden="true"
                          className={`h-2.5 w-2.5 rounded-full ${cfg.dotClass}`}
                        />
                        {label}
                      </span>
                      <span className="flex items-center gap-2 tabular-nums">
                        <span className="font-semibold text-slate-950">
                          {count}
                        </span>
                        <span className="w-10 text-right text-[11px] text-slate-500">
                          {pct}%
                        </span>
                      </span>
                    </li>
                  );
                })}
              </ul>
            </div>
          </section>
        </div>

        {/* Bottom Row: Stretches to fill remaining viewport height */}
        <div className="grid flex-1 gap-4 lg:grid-cols-12">
          {/* Active Complaints */}
          <section className="flex flex-col overflow-hidden rounded-lg border border-slate-200/90 bg-white lg:col-span-7">
            <div className="flex items-center justify-between border-b border-slate-200/80 px-5 py-3">
              <h2 className="text-sm font-semibold text-slate-950">
                Active Complaints
              </h2>
              <Link
                to="/barangays/complaints"
                className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 transition hover:border-[#1449a8] hover:text-[#1449a8]"
              >
                <span>View all</span>
                <ArrowRight aria-hidden="true" className="h-3.5 w-3.5" />
              </Link>
            </div>

            {/* Mobile card list */}
            <div className="flex-1 divide-y divide-slate-200/80 md:hidden">
              {recentComplaints.length === 0 ? (
                <p className="px-4 py-10 text-center text-sm text-slate-500">
                  No active complaints.
                </p>
              ) : (
                recentComplaints.map((item) => {
                  const statusConfig = COMPLAINT_STATUS_CONFIG[item.status];
                  return (
                    <div
                      key={item.id}
                      className="flex items-center justify-between gap-3 px-4 py-3 text-sm"
                    >
                      <div className="min-w-0">
                        <p className="truncate font-medium text-slate-950">
                          <span className="font-semibold tabular-nums">
                            {item.id}
                          </span>{' '}
                          &bull; {item.residentName}
                        </p>
                        <p className="mt-0.5 truncate text-xs text-slate-500">
                          {item.complaintType}
                        </p>
                      </div>
                      <span
                        className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium ${statusConfig.badgeClass}`}
                      >
                        <span
                          aria-hidden="true"
                          className={`h-1.5 w-1.5 rounded-full ${statusConfig.dotClass}`}
                        />
                        {statusConfig.label}
                      </span>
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
                    <th scope="col" className="px-4 py-2.5">
                      ID
                    </th>
                    <th scope="col" className="px-4 py-2.5">
                      Resident
                    </th>
                    <th scope="col" className="px-4 py-2.5">
                      Type
                    </th>
                    <th scope="col" className="w-36 px-4 py-2.5">
                      Status
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200/80 bg-white">
                  {recentComplaints.length === 0 ? (
                    <tr>
                      <td
                        colSpan={4}
                        className="px-4 py-10 text-center text-sm text-slate-500"
                      >
                        No active complaints.
                      </td>
                    </tr>
                  ) : (
                    recentComplaints.map((item) => {
                      const statusConfig = COMPLAINT_STATUS_CONFIG[item.status];
                      return (
                        <tr
                          key={item.id}
                          className="divide-x divide-slate-200/80 hover:bg-slate-50/80"
                        >
                          <td className="px-4 py-3 font-semibold whitespace-nowrap text-black tabular-nums">
                            {item.id}
                          </td>
                          <td className="px-4 py-3 font-medium whitespace-nowrap text-black">
                            {item.residentName}
                          </td>
                          <td className="px-4 py-3 whitespace-nowrap text-black">
                            {item.complaintType}
                          </td>
                          <td className="px-4 py-3 whitespace-nowrap">
                            <span
                              className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium ${statusConfig.badgeClass}`}
                            >
                              <span
                                aria-hidden="true"
                                className={`h-1.5 w-1.5 rounded-full ${statusConfig.dotClass}`}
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
          </section>

          {/* Recent Report Logs */}
          <section className="flex flex-col overflow-hidden rounded-lg border border-slate-200/90 bg-white lg:col-span-5">
            <div className="flex items-center justify-between border-b border-slate-200/80 px-5 py-3">
              <h2 className="text-sm font-semibold text-slate-950">
                Recent Report Logs
              </h2>
              <Link
                to="/barangays/reports"
                className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 transition hover:border-[#1449a8] hover:text-[#1449a8]"
              >
                <span>View all</span>
                <ArrowRight aria-hidden="true" className="h-3.5 w-3.5" />
              </Link>
            </div>

            <div className="flex-1 divide-y divide-slate-200/80">
              {recentLogs.length === 0 ? (
                <p className="px-5 py-10 text-center text-sm text-slate-500">
                  No closed report logs yet.
                </p>
              ) : (
                recentLogs.map((log) => {
                  const isRejected = log.status === 'REJECTED';
                  return (
                    <div
                      key={log.id}
                      className="flex items-center justify-between gap-3 px-5 py-3.5 text-sm transition hover:bg-slate-50/80"
                    >
                      <div className="min-w-0">
                        <p className="truncate font-medium text-black">
                          <span className="font-semibold tabular-nums">
                            {log.id}
                          </span>{' '}
                          &bull; {log.residentName}
                        </p>
                        <p className="mt-0.5 truncate text-xs text-slate-500">
                          {log.complaintType} &bull; {log.timestamp}
                        </p>
                      </div>
                      <span
                        className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium ${
                          isRejected
                            ? 'border-red-200 bg-red-50 text-red-800'
                            : 'border-emerald-200 bg-emerald-50 text-emerald-800'
                        }`}
                      >
                        <span
                          aria-hidden="true"
                          className={`h-1.5 w-1.5 rounded-full ${
                            isRejected ? 'bg-red-600' : 'bg-emerald-600'
                          }`}
                        />
                        {isRejected ? 'Rejected' : 'Completed'}
                      </span>
                    </div>
                  );
                })
              )}
            </div>
          </section>
        </div>
      </div>
    </MainLayout>
  );
}
