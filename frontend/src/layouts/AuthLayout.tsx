import { MapPin, ShieldCheck } from 'lucide-react';
import type { ReactNode } from 'react';

interface AuthLayoutProps {
  children: ReactNode;
}

export function AuthLayout({ children }: AuthLayoutProps) {
  return (
    <div className="bg-civic-canvas flex min-h-screen items-center justify-center px-4 py-8 sm:px-6">
      <main className="w-full max-w-5xl overflow-hidden rounded-2xl border-2 border-[#1449a8]/25 bg-white shadow-xl shadow-[#071b44]/10 ring-1 ring-slate-900/5">
        <div className="grid lg:min-h-[470px] lg:grid-cols-12">
          {/* Davao City Barangay visual panel */}
          <aside className="bg-davao-panel relative flex flex-col justify-between overflow-hidden border-b border-[#1449a8]/20 px-7 py-8 text-white sm:px-9 lg:col-span-6 lg:border-e lg:border-b-0 lg:p-11">
            {/* Subtle top gold civic hairline */}
            <div
              aria-hidden="true"
              className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-[#f4b942] via-[#f4b942]/70 to-transparent"
            />

            <div className="relative flex items-center gap-4 lg:flex-col lg:items-start lg:gap-7">
              <div
                aria-hidden="true"
                className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border border-white/25 bg-white/10 shadow-sm backdrop-blur-sm"
              >
                <ShieldCheck
                  className="h-7 w-7 text-[#f4b942]"
                  strokeWidth={1.75}
                />
              </div>

              <div className="space-y-2">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs font-semibold tracking-[0.14em] text-[#f4b942] uppercase">
                  <MapPin
                    aria-hidden="true"
                    className="h-3.5 w-3.5"
                    strokeWidth={2}
                  />
                  Davao City Barangay
                </span>
                <h2 className="text-lg leading-tight font-bold tracking-tight whitespace-nowrap text-white sm:text-xl lg:text-2xl">
                  Complaint Management System
                </h2>
              </div>
            </div>

            <div
              aria-hidden="true"
              className="relative mt-10 hidden items-center gap-2 lg:flex"
            >
              <span className="h-1 w-10 rounded-full bg-[#f4b942]" />
              <span className="h-1 w-3 rounded-full bg-white/40" />
              <span className="h-1 w-1.5 rounded-full bg-white/25" />
            </div>
          </aside>

          {/* Form panel */}
          <div className="flex flex-col justify-center bg-white p-7 sm:p-10 lg:col-span-6 lg:p-12">
            {children}
          </div>
        </div>
      </main>
    </div>
  );
}
