import { MainLayout } from '../../layouts/MainLayout';

export function SuperAdminSettingsPage() {
  return (
    <MainLayout title="Settings" portalLabel="Super Admin">
      <div className="flex flex-1 flex-col">
        <section className="flex flex-1 flex-col overflow-hidden rounded-lg border border-slate-200/90 bg-white">
          <div className="border-b border-slate-200/80 px-5 py-3.5">
            <h2 className="text-sm font-semibold text-slate-950">Settings</h2>
            <p className="text-xs text-slate-500">
              Configure super admin account and system preferences.
            </p>
          </div>
          <div className="flex flex-1 items-center justify-center p-8 text-xs text-slate-500">
            Settings configuration coming soon.
          </div>
        </section>
      </div>
    </MainLayout>
  );
}

