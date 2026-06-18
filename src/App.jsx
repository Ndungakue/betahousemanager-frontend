import { lazy, Suspense } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import './index.css';

// Layout
import AppLayout from './components/layout/AppLayout';

// Auth Pages
const LoginPage    = lazy(() => import('./pages/auth/LoginPage'));
const RegisterPage = lazy(() => import('./pages/auth/RegisterPage'));
const ForgotPasswordPage = lazy(() => import('./pages/auth/ForgotPasswordPage'));
const VerifyEmailPage = lazy(() => import('./pages/auth/VerifyEmailPage'));

// Shared Pages
const DashboardPage = lazy(() => import('./pages/dashboard/DashboardPage'));
const ProfilePage   = lazy(() => import('./pages/profile/ProfilePage'));

// Owner Pages
const PropertiesPage     = lazy(() => import('./pages/properties/PropertiesPage'));
const PropertyDetailPage = lazy(() => import('./pages/properties/PropertyDetailPage'));
const ContactOwnerPage   = lazy(() => import('./pages/properties/ContactOwnerPage'));
const LeasesPage         = lazy(() => import('./pages/leases/LeasesPage'));
const VerificationPage   = lazy(() => import('./pages/verification/VerificationPage'));

// Tenant Pages
const TenantLeasePage = lazy(() => import('./pages/leases/TenantLeasePage'));
const PaymentsPage    = lazy(() => import('./pages/payments/PaymentsPage'));

// Shared
const MaintenancePage = lazy(() => import('./pages/maintenance/MaintenancePage'));
const MaintenanceDetailPage = lazy(() => import('./pages/maintenance/MaintenanceDetailPage'));

// Admin Pages
const AdminDashboardPage   = lazy(() => import('./pages/admin/AdminDashboardPage'));
const AdminUsersPage       = lazy(() => import('./pages/admin/AdminUsersPage'));
const AdminAuditPage       = lazy(() => import('./pages/admin/AdminAuditPage'));
const AdminVerQueuePage    = lazy(() => import('./pages/admin/AdminVerQueuePage'));
const AdminSubAdminsPage   = lazy(() => import('./pages/admin/AdminSubAdminsPage'));
const AdminPortalPage      = lazy(() => import('./pages/admin/AdminPortalPage'));

// Secret admin portal path (only known to admins, set in .env)
const ADMIN_PORTAL_PATH = import.meta.env.VITE_ADMIN_PORTAL_PATH || '/sys-portal-bhmx9';

// Landing Page
const LandingPage = lazy(() => import('./pages/landing/LandingPage'));

// ─── Route Guards ─────────────────────────────────────────────────────────────
const PrivateRoute = ({ children, roles }) => {
  const { isAuthenticated, user, loading } = useAuth();
  if (loading) return (
    <div className="loading-page">
      <div className="spinner" />
      <span className="text-secondary">Loading PropManager…</span>
    </div>
  );
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  if (roles && !roles.includes(user?.role)) return <Navigate to="/dashboard" replace />;
  return children;
};

const PublicRoute = ({ children }) => {
  const { isAuthenticated, loading } = useAuth();
  if (loading) return <div className="loading-page"><div className="spinner" /></div>;
  if (isAuthenticated) return <Navigate to="/dashboard" replace />;
  return children;
};

// ─── App ──────────────────────────────────────────────────────────────────────
export default function App() {
  const loadingFallback = (
    <div className="loading-page">
      <div className="spinner" />
      <span className="text-secondary">Loading PropManager…</span>
    </div>
  );

  return (
    <BrowserRouter>
      <AuthProvider>
        <Suspense fallback={loadingFallback}>
          <Routes>
            {/* Secret Admin Portal — hidden URL, not linked anywhere */}
            <Route path={ADMIN_PORTAL_PATH} element={<AdminPortalPage />} />

            {/* Public / Accessible to all */}
            <Route path="/login"           element={<PublicRoute><LoginPage /></PublicRoute>} />
            <Route path="/register"        element={<PublicRoute><RegisterPage /></PublicRoute>} />
            <Route path="/forgot-password" element={<PublicRoute><ForgotPasswordPage /></PublicRoute>} />
            <Route path="/verify-email/:token" element={<VerifyEmailPage />} />

            {/* Landing Page */}
            <Route path="/" element={<LandingPage />} />

            {/* Protected — inside layout */}
            <Route element={<PrivateRoute><AppLayout /></PrivateRoute>}>
              <Route path="dashboard"  element={<DashboardPage />} />
              <Route path="profile"    element={<ProfilePage />} />

              {/* Owner & Tenant (Browsing) */}
              <Route path="properties"          element={<PrivateRoute roles={['Owner','Admin','Tenant']}><PropertiesPage /></PrivateRoute>} />
              <Route path="properties/:id"      element={<PrivateRoute roles={['Owner','Admin','Tenant']}><PropertyDetailPage /></PrivateRoute>} />
              <Route path="properties/:id/contact" element={<PrivateRoute roles={['Tenant']}><ContactOwnerPage /></PrivateRoute>} />
              <Route path="leases"              element={<PrivateRoute roles={['Owner','Admin']}><LeasesPage /></PrivateRoute>} />
              <Route path="verification"        element={<PrivateRoute roles={['Owner']}><VerificationPage /></PrivateRoute>} />

              {/* Tenant */}
              <Route path="my-lease"   element={<PrivateRoute roles={['Tenant']}><TenantLeasePage /></PrivateRoute>} />
              <Route path="payments"   element={<PrivateRoute roles={['Tenant','Owner','Admin']}><PaymentsPage /></PrivateRoute>} />

              {/* Maintenance — all roles */}
              <Route path="maintenance"      element={<MaintenancePage />} />
              <Route path="maintenance/:id"  element={<MaintenanceDetailPage />} />

              {/* Admin */}
              <Route path="admin"              element={<PrivateRoute roles={['Admin']}><AdminDashboardPage /></PrivateRoute>} />
              <Route path="admin/users"        element={<PrivateRoute roles={['Admin']}><AdminUsersPage /></PrivateRoute>} />
              <Route path="admin/audit"        element={<PrivateRoute roles={['Admin']}><AdminAuditPage /></PrivateRoute>} />
              <Route path="admin/verification" element={<PrivateRoute roles={['Admin']}><AdminVerQueuePage /></PrivateRoute>} />
              <Route path="admin/sub-admins"   element={<PrivateRoute roles={['Admin']}><AdminSubAdminsPage /></PrivateRoute>} />
            </Route>

            {/* Fallback */}
            <Route path="*" element={<Navigate to="/dashboard" replace />} />
          </Routes>
        </Suspense>
      </AuthProvider>
    </BrowserRouter>
  );
}
