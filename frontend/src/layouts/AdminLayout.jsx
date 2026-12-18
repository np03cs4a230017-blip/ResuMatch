import React, { useEffect, useRef, useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import gsap from 'gsap';
import Sidebar from '../components/Sidebar';
import Topbar from '../components/Topbar';
import ToastMessage from '../components/ToastMessage';
import api from '../api/api';
import { prefersReducedMotion } from '../utils/animations';

const PAGE_TITLES = {
  '/admin/overview': 'Platform Overview & Analytics',
  '/admin/admin-management': 'Admin Management (Super Admin)',
  '/admin/job-givers': 'Job Givers & Company Approvals',
  '/admin/job-approvals': 'Job Post Moderation',
  '/admin/job-seekers': 'Job Seekers Directory',
  '/admin/applications': 'Resume-to-Job Applications',
  '/admin/settings': 'Matching Engine & Portal Settings',
};

const AdminLayout = ({ user, onLogout }) => {
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [pendingCount, setPendingCount] = useState(0);
  const [toast, setToast] = useState(null);
  const mainRef = useRef(null);

  const pageTitle = PAGE_TITLES[location.pathname] || 'Admin Portal';

  const showToast = (message, variant = 'success') => {
    setToast({ message, variant, id: Date.now() });
  };

  const refreshPendingCount = async () => {
    try {
      const { data } = await api.get('/admin/dashboard');
      setPendingCount(data.pendingApprovals || 0);
    } catch {
      // Ignore silent badge refresh failures
    }
  };

  useEffect(() => {
    setSearchQuery('');
    refreshPendingCount();
    if (prefersReducedMotion() || !mainRef.current) return undefined;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        mainRef.current,
        { y: 10, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.3, ease: 'power2.out', clearProps: 'transform' }
      );
    }, mainRef);
    return () => ctx.revert();
  }, [location.pathname]);

  return (
    <div className="min-vh-100">
      <Sidebar
        user={user}
        onLogout={onLogout}
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      <div className="rm-main-wrapper">
        <Topbar
          user={user}
          pageTitle={pageTitle}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          pendingCount={pendingCount}
          onToggleSidebar={() => setSidebarOpen((prev) => !prev)}
        />

        <main ref={mainRef} className="p-3 p-lg-4 flex-grow-1">
          <Outlet
            context={{
              user,
              searchQuery,
              showToast,
              refreshPendingCount,
            }}
          />
        </main>
      </div>

      <ToastMessage toast={toast} onClose={() => setToast(null)} />
    </div>
  );
};

export default AdminLayout;
