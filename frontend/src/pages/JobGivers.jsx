import React, { useEffect, useMemo, useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import api from '../api/api';
import Table from '../components/Table';
import Badge from '../components/Badge';
import { hasPermission, PERMISSIONS } from '../utils/rbac';

const JobGivers = () => {
  const { user, searchQuery, showToast, refreshPendingCount } = useOutletContext();
  const [employers, setEmployers] = useState([]);
  const [statusFilter, setStatusFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState(null);
  const [error, setError] = useState('');

  const canApprove = hasPermission(user?.role, PERMISSIONS.approveJobGivers);

  const fetchJobGivers = async () => {
    setLoading(true);
    setError('');
    try {
      const { data } = await api.get('/admin/job-givers');
      setEmployers(data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load job givers.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchJobGivers();
  }, []);

  const handleStatusUpdate = async (employer, status) => {
    if (!canApprove) return;
    setBusyId(employer._id);
    try {
      const { data } = await api.put(`/admin/job-givers/${employer._id}/status`, { status });
      setEmployers((prev) => prev.map((e) => (e._id === employer._id ? data : e)));
      refreshPendingCount();
      showToast(
        `Company "${data.companyName}" ${status === 'active' ? 'approved (active)' : 'rejected'}.`,
        status === 'active' ? 'success' : 'warning'
      );
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to update company status.', 'danger');
    } finally {
      setBusyId(null);
    }
  };

  const filteredEmployers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return employers.filter((emp) => {
      const matchesStatus = statusFilter === 'all' || emp.status === statusFilter;
      const matchesSearch =
        !q ||
        emp.companyName?.toLowerCase().includes(q) ||
        emp.email?.toLowerCase().includes(q) ||
        emp.sector?.toLowerCase().includes(q);
      return matchesStatus && matchesSearch;
    });
  }, [employers, statusFilter, searchQuery]);

  const columns = [
    {
      key: 'companyName',
      title: 'Company',
      render: (row) => <div className="fw-semibold text-dark">{row.companyName}</div>,
    },
    { key: 'email', title: 'Email' },
    {
      key: 'sector',
      title: 'Sector',
      render: (row) => <span className="badge bg-light text-dark border">{row.sector}</span>,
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
        const disabled = !canApprove || !isPending || busyId === row._id;
        return (
          <div className="d-flex flex-wrap gap-2">
            <button
              type="button"
              className="btn btn-sm btn-success fw-medium"
              disabled={disabled}
              title={!canApprove ? 'Insufficient permissions' : !isPending ? 'Only pending companies can be approved' : 'Approve company'}
              onClick={() => handleStatusUpdate(row, 'active')}
            >
              <i className="bi bi-check-lg me-1" />
              Approve
            </button>
            <button
              type="button"
              className="btn btn-sm btn-danger fw-medium"
              disabled={disabled}
              title={!canApprove ? 'Insufficient permissions' : !isPending ? 'Only pending companies can be rejected' : 'Reject company'}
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
      {!canApprove && (
        <div className="alert alert-warning d-flex align-items-center gap-2 rounded-3 shadow-sm mb-4">
          <i className="bi bi-exclamation-triangle-fill fs-5" />
          <span>
            You don&apos;t have permission to approve or reject companies. (Need <code>employer_admin</code> or{' '}
            <code>super_admin</code>)
          </span>
        </div>
      )}

      {error && <div className="alert alert-danger rounded-3 mb-4">{error}</div>}

      <div className="rm-card overflow-hidden">
        <div className="p-3 p-lg-4 border-bottom d-flex flex-wrap align-items-center justify-content-between gap-3">
          <div>
            <h6 className="fw-bold mb-0">Registered Companies ({filteredEmployers.length})</h6>
            <small className="text-muted">Companies must be approved (active) before their jobs can be published</small>
          </div>

          <div className="btn-group btn-group-sm" role="group">
            {['all', 'pending', 'active', 'rejected'].map((tab) => (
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

        <Table columns={columns} rows={filteredEmployers} loading={loading} emptyMessage="No job givers found." />
      </div>
    </div>
  );
};

export default JobGivers;
