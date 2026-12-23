import { MainLayout } from '../../layouts/MainLayout';

export function UserManagementPage() {
  return (
    <MainLayout title="User Management" portalLabel="Super Admin">
      <div className="flex flex-1 flex-col">
        <section className="flex flex-1 flex-col overflow-hidden rounded-lg border border-slate-200/90 bg-white">
          <div className="border-b border-slate-200/80 px-5 py-3.5">
            <h2 className="text-sm font-semibold text-slate-950">
              User Management
            </h2>
            <p className="text-xs text-slate-500">
              Manage barangay accounts, administrators, and resident access.
            </p>
          </div>
          <div className="flex flex-1 items-center justify-center p-8 text-xs text-slate-500">
            No users to display yet.
          </div>
        </section>
      </div>
    </MainLayout>
  );
}

