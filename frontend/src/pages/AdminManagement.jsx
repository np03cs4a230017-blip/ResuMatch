import React, { useEffect, useMemo, useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import api from '../api/api';
import Table from '../components/Table';
import Badge from '../components/Badge';
import { ROLE_LABELS } from '../utils/rbac';

const ROLES = ['super_admin', 'sector_admin', 'employer_admin', 'user_admin', 'viewer_admin'];

const AdminManagement = () => {
  const { user, searchQuery, showToast } = useOutletContext();
  const [admins, setAdmins] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [busyId, setBusyId] = useState(null);
  const [error, setError] = useState('');

  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    role: 'sector_admin',
  });

  const isSuperAdmin = user?.role === 'super_admin';

  const fetchAdmins = async () => {
    setLoading(true);
    setError('');
    try {
      const { data } = await api.get('/admin/admins');
      setAdmins(data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load administrators.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isSuperAdmin) {
      fetchAdmins();
    } else {
      setLoading(false);
    }
  }, [isSuperAdmin]);

  const handleCreateAdmin = async (e) => {
    e.preventDefault();
    if (!isSuperAdmin) return;

    setSubmitting(true);
    try {
      const { data } = await api.post('/admin/admins', form);
      setAdmins((prev) => [data, ...prev]);
      setForm({ name: '', email: '', password: '', role: 'sector_admin' });
      showToast(`Admin "${data.name}" created successfully.`);
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to create admin.', 'danger');
    } finally {
      setSubmitting(false);
    }
  };

  const handleRoleChange = async (adminId, newRole) => {
    setBusyId(adminId);
    try {
      const { data } = await api.put(`/admin/admins/${adminId}`, { role: newRole });
      setAdmins((prev) => prev.map((a) => (a._id === adminId ? data : a)));
      showToast(`Updated role for ${data.name} to ${newRole}.`);
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to update role.', 'danger');
    } finally {
      setBusyId(null);
    }
  };

  const handleToggleBlock = async (admin) => {
    const nextStatus = admin.status === 'active' ? 'blocked' : 'active';
    setBusyId(admin._id);
    try {
      const { data } = await api.put(`/admin/admins/${admin._id}`, { status: nextStatus });
      setAdmins((prev) => prev.map((a) => (a._id === admin._id ? data : a)));
      showToast(`Admin "${data.name}" is now ${data.status}.`);
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to update admin status.', 'danger');
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (admin) => {
    if (admin._id === user?.id) {
      showToast('Super admin cannot delete themselves.', 'warning');
      return;
    }

    setBusyId(admin._id);
    try {
      await api.delete(`/admin/admins/${admin._id}`);
      setAdmins((prev) => prev.filter((a) => a._id !== admin._id));
      showToast(`Admin "${admin.name}" removed.`);
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to delete admin.', 'danger');
    } finally {
      setBusyId(null);
    }
  };

  const filteredAdmins = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return admins;
    return admins.filter(
      (a) =>
        a.name?.toLowerCase().includes(q) ||
        a.email?.toLowerCase().includes(q) ||
        a.role?.toLowerCase().includes(q)
    );
  }, [admins, searchQuery]);

  if (!isSuperAdmin) {
    return (
      <div className="alert alert-warning d-flex align-items-center gap-2 rounded-3 shadow-sm">
        <i className="bi bi-exclamation-triangle-fill fs-5" />
        <span>You don&apos;t have permission to manage admins. (Need super_admin)</span>
      </div>
    );
  }

  const columns = [
    {
      key: 'name',
      title: 'Name',
      render: (row) => (
        <div className="d-flex align-items-center gap-2">
          <div className="fw-semibold text-dark">{row.name}</div>
          {row._id === user?.id && <span className="badge bg-info-subtle text-info-emphasis">You</span>}
        </div>
      ),
    },
    { key: 'email', title: 'Email' },
    {
      key: 'role',
      title: 'Role',
      render: (row) => (
        <select
          className="form-select form-select-sm"
          style={{ minWidth: '170px' }}
          value={row.role}
          disabled={busyId === row._id || row._id === user?.id}
          onChange={(e) => handleRoleChange(row._id, e.target.value)}
        >
          {ROLES.map((r) => (
            <option key={r} value={r}>
              {ROLE_LABELS[r]}
            </option>
          ))}
        </select>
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
        const isSelf = row._id === user?.id;
        return (
          <div className="d-flex flex-wrap gap-2">
            <button
              type="button"
              className="btn btn-sm btn-outline-warning fw-medium"
              disabled={busyId === row._id || isSelf}
              title={isSelf ? 'You cannot block your own account' : 'Toggle block status'}
              onClick={() => handleToggleBlock(row)}
            >
              <i className={`bi ${row.status === 'active' ? 'bi-slash-circle' : 'bi-check-circle'} me-1`} />
              {row.status === 'active' ? 'Block' : 'Unblock'}
            </button>
            <button
              type="button"
              className="btn btn-sm btn-danger fw-medium"
              disabled={busyId === row._id || isSelf}
              title={isSelf ? 'Super admin cannot delete themselves' : 'Delete admin'}
              onClick={() => handleDelete(row)}
            >
              <i className="bi bi-trash me-1" />
              Delete
            </button>
          </div>
        );
      },
    },
  ];

  return (
    <div className="container-fluid px-0">
      {error && <div className="alert alert-danger rounded-3 mb-4">{error}</div>}

      {/* Add Admin Card */}
      <div className="rm-card p-3 p-lg-4 mb-4">
        <h6 className="fw-bold text-dark mb-3">
          <i className="bi bi-person-plus-fill text-primary me-2" />
          Add New Administrator
        </h6>
        <form onSubmit={handleCreateAdmin} className="row g-3 align-items-end">
          <div className="col-12 col-md-3">
            <label className="form-label small fw-semibold text-secondary">Full Name</label>
            <input
              type="text"
              className="form-control"
              placeholder="e.g. Ali Raza"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              required
            />
          </div>
          <div className="col-12 col-md-3">
            <label className="form-label small fw-semibold text-secondary">Email</label>
            <input
              type="email"
              className="form-control"
              placeholder="ali@resumatch.io"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              required
            />
          </div>
          <div className="col-12 col-md-2">
            <label className="form-label small fw-semibold text-secondary">Password</label>
            <input
              type="password"
              className="form-control"
              placeholder="Min 6 chars"
              minLength={6}
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              required
            />
          </div>
          <div className="col-12 col-md-2">
            <label className="form-label small fw-semibold text-secondary">Role</label>
            <select
              className="form-select"
              value={form.role}
              onChange={(e) => setForm({ ...form, role: e.target.value })}
            >
              {ROLES.map((r) => (
                <option key={r} value={r}>
                  {ROLE_LABELS[r]}
                </option>
              ))}
            </select>
          </div>
          <div className="col-12 col-md-2">
            <button
              type="submit"
              disabled={submitting}
              className="btn btn-primary w-100 fw-semibold"
              style={{ backgroundColor: '#4f46e5', borderColor: '#4f46e5' }}
            >
              {submitting ? 'Adding...' : 'Add Admin'}
            </button>
          </div>
        </form>
      </div>

      {/* Admins Table */}
      <div className="rm-card overflow-hidden">
        <div className="p-3 p-lg-4 border-bottom d-flex align-items-center justify-content-between">
          <div>
            <h6 className="fw-bold mb-0">Administrators ({filteredAdmins.length})</h6>
            <small className="text-muted">Manage portal roles and account status</small>
          </div>
        </div>
        <Table columns={columns} rows={filteredAdmins} loading={loading} emptyMessage="No admins found." />
      </div>
    </div>
  );
};

export default AdminManagement;
