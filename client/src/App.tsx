import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ProtectedRoute } from './components/ProtectedRoute';
import { Layout } from './components/Layout';
import { LoginPage } from './pages/LoginPage';
import { RegisterPage } from './pages/RegisterPage';
import { DashboardPage } from './pages/DashboardPage';
import { IdentityEditorPage } from './pages/IdentityEditorPage';
import { PermissionsPage } from './pages/PermissionsPage';
import { ApplicationsPage } from './pages/ApplicationsPage';
import { AuditLogPage } from './pages/AuditLogPage';

function ProtectedPage({ children }: { children: React.ReactNode }) {
  return (
    <ProtectedRoute>
      <Layout>{children}</Layout>
    </ProtectedRoute>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/dashboard" element={<ProtectedPage><DashboardPage /></ProtectedPage>} />
          <Route path="/identities/new" element={<ProtectedPage><IdentityEditorPage /></ProtectedPage>} />
          <Route path="/identities/:id/edit" element={<ProtectedPage><IdentityEditorPage /></ProtectedPage>} />
          <Route path="/permissions" element={<ProtectedPage><PermissionsPage /></ProtectedPage>} />
          <Route path="/applications" element={<ProtectedPage><ApplicationsPage /></ProtectedPage>} />
          <Route path="/audit" element={<ProtectedPage><AuditLogPage /></ProtectedPage>} />
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}
