import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AliaProvider, useAlia } from '@/context/AppContext';
import Layout from '@/components/Layout';
import Login from '@/pages/Login';
import Dashboard from '@/pages/Dashboard';
import SubmitInnovation from '@/pages/SubmitInnovation';
import InnovationsList from '@/pages/InnovationsList';
import Approvals from '@/pages/Approvals';
import Assignments from '@/pages/Assignments';
import MyTasks from '@/pages/MyTasks';
import Notifications from '@/pages/Notifications';
import Reports from '@/pages/Reports';
import UserManagement from '@/pages/UserManagement';
import AuditLogs from '@/pages/AuditLogs';
import Settings from '@/pages/Settings';
import type { Role } from '@/types';

const ROUTES: Array<{ path: string; element: React.ReactNode; roles: Role[] }> = [
  { path: '/dashboard', element: <Dashboard />, roles: ['Super Admin', 'Innovation Manager', 'Tower Lead', 'Employee', 'Project Manager', 'Management'] },
  { path: '/submit', element: <SubmitInnovation />, roles: ['Employee', 'Tower Lead', 'Super Admin'] },
  { path: '/innovations', element: <InnovationsList />, roles: ['Super Admin', 'Innovation Manager', 'Tower Lead', 'Project Manager', 'Management'] },
  { path: '/approvals', element: <Approvals />, roles: ['Tower Lead', 'Super Admin', 'Innovation Manager'] },
  { path: '/assignments', element: <Assignments />, roles: ['Super Admin', 'Innovation Manager', 'Tower Lead', 'Project Manager'] },
  { path: '/my-tasks', element: <MyTasks />, roles: ['Employee', 'Super Admin'] },
  { path: '/notifications', element: <Notifications />, roles: ['Super Admin', 'Innovation Manager', 'Project Manager', 'Tower Lead', 'Employee'] },
  { path: '/reports', element: <Reports />, roles: ['Super Admin', 'Innovation Manager', 'Management'] },
  { path: '/users', element: <UserManagement />, roles: ['Super Admin'] },
  { path: '/audit-logs', element: <AuditLogs />, roles: ['Super Admin', 'Innovation Manager'] },
  { path: '/settings', element: <Settings />, roles: ['Super Admin', 'Innovation Manager', 'Tower Lead', 'Employee', 'Project Manager', 'Management'] },
];

function Gate({ roles, children }: { roles: Role[]; children: React.ReactNode }) {
  const { currentUser } = useAlia();
  if (!currentUser || !roles.includes(currentUser.role)) {
    return <Navigate to={currentUser ? '/dashboard' : '/login'} replace />;
  }
  return <>{children}</>;
}

function Shell() {
  const { currentUser, authLoading } = useAlia();

  if (authLoading) {
    return (
      <div className="min-vh-100 d-flex align-items-center justify-content-center text-secondary small">
        Loading AI ALIA…
      </div>
    );
  }

  if (!currentUser) {
    return (
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    );
  }

  return (
    <Routes>
      {ROUTES.map((r) => (
        <Route
          key={r.path}
          path={r.path}
          element={
            <Gate roles={r.roles}>
              <Layout>{r.element}</Layout>
            </Gate>
          }
        />
      ))}
      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  );
}

export default function App() {
  return (
    <AliaProvider>
      <BrowserRouter>
        <Shell />
      </BrowserRouter>
    </AliaProvider>
  );
}
