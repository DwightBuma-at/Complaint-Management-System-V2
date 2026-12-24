import { ArrowUpRight, Plus } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router';
import { DAVAO_CITY_BARANGAYS } from '../../components/ui/BarangaySelect';
import { useComplaints } from '../../hooks/useComplaints';
import { MainLayout } from '../../layouts/MainLayout';
import { api } from '../../services/api';
import { COMPLAINT_STATUS_CONFIG } from '../../types/complaint';
import type { Resident } from '../../types/resident';
import type { RegisteredBarangay } from './RegisterBarangayPage';

const RING_RADIUS = 52;
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;

export function SuperAdminPage() {
  const { complaints, reportLogs } = useComplaints();
  const [barangays, setBarangays] = useState<RegisteredBarangay[]>([]);
  const [residents, setResidents] = useState<Resident[]>([]);

  useEffect(() => {
    let active = true;
    api
      .get<{ barangays: RegisteredBarangay[]; residents: Resident[] }>(
        '/auth/accounts'
      )
      .then((res) => {
        if (!active) return;
        setBarangays(res.data.barangays ?? []);
        setResidents(res.data.residents ?? []);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const totalBarangays = DAVAO_CITY_BARANGAYS.length;
  const activationPct = ((barangays.length / totalBarangays) * 100).toFixed(1);

  const allComplaints = useMemo(
    () => [...complaints, ...reportLogs],
    [complaints, reportLogs]
  );

  const statusMetrics = useMemo(() => {
    const pending = allComplaints.filter((c) => c.status === 'PENDING').length;
    const active = allComplaints.filter(
      (c) =>
        c.status === 'UNDER_REVIEW' ||
        c.status === 'IN_PROGRESS' ||
        c.status === 'ENDORSED'
    ).length;
    const resolved = allComplaints.filter(
      (c) => c.status === 'RESOLVED'
    ).length;
    const rejected = allComplaints.filter(
      (c) => c.status === 'REJECTED'
    ).length;
    const total = allComplaints.length;
    const rate = total > 0 ? Math.round((resolved / total) * 100) : 0;

    const slices = [
      { key: 'Pending', count: pending, color: '#f59e0b' },
      { key: 'Active', count: active, color: '#2563eb' },
      { key: 'Resolved', count: resolved, color: '#10b981' },
      { key: 'Rejected', count: rejected, color: '#ef4444' },
    ];

    let cumulative = 0;
    const segments = slices.map((slice) => {
      const length = total > 0 ? (slice.count / total) * RING_CIRCUMFERENCE : 0;
      const offset = -cumulative;
      cumulative += length;
      return { ...slice, length, offset };
    });

    return { total, pending, active, resolved, rejected, rate, segments };
  }, [allComplaints]);

  const districtBars = useMemo(() => {
    const order: string[] = [];
    const totals = new Map<string, number>();
    for (const b of DAVAO_CITY_BARANGAYS) {
      if (!totals.has(b.district)) order.push(b.district);
      totals.set(b.district, (totals.get(b.district) ?? 0) + 1);
    }

    const counts = new Map<string, number>();
    for (const b of barangays) {
      counts.set(b.district, (counts.get(b.district) ?? 0) + 1);
    }

    const maxCount = Math.max(1, ...order.map((d) => counts.get(d) ?? 0));

    return order.map((district) => {
      const count = counts.get(district) ?? 0;
      const total = totals.get(district) ?? 1;
      return {
        district,
        short: district.slice(0, 3),
        count,
        total,
        heightPct: count > 0 ? Math.max(18, Math.round((count / maxCount) * 100)) : 4,
      };
    });
  }, [barangays]);

  const recentAccounts = useMemo(() => {
    return [
      ...barangays.map((b) => ({
        id: b.id,
        name: b.barangayName,
        sub: b.district,
        role: 'District' as const,
        to: '/superadmin/barangays',
      })),
      ...residents.map((r) => ({
        id: r.id,
        name: r.fullName,
        sub: r.barangay,
        role: 'Resident' as const,
        to: '/superadmin/residents',
      })),
    ].slice(0, 4);
  }, [barangays, residents]);

  const recentComplaints = useMemo(
    () => allComplaints.slice(0, 4),
    [allComplaints]
  );

  return (
    <MainLayout title="Dashboard" portalLabel="Super Admin">
      <div className="flex flex-1 flex-col gap-3.5">
        {/* Top KPI Bar */}
        <section
          aria-label="Key metrics"
          className="grid grid-cols-2 gap-3 lg:grid-cols-4"
        >
          <div className="rounded-xl border border-slate-200/80 bg-white px-4 py-3.5 shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
            <div className="flex flex-wrap items-center justify-between gap-1">
              <span className="text-xs font-medium text-slate-500">
                Districts
              </span>
              <span className="rounded-full bg-blue-50 px-2 py-0.5 text-[11px] font-semibold text-[#1449a8] tabular-nums">
                {activationPct}%
              </span>
            </div>
            <p className="mt-1.5 text-2xl font-bold tracking-tight text-slate-950 tabular-nums">
              {barangays.length}
              <span className="ms-1 text-sm font-normal text-slate-400">
                / {totalBarangays}
              </span>
            </p>
          </div>

          <div className="rounded-xl border border-slate-200/80 bg-white px-4 py-3.5 shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
            <span className="text-xs font-medium text-slate-500">
              Residents
            </span>
            <p className="mt-1.5 text-2xl font-bold tracking-tight text-slate-950 tabular-nums">
              {residents.length}
            </p>
          </div>

          <div className="rounded-xl border border-slate-200/80 bg-white px-4 py-3.5 shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
            <div className="flex flex-wrap items-center justify-between gap-1">
              <span className="text-xs font-medium text-slate-500">
                Complaints
              </span>
              {statusMetrics.pending > 0 && (
                <span className="rounded-full bg-amber-50 px-2 py-0.5 text-[11px] font-semibold text-amber-700 tabular-nums">
                  {statusMetrics.pending} pending
                </span>
              )}
            </div>
            <p className="mt-1.5 text-2xl font-bold tracking-tight text-slate-950 tabular-nums">
              {statusMetrics.total}
            </p>
          </div>

          <div className="rounded-xl border border-slate-200/80 bg-white px-4 py-3.5 shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
            <div className="flex flex-wrap items-center justify-between gap-1">
              <span className="text-xs font-medium text-slate-500">
                Resolution
              </span>
              <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-700 tabular-nums">
                {statusMetrics.resolved} closed
              </span>
            </div>
            <p className="mt-1.5 text-2xl font-bold tracking-tight text-slate-950 tabular-nums">
              {statusMetrics.rate}%
            </p>
          </div>
        </section>

        {/* Visual Charts Row */}
        <div className="grid gap-3.5 lg:grid-cols-12">
          {/* District Activation Bar Chart */}
          <section className="flex flex-col rounded-xl border border-slate-200/80 bg-white p-4 shadow-[0_1px_2px_rgba(15,23,42,0.03)] lg:col-span-7">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold text-slate-900">
                District Activation
              </h2>
              <Link
                to="/superadmin/registration"
                className="inline-flex h-7 items-center gap-1 rounded-lg bg-[#1449a8] px-2.5 text-xs font-medium text-white transition hover:bg-[#103a87]"
              >
                <Plus aria-hidden="true" className="h-3.5 w-3.5" />
                <span>Register</span>
              </Link>
            </div>

            <div className="mt-4 overflow-x-auto">
              <div className="min-w-[380px]">
                <div className="relative flex h-40 items-end gap-2 border-b border-slate-200/90 px-1 pt-5">
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-0 top-5 bottom-0 flex flex-col justify-between"
                  >
                    <div className="border-t border-dashed border-slate-100" />
                    <div className="border-t border-dashed border-slate-100" />
                    <div className="border-t border-dashed border-slate-100" />
                    <div />
                  </div>

                  {districtBars.map((bar) => (
                    <div
                      key={bar.district}
                      title={`${bar.district}: ${bar.count} / ${bar.total}`}
                      className="relative z-10 flex h-full flex-1 flex-col items-center justify-end"
                    >
                      {bar.count > 0 && (
                        <span className="mb-1 text-[11px] font-semibold text-[#1449a8] tabular-nums">
                          {bar.count}
                        </span>
                      )}
                      <div
                        style={{ height: `${bar.heightPct}%` }}
                        className={`w-full max-w-8 rounded-t-md transition-all ${
                          bar.count > 0 ? 'bg-[#1449a8]' : 'bg-slate-100'
                        }`}
                      />
                    </div>
                  ))}
                </div>

                <div className="mt-2 flex gap-2 px-1">
                  {districtBars.map((bar) => (
                    <span
                      key={bar.district}
                      title={bar.district}
                      className="flex-1 truncate text-center text-[10px] font-medium text-slate-500"
                    >
                      {bar.short}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </section>

          {/* Complaint Status Donut */}
          <section className="flex flex-col rounded-xl border border-slate-200/80 bg-white p-4 shadow-[0_1px_2px_rgba(15,23,42,0.03)] lg:col-span-5">
            <h2 className="text-sm font-semibold text-slate-900">
              Complaint Status
            </h2>

            <div className="mt-2 flex flex-1 flex-col items-center justify-center gap-4 sm:flex-row sm:justify-around">
              <div className="relative flex h-36 w-36 shrink-0 items-center justify-center">
                <svg
                  viewBox="0 0 132 132"
                  className="h-full w-full -rotate-90"
                  aria-label="Complaint status chart"
                >
                  <circle
                    cx="66"
                    cy="66"
                    r={RING_RADIUS}
                    fill="none"
                    stroke="#f1f5f9"
                    strokeWidth="15"
                  />
                  {statusMetrics.segments.map((seg) => (
                    <circle
                      key={seg.key}
                      cx="66"
                      cy="66"
                      r={RING_RADIUS}
                      fill="none"
                      stroke={seg.color}
                      strokeWidth="15"
                      strokeDasharray={`${seg.length} ${RING_CIRCUMFERENCE}`}
                      strokeDashoffset={seg.offset}
                    />
                  ))}
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="text-2xl font-bold text-slate-950 tabular-nums">
                    {statusMetrics.total}
                  </span>
                  <span className="text-[10px] font-medium text-slate-400">
                    Cases
                  </span>
                </div>
              </div>

              <div className="grid w-full flex-1 grid-cols-2 gap-2.5 sm:grid-cols-1">
                {statusMetrics.segments.map((seg) => (
                  <div
                    key={seg.key}
                    className="flex items-center justify-between text-xs"
                  >
                    <span className="flex items-center gap-2 text-slate-600">
                      <span
                        aria-hidden="true"
                        className="h-2 w-2 rounded-full"
                        style={{ backgroundColor: seg.color }}
                      />
                      {seg.key}
                    </span>
                    <span className="font-semibold text-slate-900 tabular-nums">
                      {seg.count}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </section>
        </div>

        {/* Bottom Compact Activity Row */}
        <div className="grid flex-1 gap-3.5 lg:grid-cols-12">
          {/* Recent Complaints */}
          <section className="flex flex-col overflow-hidden rounded-xl border border-slate-200/80 bg-white shadow-[0_1px_2px_rgba(15,23,42,0.03)] lg:col-span-7">
            <div className="flex items-center justify-between border-b border-slate-100 px-4 py-2.5">
              <h2 className="text-xs font-semibold tracking-wide text-slate-900 uppercase">
                Recent Complaints
              </h2>
              <span className="text-[11px] text-slate-400 tabular-nums">
                {allComplaints.length} total
              </span>
            </div>

            <div className="flex-1 divide-y divide-slate-100">
              {recentComplaints.length === 0 ? (
                <div className="flex h-full min-h-28 items-center justify-center text-xs text-slate-400">
                  No complaints yet
                </div>
              ) : (
                recentComplaints.map((item) => {
                  const cfg = COMPLAINT_STATUS_CONFIG[item.status];
                  return (
                    <div
                      key={item.id}
                      className="flex items-center justify-between gap-3 px-4 py-2.5 text-xs"
                    >
                      <div className="flex min-w-0 items-center gap-2.5">
                        <span className="font-semibold text-slate-900 tabular-nums">
                          {item.id}
                        </span>
                        <span className="truncate text-slate-600">
                          {item.complaintType}
                        </span>
                        <span className="hidden truncate text-[11px] text-slate-400 sm:inline">
                          · {item.barangay}
                        </span>
                      </div>
                      <span
                        className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-2 py-0.5 text-[11px] font-medium ${cfg.badgeClass}`}
                      >
                        <span
                          aria-hidden="true"
                          className={`h-1.5 w-1.5 rounded-full ${cfg.dotClass}`}
                        />
                        {cfg.label}
                      </span>
                    </div>
                  );
                })
              )}
            </div>
          </section>

          {/* Recent Accounts */}
          <section className="flex flex-col overflow-hidden rounded-xl border border-slate-200/80 bg-white shadow-[0_1px_2px_rgba(15,23,42,0.03)] lg:col-span-5">
            <div className="flex items-center justify-between border-b border-slate-100 px-4 py-2.5">
              <h2 className="text-xs font-semibold tracking-wide text-slate-900 uppercase">
                Recent Accounts
              </h2>
              <Link
                to="/superadmin/barangays"
                className="inline-flex items-center gap-0.5 text-[11px] font-medium text-[#1449a8] hover:underline"
              >
                <span>View all</span>
                <ArrowUpRight aria-hidden="true" className="h-3 w-3" />
              </Link>
            </div>

            <div className="flex-1 divide-y divide-slate-100">
              {recentAccounts.length === 0 ? (
                <div className="flex h-full min-h-28 items-center justify-center text-xs text-slate-400">
                  No accounts yet
                </div>
              ) : (
                recentAccounts.map((acc) => (
                  <Link
                    key={`${acc.role}-${acc.id}`}
                    to={acc.to}
                    className="flex items-center justify-between gap-3 px-4 py-2.5 text-xs transition hover:bg-slate-50/70"
                  >
                    <div className="min-w-0 truncate">
                      <span className="font-medium text-slate-900">
                        {acc.name}
                      </span>
                      <span className="ms-1.5 text-[11px] text-slate-400">
                        {acc.sub}
                      </span>
                    </div>
                    <span
                      className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                        acc.role === 'District'
                          ? 'bg-blue-50 text-[#1449a8]'
                          : 'bg-emerald-50 text-emerald-700'
                      }`}
                    >
                      {acc.role}
                    </span>
                  </Link>
                ))
              )}
            </div>
          </section>
        </div>
      </div>
    </MainLayout>
  );
}
