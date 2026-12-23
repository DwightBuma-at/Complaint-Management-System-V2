import { MainLayout } from '../../layouts/MainLayout';

export function SuperAdminPage() {
  return (
    <MainLayout>
      <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
          Super Admin
        </h1>
        <p className="mt-2 text-sm text-slate-600">
          Super admin module placeholder.
        </p>
      </section>
    </MainLayout>
  );
}
