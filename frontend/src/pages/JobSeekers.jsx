import React, { useEffect, useMemo, useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import api from '../api/api';
import Table from '../components/Table';
import Badge from '../components/Badge';
import { hasPermission, PERMISSIONS } from '../utils/rbac';

const JobSeekers = () => {
  const { user, searchQuery, showToast } = useOutletContext();
  const [seekers, setSeekers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState(null);
  const [error, setError] = useState('');

  const canBlockSeekers = hasPermission(user?.role, PERMISSIONS.blockJobSeekers);

  const fetchSeekers = async () => {
    setLoading(true);
    setError('');
    try {
      const { data } = await api.get('/admin/users');
      setSeekers(data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load job seekers.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSeekers();
  }, []);

  const handleToggleBlock = async (seeker) => {
    if (!canBlockSeekers) return;
    setBusyId(seeker._id);
    try {
      const { data } = await api.put(`/admin/users/${seeker._id}/block`);
      setSeekers((prev) => prev.map((u) => (u._id === seeker._id ? data : u)));
      showToast(
        `${data.name} has been ${data.isBlocked ? 'blocked' : 'unblocked'}.`,
        data.isBlocked ? 'warning' : 'success'
      );
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to update job seeker status.', 'danger');
    } finally {
      setBusyId(null);
    }
  };

  const filteredSeekers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return seekers;
    return seekers.filter(
      (u) =>
        u.name?.toLowerCase().includes(q) ||
        u.email?.toLowerCase().includes(q) ||
        (u.isBlocked ? 'blocked' : 'active').includes(q)
    );
  }, [seekers, searchQuery]);

  const columns = [
    {
      key: 'name',
      title: 'Name',
      render: (row) => (
        <div>
          <div className="fw-semibold text-dark">{row.name}</div>
          {row.username && <div className="text-muted small">@{row.username}</div>}
        </div>
      ),
    },
    { key: 'email', title: 'Email' },
    {
      key: 'status',
      title: 'Status',
      render: (row) => (
        <Badge type={row.isBlocked ? 'blocked' : 'active'} text={row.isBlocked ? 'blocked' : 'active'} />
      ),
    },
    {
      key: 'actions',
      title: 'Action',
      render: (row) => (
        <button
          type="button"
          className="btn btn-sm btn-outline-warning fw-medium"
          disabled={!canBlockSeekers || busyId === row._id}
          title={!canBlockSeekers ? 'Insufficient permissions' : 'Toggle block status'}
          onClick={() => handleToggleBlock(row)}
        >
          <i className={`bi ${row.isBlocked ? 'bi-unlock' : 'bi-slash-circle'} me-1`} />
          {row.isBlocked ? 'Unblock' : 'Block'}
        </button>
      ),
    },
  ];

  return (
    <div className="container-fluid px-0">
      {!canBlockSeekers && (
        <div className="alert alert-warning d-flex align-items-center gap-2 rounded-3 shadow-sm mb-4">
          <i className="bi bi-exclamation-triangle-fill fs-5" />
          <span>
            You don&apos;t have permission to block or unblock job seekers. (Need <code>user_admin</code> or{' '}
            <code>super_admin</code>)
          </span>
        </div>
      )}

      {error && <div className="alert alert-danger rounded-3 mb-4">{error}</div>}

      <div className="rm-card overflow-hidden">
        <div className="p-3 p-lg-4 border-bottom">
          <h6 className="fw-bold mb-0">Job Seekers ({filteredSeekers.length})</h6>
          <small className="text-muted">Manage candidate access across the ResuMatch platform</small>
        </div>

        <Table columns={columns} rows={filteredSeekers} loading={loading} emptyMessage="No job seekers found." />
      </div>
    </div>
  );
};

export default JobSeekers;
