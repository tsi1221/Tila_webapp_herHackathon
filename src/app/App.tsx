import { Navigate, Route, Routes } from 'react-router-dom'
import AppLayout from '../components/layout/AppLayout'
import DashboardPage from '../features/dashboard/pages/DashboardPage'
import ReportsPage from '../features/reports/pages/ReportsPage'
import CasesPage from '../features/cases/pages/CasesPage'
import ProvidersPage from '../features/providers/pages/ProvidersPage'
import ReferralsPage from '../features/referrals/pages/ReferralsPage'
import MonitoringPage from '../features/monitoring/pages/MonitoringPage'
import AnalyticsPage from '../features/analytics/pages/AnalyticsPage'
import SettingsPage from '../features/settings/pages/SettingsPage'
import ReportFormPage from '../features/public/pages/ReportFormPage'
import { AccessDeniedPage, ForgotPasswordPage, LoginPage, RegisterPage, ResetPasswordPage } from '../features/auth/pages/AuthPages'
import UserManagementPage from '../features/users/pages/UserManagementPage'
import { ProtectedRoute, RoleGuard } from './RouteGuards'
export default function App(){
 return <Routes>
  <Route path="/report" element={<ReportFormPage/>}/>
    <Route path="/login" element={<LoginPage/>}/>
    <Route path="/register" element={<RegisterPage/>}/>
    <Route path="/forgot-password" element={<ForgotPasswordPage/>}/>
    <Route path="/reset-password" element={<ResetPasswordPage/>}/>
    <Route path="/access-denied" element={<AccessDeniedPage/>}/>
    <Route element={<ProtectedRoute><AppLayout/></ProtectedRoute>}>
   <Route index element={<DashboardPage/>}/>
   <Route path="reports" element={<ReportsPage/>}/>
   <Route path="cases" element={<CasesPage/>}/>
   <Route path="providers" element={<ProvidersPage/>}/>
   <Route path="referrals" element={<ReferralsPage/>}/>
   <Route path="monitoring" element={<MonitoringPage/>}/>
   <Route path="analytics" element={<AnalyticsPage/>}/>
  <Route path="users" element={<RoleGuard roles={['Admin']}><UserManagementPage/></RoleGuard>}/>
   <Route path="settings" element={<SettingsPage/>}/>
   <Route path="*" element={<Navigate to="/" replace/>}/>
  </Route>
 </Routes>
}
