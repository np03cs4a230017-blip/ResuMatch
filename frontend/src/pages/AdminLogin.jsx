import React, { useEffect, useRef, useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import gsap from 'gsap';
import api from '../api/api';
import { prefersReducedMotion } from '../utils/animations';

const AdminLogin = ({ token, onLogin }) => {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const cardRef = useRef(null);

  useEffect(() => {
    if (prefersReducedMotion() || !cardRef.current) return undefined;
    const ctx = gsap.context(() => {
      gsap.from(cardRef.current, {
        y: 18,
        opacity: 0,
        duration: 0.45,
        ease: 'power2.out',
      });
    }, cardRef);
    return () => ctx.revert();
  }, []);

  if (token) {
    return <Navigate to="/admin/overview" replace />;
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const { data } = await api.post('/admin/login', { email, password });
      onLogin(data.token, data.admin);
      navigate('/admin/overview', { replace: true });
    } catch (err) {
      if (!err.response) {
        setError('Cannot connect to backend server at http://localhost:5000. Please start the backend server.');
      } else {
        setError(err.response?.data?.message || 'Unable to sign in. Please verify your credentials.');
      }
      if (!prefersReducedMotion() && cardRef.current) {
        gsap.fromTo(
          cardRef.current,
          { x: -6 },
          { x: 0, duration: 0.35, ease: 'elastic.out(1, 0.35)', clearProps: 'transform' }
        );
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="rm-login-bg d-flex align-items-center justify-content-center p-3">
      <div ref={cardRef} className="rm-card p-4 p-sm-5 w-100" style={{ maxWidth: '440px' }}>
        <div className="text-center mb-4">
          <div className="rm-brand-badge mx-auto mb-3" style={{ width: '54px', height: '54px', fontSize: '1.5rem' }}>
            <i className="bi bi-file-earmark-check-fill" />
          </div>
          <h3 className="fw-bold text-dark mb-1">ResuMatch Admin</h3>
          <p className="text-muted small mb-0">Sign in to access the administration portal</p>
        </div>

        {error && (
          <div className="alert alert-danger d-flex align-items-center gap-2 py-2 small rounded-3" role="alert">
            <i className="bi bi-exclamation-circle-fill flex-shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="mb-3">
            <label htmlFor="adminEmail" className="form-label small fw-semibold text-secondary">
              Email Address
            </label>
            <div className="input-group">
              <span className="input-group-text bg-light border-end-0 text-muted">
                <i className="bi bi-envelope" />
              </span>
              <input
                id="adminEmail"
                type="email"
                className="form-control border-start-0"
                placeholder="admin@resumatch.io"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                autoFocus
              />
            </div>
          </div>

          <div className="mb-4">
            <label htmlFor="adminPassword" className="form-label small fw-semibold text-secondary">
              Password
            </label>
            <div className="input-group">
              <span className="input-group-text bg-light border-end-0 text-muted">
                <i className="bi bi-lock" />
              </span>
              <input
                id="adminPassword"
                type={showPassword ? 'text' : 'password'}
                className="form-control border-start-0 border-end-0"
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
              <button
                type="button"
                className="input-group-text bg-light border-start-0 text-muted"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label="Toggle password visibility"
              >
                <i className={`bi ${showPassword ? 'bi-eye-slash' : 'bi-eye'}`} />
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="btn btn-primary w-100 py-2 fw-semibold rounded-3 d-flex align-items-center justify-content-center gap-2"
            style={{ backgroundColor: '#4f46e5', borderColor: '#4f46e5' }}
          >
            {loading ? (
              <>
                <span className="spinner-border spinner-border-sm" role="status" />
                <span>Signing in...</span>
              </>
            ) : (
              <>
                <i className="bi bi-shield-check" />
                <span>Sign In to Portal</span>
              </>
            )}
          </button>
        </form>

        <div className="mt-4 pt-3 border-top text-center">
          <small className="text-muted">
            Protected by Role-Based Access Control (RBAC)
          </small>
        </div>
      </div>
    </div>
  );
};

export default AdminLogin;
