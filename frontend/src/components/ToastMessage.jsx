import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { prefersReducedMotion } from '../utils/animations';

const ToastMessage = ({ toast, onClose }) => {
  const toastRef = useRef(null);

  useEffect(() => {
    if (!toast) return undefined;
    const timer = setTimeout(() => {
      onClose();
    }, 4000);
    return () => clearTimeout(timer);
  }, [toast, onClose]);

  useEffect(() => {
    if (!toast || prefersReducedMotion() || !toastRef.current) return undefined;
    const ctx = gsap.context(() => {
      gsap.from(toastRef.current, {
        y: 16,
        opacity: 0,
        duration: 0.26,
        ease: 'power2.out',
        clearProps: 'transform',
      });
    }, toastRef);
    return () => ctx.revert();
  }, [toast]);

  if (!toast) return null;

  const isError = toast.variant === 'danger' || toast.variant === 'error';
  const alertClass = isError ? 'alert-danger' : toast.variant === 'warning' ? 'alert-warning' : 'alert-success';
  const icon = isError
    ? 'bi-exclamation-circle-fill'
    : toast.variant === 'warning'
      ? 'bi-exclamation-triangle-fill'
      : 'bi-check-circle-fill';

  return (
    <div
      ref={toastRef}
      className="position-fixed bottom-0 end-0 p-3"
      style={{ zIndex: 1080, maxWidth: '420px', width: '100%' }}
    >
      <div className={`alert ${alertClass} alert-dismissible fade show shadow rounded-3 d-flex align-items-center gap-2 mb-0`}>
        <i className={`bi ${icon} fs-5 flex-shrink-0`} />
        <div className="small fw-medium">{toast.message}</div>
        <button type="button" className="btn-close" aria-label="Close" onClick={onClose} />
      </div>
    </div>
  );
};

export default ToastMessage;
