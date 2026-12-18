import React, { useEffect, useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import api from '../api/api';
import { hasPermission, PERMISSIONS } from '../utils/rbac';

const Settings = () => {
  const { user, showToast } = useOutletContext();
  const [form, setForm] = useState({
    portalName: 'ResuMatch Admin Portal',
    approvalMode: 'manual',
    weightExperience: 40,
    weightSkills: 40,
    weightEducation: 20,
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const canUpdate = hasPermission(user?.role, PERMISSIONS.updateSettings);

  const totalWeight =
    Number(form.weightExperience || 0) +
    Number(form.weightSkills || 0) +
    Number(form.weightEducation || 0);

  const isWeightValid = totalWeight === 100;

  const fetchSettings = async () => {
    setLoading(true);
    setError('');
    try {
      const { data } = await api.get('/admin/settings');
      setForm({
        portalName: data.portalName || 'ResuMatch Admin Portal',
        approvalMode: data.approvalMode || 'manual',
        weightExperience: data.weightExperience ?? 40,
        weightSkills: data.weightSkills ?? 40,
        weightEducation: data.weightEducation ?? 20,
      });
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load settings.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSettings();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!canUpdate) return;

    if (!isWeightValid) {
      showToast('Matching weights must sum to exactly 100%.', 'danger');
      return;
    }

    setSaving(true);
    try {
      const payload = {
        portalName: form.portalName,
        approvalMode: form.approvalMode,
        weightExperience: Number(form.weightExperience),
        weightSkills: Number(form.weightSkills),
        weightEducation: Number(form.weightEducation),
      };
      const { data } = await api.put('/admin/settings', payload);
      setForm({
        portalName: data.portalName,
        approvalMode: data.approvalMode,
        weightExperience: data.weightExperience,
        weightSkills: data.weightSkills,
        weightEducation: data.weightEducation,
      });
      showToast('Portal & matching settings saved successfully.');
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to save settings.', 'danger');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="container-fluid px-0">
      {!canUpdate && (
        <div className="alert alert-warning d-flex align-items-center gap-2 rounded-3 shadow-sm mb-4">
          <i className="bi bi-exclamation-triangle-fill fs-5" />
          <span>
            You don&apos;t have permission to update settings. (Need <code>super_admin</code> — read-only view)
          </span>
        </div>
      )}

      {error && <div className="alert alert-danger rounded-3 mb-4">{error}</div>}

      <div className="row g-4">
        <div className="col-12 col-lg-8">
          <div className="rm-card p-4">
            <h6 className="fw-bold text-dark mb-1">Platform & Matching Configuration</h6>
            <p className="text-muted small mb-4">
              Configure portal branding, default moderation workflow, and resume matching score weights.
            </p>

            {loading ? (
              <div className="py-5 text-center text-muted">
                <div className="spinner-border spinner-border-sm text-primary me-2" />
                Loading settings...
              </div>
            ) : (
              <form onSubmit={handleSubmit}>
                <div className="row g-3 mb-4">
                  <div className="col-12 col-md-7">
                    <label className="form-label small fw-semibold text-secondary">Portal Name</label>
                    <input
                      type="text"
                      className="form-control"
                      value={form.portalName}
                      disabled={!canUpdate}
                      onChange={(e) => setForm({ ...form, portalName: e.target.value })}
                      required
                    />
                  </div>
                  <div className="col-12 col-md-5">
                    <label className="form-label small fw-semibold text-secondary">Default Approval Mode</label>
                    <select
                      className="form-select"
                      value={form.approvalMode}
                      disabled={!canUpdate}
                      onChange={(e) => setForm({ ...form, approvalMode: e.target.value })}
                    >
                      <option value="manual">Manual Review</option>
                      <option value="auto">Auto Approve</option>
                    </select>
                  </div>
                </div>

                <hr className="my-4" />

                <div className="d-flex align-items-center justify-content-between mb-3">
                  <div>
                    <h6 className="fw-bold text-dark mb-0">Matching Algorithm Weights</h6>
                    <small className="text-muted">Experience + Skills + Education must equal 100%</small>
                  </div>
                  <span
                    className={`badge rounded-pill px-3 py-2 ${
                      isWeightValid
                        ? 'bg-success-subtle text-success border border-success-subtle'
                        : 'bg-danger-subtle text-danger border border-danger-subtle'
                    }`}
                  >
                    Total: {totalWeight}%
                  </span>
                </div>

                <div className="row g-3 mb-3">
                  <div className="col-12 col-md-4">
                    <label className="form-label small fw-semibold text-secondary">Experience (%)</label>
                    <input
                      type="number"
                      min="0"
                      max="100"
                      className="form-control"
                      value={form.weightExperience}
                      disabled={!canUpdate}
                      onChange={(e) => setForm({ ...form, weightExperience: e.target.value })}
                      required
                    />
                  </div>
                  <div className="col-12 col-md-4">
                    <label className="form-label small fw-semibold text-secondary">Skills (%)</label>
                    <input
                      type="number"
                      min="0"
                      max="100"
                      className="form-control"
                      value={form.weightSkills}
                      disabled={!canUpdate}
                      onChange={(e) => setForm({ ...form, weightSkills: e.target.value })}
                      required
                    />
                  </div>
                  <div className="col-12 col-md-4">
                    <label className="form-label small fw-semibold text-secondary">Education (%)</label>
                    <input
                      type="number"
                      min="0"
                      max="100"
                      className="form-control"
                      value={form.weightEducation}
                      disabled={!canUpdate}
                      onChange={(e) => setForm({ ...form, weightEducation: e.target.value })}
                      required
                    />
                  </div>
                </div>

                {/* Stacked distribution bar */}
                <div className="progress mb-4" style={{ height: '12px' }}>
                  <div
                    className="progress-bar bg-primary"
                    style={{ width: `${Math.min(100, Number(form.weightExperience || 0))}%` }}
                    title="Experience"
                  />
                  <div
                    className="progress-bar bg-success"
                    style={{ width: `${Math.min(100, Number(form.weightSkills || 0))}%` }}
                    title="Skills"
                  />
                  <div
                    className="progress-bar bg-info"
                    style={{ width: `${Math.min(100, Number(form.weightEducation || 0))}%` }}
                    title="Education"
                  />
                </div>

                {!isWeightValid && (
                  <div className="alert alert-danger py-2 small rounded-3 mb-3">
                    <i className="bi bi-exclamation-circle me-1" />
                    The three weights currently total <strong>{totalWeight}%</strong>. Adjust them to equal 100%.
                  </div>
                )}

                <div className="d-flex justify-content-end">
                  <button
                    type="submit"
                    disabled={!canUpdate || !isWeightValid || saving}
                    className="btn btn-primary px-4 fw-semibold rounded-3"
                    style={{ backgroundColor: '#4f46e5', borderColor: '#4f46e5' }}
                  >
                    {saving ? (
                      <>
                        <span className="spinner-border spinner-border-sm me-2" />
                        Saving...
                      </>
                    ) : (
                      <>
                        <i className="bi bi-check2-circle me-2" />
                        Save Settings
                      </>
                    )}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>

        <div className="col-12 col-lg-4">
          <div className="rm-card p-4 h-100">
            <h6 className="fw-bold text-dark mb-3">
              <i className="bi bi-info-circle text-primary me-2" />
              Weight Legend
            </h6>
            <ul className="list-unstyled small text-secondary d-flex flex-column gap-2 mb-0">
              <li className="d-flex align-items-center gap-2">
                <span className="badge bg-primary">&nbsp;</span>
                <span>
                  <strong>Experience:</strong> Years & role relevance ({form.weightExperience}%)
                </span>
              </li>
              <li className="d-flex align-items-center gap-2">
                <span className="badge bg-success">&nbsp;</span>
                <span>
                  <strong>Skills:</strong> Technical & soft skill overlap ({form.weightSkills}%)
                </span>
              </li>
              <li className="d-flex align-items-center gap-2">
                <span className="badge bg-info">&nbsp;</span>
                <span>
                  <strong>Education:</strong> Degree & academic match ({form.weightEducation}%)
                </span>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Settings;
