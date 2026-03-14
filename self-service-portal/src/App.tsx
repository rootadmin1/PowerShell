import { MsalProvider, AuthenticatedTemplate, UnauthenticatedTemplate } from '@azure/msal-react';
import { PublicClientApplication } from '@azure/msal-browser';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

import { MSAL_CONFIG } from './auth/authConfig';
import { AuthInitializer } from './auth/AuthInitializer';
import { AppLayout } from './components/layout/AppLayout';
import { LoginPage } from './pages/LoginPage';
import { DashboardPage } from './pages/DashboardPage';
import { RunbooksPage } from './pages/RunbooksPage';
import { RunbookDetailPage } from './pages/RunbookDetailPage';
import { JobHistoryPage } from './pages/JobHistoryPage';
import { AdminTenantsPage } from './pages/admin/AdminTenantsPage';
import { AdminRunbooksPage } from './pages/admin/AdminRunbooksPage';
import { AdminGroupsPage } from './pages/admin/AdminGroupsPage';
import { AdminSettingsPage } from './pages/admin/AdminSettingsPage';
import { useUserStore } from './store/userStore';

const msalInstance = new PublicClientApplication(MSAL_CONFIG);
const queryClient = new QueryClient({
  defaultOptions: { queries: { retry: 1, staleTime: 30_000 } },
});

function AdminRoute({ children }: { children: React.ReactNode }) {
  const { profile } = useUserStore();
  if (!profile?.isAdmin) {
    return <Navigate to="/" replace />;
  }
  return <>{children}</>;
}

function AuthenticatedApp() {
  return (
    <AuthInitializer>
      <BrowserRouter>
        <Routes>
          <Route element={<AppLayout />}>
            <Route index element={<DashboardPage />} />
            <Route path="runbooks" element={<RunbooksPage />} />
            <Route path="runbooks/:id" element={<RunbookDetailPage />} />
            <Route path="history" element={<JobHistoryPage />} />

            {/* Admin routes */}
            <Route path="admin">
              <Route
                path="tenants"
                element={<AdminRoute><AdminTenantsPage /></AdminRoute>}
              />
              <Route
                path="runbooks"
                element={<AdminRoute><AdminRunbooksPage /></AdminRoute>}
              />
              <Route
                path="groups"
                element={<AdminRoute><AdminGroupsPage /></AdminRoute>}
              />
              <Route
                path="settings"
                element={<AdminRoute><AdminSettingsPage /></AdminRoute>}
              />
            </Route>

            <Route path="*" element={<Navigate to="/" replace />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </AuthInitializer>
  );
}

export default function App() {
  return (
    <MsalProvider instance={msalInstance}>
      <QueryClientProvider client={queryClient}>
        <AuthenticatedTemplate>
          <AuthenticatedApp />
        </AuthenticatedTemplate>
        <UnauthenticatedTemplate>
          <LoginPage />
        </UnauthenticatedTemplate>
      </QueryClientProvider>
    </MsalProvider>
  );
}
