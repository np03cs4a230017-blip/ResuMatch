import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useOutletContext } from 'react-router-dom';
import gsap from 'gsap';
import api from '../api/api';
import StatCard from '../components/StatCard';
import Table from '../components/Table';
import Badge from '../components/Badge';
import { prefersReducedMotion } from '../utils/animations';

const Overview = () => {
  const { user, searchQuery } = useOutletContext();
  const [stats, setStats] = useState({
    totalJobSeekers: 0,
    totalJobGivers: 0,
    totalJobs: 0,
    totalApplications: 0,
    pendingApprovals: 0,
    recentApplications: [],
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const cardsRowRef = useRef(null);
  const recentCardRef = useRef(null);

  const fetchDashboard = async () => {
    setLoading(true);
    setError('');
    try {
      const { data } = await api.get('/admin/dashboard');
      setStats(data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load dashboard overview.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboard();
  }, []);

  useEffect(() => {
    if (prefersReducedMotion()) return undefined;
    const ctx = gsap.context(() => {
      if (cardsRowRef.current) {
        gsap.from('.rm-stat-col', {
          y: 16,
          opacity: 0,
          duration: 0.4,
          stagger: 0.07,
          ease: 'power2.out',
          clearProps: 'all',
        });
      }
      if (recentCardRef.current) {
        gsap.from(recentCardRef.current, {
          y: 14,
          opacity: 0,
          duration: 0.4,
          delay: 0.16,
          ease: 'power2.out',
          clearProps: 'all',
        });
      }
    });
    return () => ctx.revert();
  }, []);

  const filteredApplications = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = stats.recentApplications || [];
    if (!q) return list;
    return list.filter((item) => {
      const seeker = item.user?.name?.toLowerCase() || '';
      const jobTitle = item.job?.title?.toLowerCase() || '';
      const status = item.status?.toLowerCase() || '';
      return seeker.includes(q) || jobTitle.includes(q) || status.includes(q);
    });
  }, [stats.recentApplications, searchQuery]);

  const statusLabel = (status) => {
    if (status === 'approved') return 'Accepted';
    if (status === 'rejected') return 'Rejected';
    return 'Pending';
  };

  const columns = [
    {
      key: 'user',
      title: 'Job Seeker',
      render: (row) => (
        <div>
          <div className="fw-semibold text-dark">{row.user?.name || 'Unknown User'}</div>
          <div className="text-muted small">{row.user?.email || ''}</div>
        </div>
      ),
    },
    {
      key: 'job',
      title: 'Job',
      render: (row) => (
        <div>
          <div className="fw-medium text-dark">{row.job?.title || 'Untitled Job'}</div>
          <div className="text-muted small">{row.job?.company?.companyName || row.job?.sector || ''}</div>
        </div>
      ),
    },
    {
      key: 'status',
      title: 'Status',
      render: (row) => <Badge type={row.status} text={statusLabel(row.status)} />,
    },
  ];

  return (
    <div className="container-fluid px-0">
      {user?.role === 'viewer_admin' && (
        <div className="alert alert-warning d-flex align-items-center gap-2 rounded-3 shadow-sm mb-4">
          <i className="bi bi-eye-fill fs-5" />
          <span>
            You are signed in as <strong>viewer_admin</strong> (read-only mode). All administrative action buttons are
            disabled across the portal.
          </span>
        </div>
      )}

      {error && (
        <div className="alert alert-danger d-flex align-items-center justify-content-between rounded-3 mb-4">
          <span>
            <i className="bi bi-exclamation-circle-fill me-2" />
            {error}
          </span>
          <button type="button" className="btn btn-sm btn-outline-danger" onClick={fetchDashboard}>
            Retry
          </button>
        </div>
      )}

      <div ref={cardsRowRef} className="row g-3 g-lg-4 mb-4">
        <div className="col-12 col-sm-6 col-xl-3 rm-stat-col">
          <StatCard
            title="Job Seekers"
            value={loading ? '...' : stats.totalJobSeekers}
            icon="bi-people-fill"
            subtitle="Registered candidates"
            iconBg="bg-primary-subtle"
            iconColor="text-primary"
          />
        </div>
        <div className="col-12 col-sm-6 col-xl-3 rm-stat-col">
          <StatCard
            title="Job Givers"
            value={loading ? '...' : stats.totalJobGivers}
            icon="bi-building-fill-check"
            subtitle="Employer organizations"
            iconBg="bg-success-subtle"
            iconColor="text-success"
          />
        </div>
        <div className="col-12 col-sm-6 col-xl-3 rm-stat-col">
          <StatCard
            title="Jobs Posted"
            value={loading ? '...' : stats.totalJobs}
            icon="bi-briefcase-fill"
            subtitle={`${stats.totalApplications} total applications`}
            iconBg="bg-info-subtle"
            iconColor="text-info"
          />
        </div>
        <div className="col-12 col-sm-6 col-xl-3 rm-stat-col">
          <StatCard
            title="Pending Approvals"
            value={loading ? '...' : stats.pendingApprovals}
            icon="bi-hourglass-split"
            subtitle="Companies & jobs awaiting review"
            iconBg="bg-warning-subtle"
            iconColor="text-warning-emphasis"
          />
        </div>
      </div>

      <div ref={recentCardRef} className="rm-card overflow-hidden">
        <div className="p-3 p-lg-4 border-bottom d-flex flex-wrap align-items-center justify-content-between gap-2">
          <div>
            <h6 className="fw-bold mb-0 text-dark">Recent Applications</h6>
            <small className="text-muted">Latest candidate applications</small>
          </div>
          <Link to="/admin/applications" className="btn btn-sm btn-outline-primary rounded-3">
            View All Applications <i className="bi bi-arrow-right ms-1" />
          </Link>
        </div>

        <Table
          columns={columns}
          rows={filteredApplications}
          loading={loading}
          emptyMessage="No recent applications found."
        />
      </div>
    </div>
  );
};

export default Overview;
