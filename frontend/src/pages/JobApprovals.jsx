import React, { useEffect, useMemo, useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import api from '../api/api';
import Table from '../components/Table';
import Badge from '../components/Badge';
import { hasPermission, PERMISSIONS } from '../utils/rbac';

const JobApprovals = () => {
  const { user, searchQuery, showToast, refreshPendingCount } = useOutletContext();
  const [jobs, setJobs] = useState([]);
  const [statusFilter, setStatusFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState(null);
  const [error, setError] = useState('');

  const canApproveJobs = hasPermission(user?.role, PERMISSIONS.approveJobs);

  const fetchJobs = async () => {
    setLoading(true);
    setError('');
    try {
      const { data } = await api.get('/admin/jobs');
      setJobs(data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load job posts.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchJobs();
  }, []);

  const handleStatusUpdate = async (job, status) => {
    if (!canApproveJobs) return;
    setBusyId(job._id);
    try {
      const { data } = await api.put(`/admin/jobs/${job._id}/status`, { status });
      setJobs((prev) => prev.map((j) => (j._id === job._id ? data : j)));
      refreshPendingCount();
      showToast(
        `Job "${data.title}" ${status === 'approved' ? 'approved' : 'rejected'}.`,
        status === 'approved' ? 'success' : 'warning'
      );
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to update job status.', 'danger');
    } finally {
      setBusyId(null);
    }
  };

  const filteredJobs = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return jobs.filter((job) => {
      const matchesStatus = statusFilter === 'all' || job.status === statusFilter;
      const matchesSearch =
        !q ||
        job.title?.toLowerCase().includes(q) ||
        job.sector?.toLowerCase().includes(q) ||
        job.company?.companyName?.toLowerCase().includes(q);
      return matchesStatus && matchesSearch;
    });
  }, [jobs, statusFilter, searchQuery]);

  const columns = [
    {
      key: 'title',
      title: 'Title',
      render: (row) => (
        <div>
          <div className="fw-semibold text-dark">{row.title}</div>
          <div className="text-muted small text-truncate" style={{ maxWidth: '280px' }}>
            {row.description}
          </div>
        </div>
      ),
    },
    {
      key: 'sector',
      title: 'Sector',
      render: (row) => <span className="badge bg-light text-dark border">{row.sector}</span>,
    },
    {
      key: 'company',
      title: 'Posted By',
      render: (row) => (
        <div>
          <div className="fw-medium text-dark">{row.company?.companyName || 'Unknown Company'}</div>
          {row.company?.status && row.company.status !== 'active' && (
            <small className="text-danger">Company status: {row.company.status}</small>
          )}
        </div>
      ),
    },
    {
      key: 'status',
      title: 'Status',
      render: (row) => <Badge type={row.status} text={row.status} />,
    },
    {
      key: 'actions',
      title: 'Actions',
      render: (row) => {
        const isPending = row.status === 'pending';
        const disabled = !canApproveJobs || !isPending || busyId === row._id;
        return (
          <div className="d-flex flex-wrap gap-2">
            <button
              type="button"
              className="btn btn-sm btn-success fw-medium"
              disabled={disabled}
              title={!canApproveJobs ? 'Insufficient permissions' : !isPending ? 'Only pending jobs can be approved' : 'Approve job'}
              onClick={() => handleStatusUpdate(row, 'approved')}
            >
              <i className="bi bi-check-lg me-1" />
              Approve
            </button>
            <button
              type="button"
              className="btn btn-sm btn-danger fw-medium"
              disabled={disabled}
              title={!canApproveJobs ? 'Insufficient permissions' : !isPending ? 'Only pending jobs can be rejected' : 'Reject job'}
              onClick={() => handleStatusUpdate(row, 'rejected')}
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
      {!canApproveJobs && (
        <div className="alert alert-warning d-flex align-items-center gap-2 rounded-3 shadow-sm mb-4">
          <i className="bi bi-exclamation-triangle-fill fs-5" />
          <span>
            You don&apos;t have permission to approve jobs. (Need <code>sector_admin</code> or{' '}
            <code>super_admin</code>)
          </span>
        </div>
      )}

      {error && <div className="alert alert-danger rounded-3 mb-4">{error}</div>}

      <div className="rm-card overflow-hidden">
        <div className="p-3 p-lg-4 border-bottom d-flex flex-wrap align-items-center justify-content-between gap-3">
          <div>
            <h6 className="fw-bold mb-0">Job Posts ({filteredJobs.length})</h6>
            <small className="text-muted">Review and moderate job listings submitted by approved employers</small>
          </div>

          <div className="btn-group btn-group-sm" role="group">
            {['all', 'pending', 'approved', 'rejected'].map((tab) => (
              <button
                key={tab}
                type="button"
                className={`btn text-capitalize ${
                  statusFilter === tab ? 'btn-primary' : 'btn-outline-secondary'
                }`}
                onClick={() => setStatusFilter(tab)}
              >
                {tab}
              </button>
            ))}
          </div>
        </div>

        <Table columns={columns} rows={filteredJobs} loading={loading} emptyMessage="No job posts found." />
      </div>
    </div>
  );
};

export default JobApprovals;
