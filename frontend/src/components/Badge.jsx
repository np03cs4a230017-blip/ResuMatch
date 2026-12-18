import React from 'react';

const BADGE_STYLES = {
  active: 'bg-success-subtle text-success border border-success-subtle',
  approved: 'bg-success-subtle text-success border border-success-subtle',
  accepted: 'bg-success-subtle text-success border border-success-subtle',
  pending: 'bg-secondary-subtle text-secondary border border-secondary-subtle',
  rejected: 'bg-danger-subtle text-danger border border-danger-subtle',
  blocked: 'bg-warning-subtle text-warning-emphasis border border-warning-subtle',
};

const Badge = ({ type = 'pending', text }) => {
  const normalized = String(type).toLowerCase();
  const styleClass = BADGE_STYLES[normalized] || BADGE_STYLES.pending;
  const label = text || type;

  return (
    <span className={`badge rounded-pill px-3 py-2 fw-semibold text-capitalize ${styleClass}`}>
      {label}
    </span>
  );
};

export default Badge;
