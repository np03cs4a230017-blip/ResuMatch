import React, { useEffect, useMemo, useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import api from '../api/api';
import Table from '../components/Table';
import Badge from '../components/Badge';
import { hasPermission, PERMISSIONS } from '../utils/rbac';

const Applications = () => {
  const { user, searchQuery, showToast } = useOutletContext();
  const [applications, setApplications] = useState([]);
  const [statusFilter, setStatusFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState(null);
  const [error, setError] = useState('');

  const canDecide = hasPermission(user?.role, PERMISSIONS.decideApplications);

  const fetchApplications = async () => {
    setLoading(true);
    setError('');
    try {
      const { data } = await api.get('/admin/applications');
      setApplications(data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load applications.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchApplications();
  }, []);

  const handleDecision = async (app, status) => {
    if (!canDecide) return;
    setBusyId(app._id);
    try {
      const { data } = await api.put(`/admin/applications/${app._id}/status`, { status });
      setApplications((prev) => prev.map((a) => (a._id === app._id ? data : a)));
      showToast(
        `Application for "${data.user?.name || 'Candidate'}" marked as ${
          status === 'approved' ? 'Accepted' : 'Rejected'
        }.`,
        status === 'approved' ? 'success' : 'warning'
      );
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to update application status.', 'danger');
    } finally {
      setBusyId(null);
    }
  };

  const filteredApplications = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return applications.filter((app) => {
      const matchesStatus = statusFilter === 'all' || app.status === statusFilter;
      const matchesSearch =
        !q ||
        app.user?.name?.toLowerCase().includes(q) ||
        app.job?.title?.toLowerCase().includes(q) ||
        app.job?.company?.companyName?.toLowerCase().includes(q);
      return matchesStatus && matchesSearch;
    });
  }, [applications, statusFilter, searchQuery]);

  const formatStatusText = (status) => {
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
          <div className="fw-semibold text-dark">{row.user?.name || 'Unknown Candidate'}</div>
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
          <div className="text-muted small">
            {row.job?.company?.companyName || ''} {row.job?.sector ? `• ${row.job.sector}` : ''}
          </div>
        </div>
      ),
    },
    {
      key: 'status',
      title: 'Status',
      render: (row) => <Badge type={row.status} text={formatStatusText(row.status)} />,
    },
    {
      key: 'actions',
      title: 'Actions',
      render: (row) => {
        const disabled = !canDecide || busyId === row._id;
        return (
          <div className="d-flex flex-wrap gap-2">
            <button
              type="button"
              className="btn btn-sm btn-success fw-medium"
              disabled={disabled || row.status === 'approved'}
              title={!canDecide ? 'Insufficient permissions' : 'Accept candidate'}
              onClick={() => handleDecision(row, 'approved')}
            >
              <i className="bi bi-check-lg me-1" />
              Accept
            </button>
            <button
              type="button"
              className="btn btn-sm btn-danger fw-medium"
              disabled={disabled || row.status === 'rejected'}
              title={!canDecide ? 'Insufficient permissions' : 'Reject candidate'}
              onClick={() => handleDecision(row, 'rejected')}
            >
              <i className="bi bi-x-lg me-1" />
              Reject
            </button>
          </div>
        );
      },
    },
  ];

  return (
    <div className="container-fluid px-0">
      {!canDecide && (
        <div className="alert alert-warning d-flex align-items-center gap-2 rounded-3 shadow-sm mb-4">
          <i className="bi bi-exclamation-triangle-fill fs-5" />
          <span>
            You don&apos;t have permission to accept or reject candidates. (Need <code>sector_admin</code>,{' '}
            <code>employer_admin</code>, or <code>super_admin</code>)
          </span>
        </div>
      )}

      {error && <div className="alert alert-danger rounded-3 mb-4">{error}</div>}

      <div className="rm-card overflow-hidden">
        <div className="p-3 p-lg-4 border-bottom d-flex flex-wrap align-items-center justify-content-between gap-3">
          <div>
            <h6 className="fw-bold mb-0">Candidate Applications ({filteredApplications.length})</h6>
            <small className="text-muted">Review and moderate candidate applications</small>
          </div>

          <div className="btn-group btn-group-sm" role="group">
            {[
              { key: 'all', label: 'All' },
              { key: 'pending', label: 'Pending' },
              { key: 'approved', label: 'Accepted' },
              { key: 'rejected', label: 'Rejected' },
            ].map((tab) => (
              <button
                key={tab.key}
                type="button"
                className={`btn ${statusFilter === tab.key ? 'btn-primary' : 'btn-outline-secondary'}`}
                onClick={() => setStatusFilter(tab.key)}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <Table columns={columns} rows={filteredApplications} loading={loading} emptyMessage="No applications found." />
      </div>
    </div>
  );
};

export default Applications;
