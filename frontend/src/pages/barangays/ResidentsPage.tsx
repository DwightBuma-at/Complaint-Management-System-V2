import { Search } from 'lucide-react';
import { useMemo, useState } from 'react';
import { MainLayout } from '../../layouts/MainLayout';
import type { Resident } from '../../types/resident';

// Dev-only placeholder data until the resident registration API is connected.
const INITIAL_RESIDENTS: Resident[] = [
  {
    id: 'RID-1',
    dateRegistered: 'Dec 23, 2026',
    fullName: 'Maria Santos',
    age: 34,
    gender: 'Female',
    nationality: 'Filipino',
    phoneNumber: '0917 482 1934',
    email: 'maria.santos@example.com',
    houseLot: 'Blk 4 Lot 12, Purok 4',
    barangay: 'Barangay 76-A Bucana',
    civilStatus: 'Married',
  },
  {
    id: 'RID-2',
    dateRegistered: 'Dec 22, 2026',
    fullName: 'Juan Dela Cruz',
    age: 41,
    gender: 'Male',
    nationality: 'Filipino',
    phoneNumber: '0918 653 2810',
    email: 'juan.delacruz@example.com',
    houseLot: 'Blk 2 Lot 8, Tulip Drive',
    barangay: 'Barangay 76-A Bucana',
    civilStatus: 'Married',
  },
  {
    id: 'RID-3',
    dateRegistered: 'Dec 21, 2026',
    fullName: 'Elena Reyes',
    age: 28,
    gender: 'Female',
    nationality: 'Filipino',
    phoneNumber: '0927 319 4405',
    email: 'elena.reyes@example.com',
    houseLot: 'Lot 19, Purok 2',
    barangay: 'Barangay 76-A Bucana',
    civilStatus: 'Single',
  },
  {
    id: 'RID-4',
    dateRegistered: 'Dec 20, 2026',
    fullName: 'Roberto Villanueva',
    age: 52,
    gender: 'Male',
    nationality: 'Filipino',
    phoneNumber: '0995 741 6208',
    email: 'roberto.v@example.com',
    houseLot: 'Blk 8 Lot 3, Phase 1',
    barangay: 'Barangay 76-A Bucana',
    civilStatus: 'Widowed',
  },
];

const PAGE_SIZE = 10;

export function BarangayResidentsPage() {
  const [residents] = useState<Resident[]>(INITIAL_RESIDENTS);
  const [searchQuery, setSearchQuery] = useState('');
  const [currentPage, setCurrentPage] = useState(1);

  const filteredResidents = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return residents.filter((item) => {
      return (
        !query ||
        item.id.toLowerCase().includes(query) ||
        item.fullName.toLowerCase().includes(query) ||
        item.phoneNumber.toLowerCase().includes(query) ||
        item.houseLot.toLowerCase().includes(query) ||
        item.barangay.toLowerCase().includes(query) ||
        item.nationality.toLowerCase().includes(query) ||
        item.civilStatus.toLowerCase().includes(query)
      );
    });
  }, [residents, searchQuery]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredResidents.length / PAGE_SIZE)
  );
  const safePage = Math.min(currentPage, totalPages);
  const startIndex = (safePage - 1) * PAGE_SIZE;
  const paginatedResidents = filteredResidents.slice(
    startIndex,
    startIndex + PAGE_SIZE
  );
  const showingFrom = filteredResidents.length === 0 ? 0 : startIndex + 1;
  const showingTo = Math.min(startIndex + PAGE_SIZE, filteredResidents.length);

  return (
    <MainLayout title="Residents">
      <div className="flex flex-1 flex-col">
        {/* Main Residents table card */}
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
                placeholder="Search ID, name, phone, or house lot..."
                aria-label="Search residents"
                className="block h-9 w-full rounded-md border border-slate-300 bg-white ps-8.5 pe-3 text-[13px] text-slate-900 placeholder:text-slate-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1449a8]"
              />
            </div>
          </div>

          {/* Table */}
          <div className="flex-1 overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200/80 text-left text-[13px]">
              <thead className="bg-slate-50/70 text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
                <tr className="divide-x divide-slate-200/80">
                  <th scope="col" className="px-4 py-2.5">
                    Resident ID
                  </th>
                  <th scope="col" className="px-4 py-2.5">
                    Date Registered
                  </th>
                  <th scope="col" className="px-4 py-2.5">
                    Full Name
                  </th>
                  <th scope="col" className="px-4 py-2.5">
                    Age
                  </th>
                  <th scope="col" className="px-4 py-2.5">
                    Gender
                  </th>
                  <th scope="col" className="px-4 py-2.5">
                    Nationality
                  </th>
                  <th scope="col" className="px-4 py-2.5">
                    Phone Number
                  </th>
                  <th scope="col" className="px-4 py-2.5">
                    House / Lot
                  </th>
                  <th scope="col" className="px-4 py-2.5">
                    Barangay
                  </th>
                  <th scope="col" className="px-4 py-2.5">
                    Status
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-200/80 bg-white">
                {paginatedResidents.length === 0 ? (
                  <tr>
                    <td
                      colSpan={10}
                      className="px-5 py-12 text-center text-sm text-slate-500"
                    >
                      No residents found.
                    </td>
                  </tr>
                ) : (
                  paginatedResidents.map((resident) => (
                    <tr
                      key={resident.id}
                      className="divide-x divide-slate-200/80 transition hover:bg-slate-50/80"
                    >
                      <td className="px-4 py-3.5 font-semibold whitespace-nowrap text-black tabular-nums">
                        {resident.id}
                      </td>
                      <td className="px-4 py-3.5 whitespace-nowrap text-black tabular-nums">
                        {resident.dateRegistered}
                      </td>
                      <td className="px-4 py-3.5 font-medium whitespace-nowrap text-black">
                        {resident.fullName}
                      </td>
                      <td className="px-4 py-3.5 whitespace-nowrap text-black tabular-nums">
                        {resident.age}
                      </td>
                      <td className="px-4 py-3.5 whitespace-nowrap text-black">
                        {resident.gender}
                      </td>
                      <td className="px-4 py-3.5 whitespace-nowrap text-black">
                        {resident.nationality}
                      </td>
                      <td className="px-4 py-3.5 whitespace-nowrap text-black tabular-nums">
                        {resident.phoneNumber}
                      </td>
                      <td className="px-4 py-3.5 whitespace-nowrap text-black">
                        {resident.houseLot}
                      </td>
                      <td className="px-4 py-3.5 whitespace-nowrap text-black">
                        {resident.barangay}
                      </td>
                      <td className="px-4 py-3.5 whitespace-nowrap text-black">
                        {resident.civilStatus}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200/80 bg-white px-5 py-3 text-xs text-slate-500">
            <span className="tabular-nums">
              Showing {showingFrom} to {showingTo} of {filteredResidents.length}{' '}
              residents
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
    </MainLayout>
  );
}
