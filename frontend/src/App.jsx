import React, { useCallback, useEffect, useState } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import ProtectedRoute from './components/ProtectedRoute';
import AdminLayout from './layouts/AdminLayout';
import AdminLogin from './pages/AdminLogin';
import Overview from './pages/Overview';
import AdminManagement from './pages/AdminManagement';
import JobGivers from './pages/JobGivers';
import JobApprovals from './pages/JobApprovals';
import JobSeekers from './pages/JobSeekers';
import Applications from './pages/Applications';
import Settings from './pages/Settings';

const readStoredAuth = () => {
  const token = localStorage.getItem('adminToken');
  const rawUser = localStorage.getItem('adminUser');
  if (!token || !rawUser) return { token: null, user: null };
  try {
    return { token, user: JSON.parse(rawUser) };
  } catch {
    return { token: null, user: null };
  }
};

const App = () => {
  const [auth, setAuth] = useState(readStoredAuth);

  const handleLogin = useCallback((token, adminUser) => {
    localStorage.setItem('adminToken', token);
    localStorage.setItem('adminUser', JSON.stringify(adminUser));
    setAuth({ token, user: adminUser });
  }, []);

  const handleLogout = useCallback(() => {
    localStorage.removeItem('adminToken');
    localStorage.removeItem('adminUser');
    setAuth({ token: null, user: null });
  }, []);

  useEffect(() => {
    const onUnauthorized = () => {
      handleLogout();
    };
    window.addEventListener('resumatch:unauthorized', onUnauthorized);
    return () => window.removeEventListener('resumatch:unauthorized', onUnauthorized);
  }, [handleLogout]);

  return (
    <Routes>
      <Route path="/" element={<Navigate to="/admin/overview" replace />} />
      <Route path="/admin/login" element={<AdminLogin token={auth.token} onLogin={handleLogin} />} />

      <Route
        path="/admin"
        element={
          <ProtectedRoute user={auth.user} token={auth.token}>
            <AdminLayout user={auth.user} onLogout={handleLogout} />
          </ProtectedRoute>
        }
      >
        <Route index element={<Navigate to="overview" replace />} />
        <Route path="overview" element={<Overview />} />
        <Route
          path="admin-management"
          element={
            <ProtectedRoute user={auth.user} token={auth.token} allowedRoles={['super_admin']}>
              <AdminManagement />
            </ProtectedRoute>
          }
        />
        <Route path="job-givers" element={<JobGivers />} />
        <Route path="job-approvals" element={<JobApprovals />} />
        <Route path="job-seekers" element={<JobSeekers />} />
        <Route path="applications" element={<Applications />} />
        <Route path="settings" element={<Settings />} />
      </Route>

      <Route path="*" element={<Navigate to="/admin/overview" replace />} />
    </Routes>
  );
};

export default App;
