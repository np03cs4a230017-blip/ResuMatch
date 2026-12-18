import React from 'react';
import { Link } from 'react-router-dom';
import { ROLE_LABELS } from '../utils/rbac';

const Topbar = ({
  user,
  pageTitle = 'Dashboard',
  searchQuery,
  onSearchChange,
  pendingCount = 0,
  onToggleSidebar,
}) => {
  return (
    <header className="rm-topbar px-3 px-lg-4 py-3">
      <div className="d-flex flex-wrap align-items-center justify-content-between gap-3">
        <div className="d-flex align-items-center gap-3">
          <button
            type="button"
            className="btn btn-light border d-lg-none"
            onClick={onToggleSidebar}
            aria-label="Toggle sidebar"
          >
            <i className="bi bi-list fs-5" />
          </button>
          <div>
            <h5 className="mb-0 fw-bold text-dark">Dashboard</h5>
            <div className="text-muted small">{pageTitle}</div>
          </div>
        </div>

        <div className="d-flex align-items-center gap-2 gap-md-3 ms-auto">
          {/* Search Input */}
          <div className="input-group input-group-sm d-none d-sm-flex" style={{ width: '240px' }}>
            <span className="input-group-text bg-light border-end-0 text-muted">
              <i className="bi bi-search" />
            </span>
            <input
              type="search"
              className="form-control bg-light border-start-0"
              placeholder="Search current view..."
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
            />
          </div>

          {/* Notification Bell Dropdown */}
          <div className="dropdown">
            <button
              className="btn btn-light border position-relative rounded-circle d-inline-flex align-items-center justify-content-center"
              style={{ width: '38px', height: '38px' }}
              type="button"
              data-bs-toggle="dropdown"
              aria-expanded="false"
              aria-label="Notifications"
            >
              <i className="bi bi-bell text-dark" />
              {pendingCount > 0 && (
                <span className="position-absolute top-0 start-100 translate-middle badge rounded-pill bg-danger">
                  {pendingCount}
                </span>
              )}
            </button>
            <ul className="dropdown-menu dropdown-menu-end shadow-sm border-0 rounded-3 p-2" style={{ minWidth: '250px' }}>
              <li className="dropdown-header fw-semibold text-dark">Pending Reviews</li>
              <li>
                <Link className="dropdown-item rounded-2 d-flex align-items-center gap-2 py-2" to="/admin/job-givers">
                  <i className="bi bi-building-check text-primary" />
                  <span>Review Pending Job Givers</span>
                </Link>
              </li>
              <li>
                <Link className="dropdown-item rounded-2 d-flex align-items-center gap-2 py-2" to="/admin/job-approvals">
                  <i className="bi bi-briefcase text-warning" />
                  <span>Review Pending Jobs</span>
                </Link>
              </li>
              <li>
                <Link className="dropdown-item rounded-2 d-flex align-items-center gap-2 py-2" to="/admin/applications">
                  <i className="bi bi-inbox text-success" />
                  <span>View Candidate Matches</span>
                </Link>
              </li>
            </ul>
          </div>

          {/* Role Label Pill */}
          <span className="badge bg-primary-subtle text-primary border border-primary-subtle rounded-pill px-3 py-2 fw-semibold">
            <i className="bi bi-person-badge me-1" />
            {ROLE_LABELS[user?.role] || user?.role}
          </span>
        </div>
      </div>
    </header>
  );
};

export default Topbar;
