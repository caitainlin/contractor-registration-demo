import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './store/AuthProvider';
import MobileLayout from './layouts/MobileLayout';
import AdminLayout from './layouts/AdminLayout';

import LoginPage from './pages/mobile/LoginPage';
import HomePage from './pages/mobile/HomePage';
import PunchPage from './pages/mobile/PunchPage';
import MobileRecordsPage from './pages/mobile/RecordsPage';
import PunchSuccessPage from './pages/mobile/PunchSuccessPage';
import RecordDetailPage from './pages/mobile/RecordDetailPage';

import SitesPage from './pages/admin/SitesPage';
import SiteFormPage from './pages/admin/SiteFormPage';
import RulesPage from './pages/admin/RulesPage';
import RuleFormPage from './pages/admin/RuleFormPage';
import AdminRecordsPage from './pages/admin/RecordsPage';
import AttemptLogsPage from './pages/admin/AttemptLogsPage';
import DevicesPage from './pages/admin/DevicesPage';
import AttendanceExceptionsPage from './pages/admin/AttendanceExceptionsPage';

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* 根路径重定向 */}
          <Route path="/" element={<Navigate to="/mobile/login" replace />} />

          {/* 移动端路由 */}
          <Route path="/mobile/login" element={<LoginPage />} />
          <Route path="/mobile/punch/success" element={<PunchSuccessPage />} />
          <Route path="/mobile/records/:id" element={<RecordDetailPage />} />
          <Route path="/mobile" element={<MobileLayout />}>
            <Route path="home" element={<HomePage />} />
            <Route path="punch" element={<PunchPage />} />
            <Route path="records" element={<MobileRecordsPage />} />
          </Route>

          {/* PC 管理后台路由 */}
          <Route path="/admin" element={<AdminLayout />}>
            <Route path="sites" element={<SitesPage />} />
            <Route path="sites/new" element={<SiteFormPage />} />
            <Route path="sites/:id/edit" element={<SiteFormPage />} />
            <Route path="rules" element={<RulesPage />} />
            <Route path="rules/new" element={<RuleFormPage />} />
            <Route path="rules/:id/edit" element={<RuleFormPage />} />
            <Route path="records" element={<AdminRecordsPage />} />
            <Route path="attempt-logs" element={<AttemptLogsPage />} />
            <Route path="devices" element={<DevicesPage />} />
            <Route path="attendance-exceptions" element={<AttendanceExceptionsPage />} />
            <Route index element={<Navigate to="sites" replace />} />
          </Route>

          {/* 404 */}
          <Route path="*" element={<Navigate to="/mobile/login" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
