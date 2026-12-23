import { Navigate, Route, Routes } from 'react-router';
import { ComplaintsPage } from '../pages/barangays/ComplaintsPage';
import { OverviewPage } from '../pages/barangays/OverviewPage';
import { ReportLogsPage } from '../pages/barangays/ReportLogsPage';
import { BarangayResidentsPage } from '../pages/barangays/ResidentsPage';
import { SettingsPage } from '../pages/barangays/SettingsPage';
import { LoginPage } from '../pages/login/LoginPage';
import { ResidentReportLogsPage } from '../pages/residents/ResidentReportLogsPage';
import { ResidentSettingsPage } from '../pages/residents/ResidentSettingsPage';
import { SubmitComplaintPage } from '../pages/residents/SubmitComplaintPage';
import { ViewComplaintsPage } from '../pages/residents/ViewComplaintsPage';
import { BarangayManagementPage } from '../pages/superadmin/BarangayManagementPage';
import { RegisterBarangayPage } from '../pages/superadmin/RegisterBarangayPage';
import { ResidentManagementPage } from '../pages/superadmin/ResidentManagementPage';
import { SuperAdminPage } from '../pages/superadmin/SuperAdminPage';
import { SuperAdminSettingsPage } from '../pages/superadmin/SuperAdminSettingsPage';
import { ProtectedRoute } from './ProtectedRoute';

export function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<LoginPage />} />
      <Route element={<ProtectedRoute />}>
        <Route path="/superadmin" element={<SuperAdminPage />} />
        <Route
          path="/superadmin/registration"
          element={<RegisterBarangayPage />}
        />
        <Route
          path="/superadmin/barangays"
          element={<BarangayManagementPage />}
        />
        <Route
          path="/superadmin/residents"
          element={<ResidentManagementPage />}
        />
        <Route
          path="/superadmin/settings"
          element={<SuperAdminSettingsPage />}
        />
        <Route path="/residents" element={<SubmitComplaintPage />} />
        <Route path="/residents/complaints" element={<ViewComplaintsPage />} />
        <Route path="/residents/reports" element={<ResidentReportLogsPage />} />
        <Route path="/residents/settings" element={<ResidentSettingsPage />} />
        <Route path="/barangays" element={<OverviewPage />} />
        <Route path="/barangays/complaints" element={<ComplaintsPage />} />
        <Route path="/barangays/residents" element={<BarangayResidentsPage />} />
        <Route path="/barangays/reports" element={<ReportLogsPage />} />
        <Route path="/barangays/settings" element={<SettingsPage />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
