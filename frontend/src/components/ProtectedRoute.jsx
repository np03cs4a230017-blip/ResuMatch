import React from 'react';
import { Navigate } from 'react-router-dom';

const ProtectedRoute = ({ user, token, allowedRoles, children }) => {
  if (!token || !user) {
    return <Navigate to="/admin/login" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return (
      <div className="container py-4">
        <div className="alert alert-warning d-flex align-items-center gap-2 shadow-sm rounded-3" role="alert">
          <i className="bi bi-exclamation-triangle-fill fs-5" />
          <div>
            <strong>Access Restricted:</strong> You don&apos;t have permission to view this page. (Need{' '}
            <code>{allowedRoles.join(' or ')}</code>)
          </div>
        </div>
      </div>
    );
  }

  return children;
};

export default ProtectedRoute;
