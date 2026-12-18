import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { prefersReducedMotion } from '../utils/animations';

const StatCard = ({
  title,
  value,
  icon = 'bi-bar-chart',
  subtitle,
  iconBg = 'bg-primary-subtle',
  iconColor = 'text-primary',
}) => {
  const isNumeric = typeof value === 'number' && Number.isFinite(value);
  const [displayValue, setDisplayValue] = useState(isNumeric ? 0 : value);
  const counterRef = useRef({ val: 0 });

  useEffect(() => {
    if (!isNumeric) {
      setDisplayValue(value);
      return undefined;
    }

    if (prefersReducedMotion()) {
      setDisplayValue(value);
      return undefined;
    }

    const tween = gsap.to(counterRef.current, {
      val: value,
      duration: 0.65,
      ease: 'power2.out',
      onUpdate: () => {
        setDisplayValue(Math.round(counterRef.current.val));
      },
    });

    return () => tween.kill();
  }, [value, isNumeric]);

  return (
    <div className="rm-card rm-stat-card p-4 h-100">
      <div className="d-flex align-items-start justify-content-between gap-3">
        <div>
          <div className="text-muted small fw-semibold text-uppercase mb-1" style={{ letterSpacing: '0.04em' }}>
            {title}
          </div>
          <div className="fs-2 fw-bold text-dark lh-sm mb-1">{displayValue}</div>
          {subtitle && <div className="text-secondary small">{subtitle}</div>}
        </div>
        <div className={`rm-stat-icon ${iconBg} ${iconColor} flex-shrink-0`}>
          <i className={`bi ${icon}`} />
        </div>
      </div>
    </div>
  );
};

export default StatCard;
