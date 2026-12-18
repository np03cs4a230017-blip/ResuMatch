import React, { useEffect, useRef } from 'react';
import { NavLink } from 'react-router-dom';
import gsap from 'gsap';
import { ROLE_LABELS } from '../utils/rbac';
import { prefersReducedMotion } from '../utils/animations';

const Sidebar = ({ user, onLogout, isOpen, onClose }) => {
  const navRef = useRef(null);

  useEffect(() => {
    if (prefersReducedMotion() || !navRef.current) return undefined;
    const ctx = gsap.context(() => {
      gsap.from('.rm-nav-link', {
        x: -10,
        opacity: 0,
        duration: 0.32,
        stagger: 0.035,
        ease: 'power2.out',
        clearProps: 'all',
      });
    }, navRef);
    return () => ctx.revert();
  }, []);
  const isSuperAdmin = user?.role === 'super_admin';

  const navItems = [
    { to: '/admin/overview', label: 'Overview', icon: 'bi-speedometer2' },
    ...(isSuperAdmin
      ? [{ to: '/admin/admin-management', label: 'Admin Management', icon: 'bi-shield-lock' }]
      : []),
    { to: '/admin/job-givers', label: 'Job Givers', icon: 'bi-building-check' },
    { to: '/admin/job-approvals', label: 'Job Approvals', icon: 'bi-briefcase' },
    { to: '/admin/job-seekers', label: 'Job Seekers', icon: 'bi-people' },
    { to: '/admin/applications', label: 'Applications', icon: 'bi-inbox' },
    { to: '/admin/settings', label: 'Settings', icon: 'bi-gear' },
  ];

  const initials = (user?.name || 'AD')
    .split(' ')
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <>
      {isOpen && <div className="rm-sidebar-backdrop d-lg-none" onClick={onClose} />}

      <aside className={`rm-sidebar ${isOpen ? 'show' : ''}`}>
        {/* Brand Header */}
        <div className="p-3 border-bottom border-secondary border-opacity-25">
          <div className="d-flex align-items-center justify-content-between">
            <div className="d-flex align-items-center gap-2">
              <div className="rm-brand-badge">
                <i className="bi bi-file-earmark-check-fill" />
              </div>
              <div>
                <div className="fw-bold text-white lh-sm">ResuMatch</div>
                <div className="small text-info-emphasis text-white-50" style={{ fontSize: '0.75rem' }}>
                  Admin Portal
                </div>
              </div>
            </div>
            <button
              type="button"
              className="btn btn-sm btn-outline-light d-lg-none border-0"
              onClick={onClose}
              aria-label="Close navigation"
            >
              <i className="bi bi-x-lg" />
            </button>
          </div>

          <div className="mt-3 px-2 py-1 rounded-3 bg-white bg-opacity-10 d-flex align-items-center justify-content-between">
            <span className="small text-white-50">Role</span>
            <span className="badge bg-primary-subtle text-primary-emphasis fw-semibold">
              {ROLE_LABELS[user?.role] || user?.role}
            </span>
          </div>
        </div>

        {/* Navigation Menu */}
        <div className="p-3 flex-grow-1 overflow-auto">
          <div
            className="text-uppercase text-white-50 fw-semibold mb-2 px-2"
            style={{ fontSize: '0.7rem', letterSpacing: '0.08em' }}
          >
            Menu
          </div>
          <nav ref={navRef} className="d-flex flex-column gap-1">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={onClose}
                className={({ isActive }) => `rm-nav-link ${isActive ? 'active' : ''}`}
              >
                <i className={`bi ${item.icon} fs-6`} />
                <span>{item.label}</span>
              </NavLink>
            ))}
          </nav>
        </div>

        {/* Logged-in Admin Footer */}
        <div className="p-3 border-top border-secondary border-opacity-25">
          <div className="d-flex align-items-center gap-2 mb-3">
            <div className="rm-avatar">{initials}</div>
            <div className="overflow-hidden">
              <div className="fw-semibold text-white text-truncate small">{user?.name || 'Admin'}</div>
              <div className="text-white-50 text-truncate" style={{ fontSize: '0.72rem' }}>
                ID: {user?.id ? `${user.id.slice(0, 8)}...` : 'N/A'}
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={onLogout}
            className="btn btn-outline-light btn-sm w-100 d-flex align-items-center justify-content-center gap-2 rounded-3"
          >
            <i className="bi bi-box-arrow-right" />
            <span>Logout</span>
          </button>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
