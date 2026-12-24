import { Eye, EyeOff, Search } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { MainLayout } from '../../layouts/MainLayout';
import { api } from '../../services/api';
import type { Resident } from '../../types/resident';

const PAGE_SIZE = 10;

export function ResidentManagementPage() {
  const [residents, setResidents] = useState<Resident[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [visiblePasswordIds, setVisiblePasswordIds] = useState<Set<string>>(
    () => new Set()
  );

  useEffect(() => {
    let active = true;
    api
      .get<{ residents: Resident[] }>('/auth/accounts')
      .then((res) => {
        if (!active) return;
        setResidents(res.data.residents ?? []);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  function togglePasswordVisibility(id: string) {
    setVisiblePasswordIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  const filtered = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return residents.filter((item) => {
      return (
        !query ||
        item.id.toLowerCase().includes(query) ||
        item.fullName.toLowerCase().includes(query) ||
        item.barangay.toLowerCase().includes(query) ||
        item.phoneNumber.toLowerCase().includes(query) ||
        item.email.toLowerCase().includes(query)
      );
    });
  }, [residents, searchQuery]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(currentPage, totalPages);
  const startIndex = (safePage - 1) * PAGE_SIZE;
  const paginated = filtered.slice(startIndex, startIndex + PAGE_SIZE);
  const showingFrom = filtered.length === 0 ? 0 : startIndex + 1;
  const showingTo = Math.min(startIndex + PAGE_SIZE, filtered.length);

  return (
    <MainLayout title="Resident Management" portalLabel="Super Admin">
      <div className="flex flex-1 flex-col">
        <section className="flex flex-1 flex-col overflow-hidden rounded-lg border border-slate-200/90 bg-white">
          {/* Search toolbar */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200/80 px-4 py-3 sm:px-5">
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
                placeholder="Search ID, name, district, or email..."
                aria-label="Search registered residents"
                className="block h-9 w-full rounded-md border border-slate-300 bg-white ps-8.5 pe-3 text-[13px] text-slate-900 placeholder:text-slate-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1449a8]"
              />
            </div>

            <div className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700 tabular-nums">
              <span className="font-semibold text-slate-950">
                {residents.length}
              </span>
              <span>
                {residents.length === 1 ? 'Resident' : 'Residents'}
              </span>
            </div>
          </div>

          {/* Mobile & portrait-tablet card list */}
          <div className="flex-1 divide-y divide-slate-200/80 lg:hidden">
            {paginated.length === 0 ? (
              <p className="px-4 py-12 text-center text-xs text-slate-500">
                No registered residents yet.
              </p>
            ) : (
              paginated.map((item) => {
                const isVisible = visiblePasswordIds.has(item.id);
                return (
                  <div key={item.id} className="space-y-2.5 p-4 text-xs">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-slate-950">
                          {item.fullName}
                        </p>
                        <p className="text-[11px] font-medium text-slate-500 tabular-nums">
                          {item.id} &bull; {item.barangay}
                        </p>
                      </div>
                      <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700 ring-1 ring-emerald-200/80">
                        <span
                          aria-hidden="true"
                          className="h-1.5 w-1.5 rounded-full bg-emerald-500"
                        />
                        Active
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-2 text-slate-700 sm:grid-cols-3">
                      <div className="col-span-2 min-w-0 sm:col-span-1">
                        <p className="text-[11px] text-slate-400">Email</p>
                        <p className="truncate font-medium break-all text-slate-900">
                          {item.email}
                        </p>
                      </div>
                      <div className="min-w-0">
                        <p className="text-[11px] text-slate-400">Phone</p>
                        <p className="truncate font-medium text-slate-900 tabular-nums">
                          {item.phoneNumber}
                        </p>
                      </div>
                      <div className="min-w-0">
                        <p className="text-[11px] text-slate-400">Password</p>
                        <div className="flex items-center gap-1.5">
                          <span className="truncate font-mono text-xs text-slate-900">
                            {isVisible ? (item.password ?? '—') : '••••••••'}
                          </span>
                          <button
                            type="button"
                            onClick={() => togglePasswordVisibility(item.id)}
                            aria-label={
                              isVisible ? 'Hide password' : 'Show password'
                            }
                            className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                          >
                            {isVisible ? (
                              <EyeOff aria-hidden="true" className="h-3.5 w-3.5" />
                            ) : (
                              <Eye aria-hidden="true" className="h-3.5 w-3.5" />
                            )}
                          </button>
                        </div>
                      </div>
                      <div className="col-span-2 min-w-0 sm:col-span-3">
                        <p className="text-[11px] text-slate-400">
                          Date Registered
                        </p>
                        <p className="text-slate-600 tabular-nums">
                          {item.dateRegistered}
                        </p>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {/* Desktop table */}
          <div className="hidden flex-1 overflow-x-auto lg:block">
            <table className="min-w-full divide-y divide-slate-200/80 text-left text-[13px]">
              <thead className="bg-slate-50/70 text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
                <tr className="divide-x divide-slate-200/80">
                  <th scope="col" className="px-4 py-2.5">
                    Resident ID
                  </th>
                  <th scope="col" className="px-4 py-2.5">
                    Full Name
                  </th>
                  <th scope="col" className="px-4 py-2.5">
                    District
                  </th>
                  <th scope="col" className="px-4 py-2.5">
                    Phone Number
                  </th>
                  <th scope="col" className="px-4 py-2.5">
                    Email
                  </th>
                  <th scope="col" className="px-4 py-2.5">
                    Password
                  </th>
                  <th scope="col" className="px-4 py-2.5">
                    Date Registered
                  </th>
                  <th scope="col" className="px-4 py-2.5">
                    Status
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200/80 bg-white">
                {paginated.length === 0 ? (
                  <tr>
                    <td
                      colSpan={8}
                      className="px-4 py-12 text-center text-xs text-slate-500"
                    >
                      No registered residents yet.
                    </td>
                  </tr>
                ) : (
                  paginated.map((item) => {
                    const isVisible = visiblePasswordIds.has(item.id);
                    return (
                      <tr
                        key={item.id}
                        className="divide-x divide-slate-200/80 transition-colors hover:bg-slate-50/60"
                      >
                        <td className="px-4 py-3 font-semibold whitespace-nowrap text-slate-950 tabular-nums">
                          {item.id}
                        </td>
                        <td className="px-4 py-3 font-medium whitespace-nowrap text-slate-900">
                          {item.fullName}
                        </td>
                        <td className="px-4 py-3 whitespace-nowrap text-slate-600">
                          {item.barangay}
                        </td>
                        <td className="px-4 py-3 whitespace-nowrap text-slate-600 tabular-nums">
                          {item.phoneNumber}
                        </td>
                        <td className="px-4 py-3 whitespace-nowrap text-slate-600">
                          {item.email}
                        </td>
                        <td className="px-4 py-3 whitespace-nowrap text-slate-700">
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-mono text-xs">
                              {isVisible
                                ? (item.password ?? '—')
                                : '••••••••'}
                            </span>
                            <button
                              type="button"
                              onClick={() => togglePasswordVisibility(item.id)}
                              aria-label={
                                isVisible ? 'Hide password' : 'Show password'
                              }
                              className="inline-flex h-6 w-6 items-center justify-center rounded text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                            >
                              {isVisible ? (
                                <EyeOff
                                  aria-hidden="true"
                                  className="h-3.5 w-3.5"
                                />
                              ) : (
                                <Eye
                                  aria-hidden="true"
                                  className="h-3.5 w-3.5"
                                />
                              )}
                            </button>
                          </div>
                        </td>
                        <td className="px-4 py-3 whitespace-nowrap text-slate-600 tabular-nums">
                          {item.dateRegistered}
                        </td>
                        <td className="px-4 py-3 whitespace-nowrap">
                          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700 ring-1 ring-emerald-200/80">
                            <span
                              aria-hidden="true"
                              className="h-1.5 w-1.5 rounded-full bg-emerald-500"
                            />
                            Active
                          </span>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination footer */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200/80 bg-slate-50/50 px-4 py-3 text-xs text-slate-600 sm:px-5">
            <span className="tabular-nums">
              Showing {showingFrom} to {showingTo} of {filtered.length}{' '}
              {filtered.length === 1 ? 'resident' : 'residents'}
            </span>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                disabled={safePage <= 1}
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                className="inline-flex h-8 items-center rounded-md border border-slate-200 bg-white px-2.5 text-xs font-medium text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
              >
                Previous
              </button>
              <span className="inline-flex h-8 min-w-8 items-center justify-center rounded-md bg-[#1449a8] px-2.5 text-xs font-semibold text-white tabular-nums">
                {safePage}
              </span>
              <button
                type="button"
                disabled={safePage >= totalPages}
                onClick={() =>
                  setCurrentPage((p) => Math.min(totalPages, p + 1))
                }
                className="inline-flex h-8 items-center rounded-md border border-slate-200 bg-white px-2.5 text-xs font-medium text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
              >
                Next
              </button>
            </div>
          </div>
        </section>
      </div>
    </MainLayout>
  );
}
