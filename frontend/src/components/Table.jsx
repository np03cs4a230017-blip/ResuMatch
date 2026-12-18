import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { prefersReducedMotion } from '../utils/animations';

const Table = ({
  columns = [],
  rows = [],
  rowKey = '_id',
  loading = false,
  emptyMessage = 'No records found.',
}) => {
  const tbodyRef = useRef(null);
  const animatedRef = useRef(false);

  useEffect(() => {
    if (loading) {
      animatedRef.current = false;
      return undefined;
    }

    if (rows.length === 0 || animatedRef.current || prefersReducedMotion() || !tbodyRef.current) {
      return undefined;
    }

    animatedRef.current = true;
    const ctx = gsap.context(() => {
      gsap.from('tr', {
        y: 8,
        opacity: 0,
        duration: 0.25,
        stagger: 0.025,
        ease: 'power2.out',
        clearProps: 'all',
      });
    }, tbodyRef);

    return () => ctx.revert();
  }, [loading, rows.length]);

  const getKey = (row, index) => {
    if (typeof rowKey === 'function') return rowKey(row, index);
    return row?.[rowKey] ?? index;
  };

  return (
    <div className="table-responsive">
      <table className="table table-hover align-middle mb-0 rm-table">
        <thead>
          <tr>
            {columns.map((col) => (
              <th key={col.key} scope="col" className={col.headerClassName || ''}>
                {col.title}
              </th>
            ))}
          </tr>
        </thead>
        <tbody ref={tbodyRef}>
          {loading ? (
            <tr>
              <td colSpan={columns.length} className="text-center py-5 text-muted">
                <div className="spinner-border spinner-border-sm text-primary me-2" role="status" />
                Loading data...
              </td>
            </tr>
          ) : rows.length === 0 ? (
            <tr>
              <td colSpan={columns.length} className="text-center py-5 text-muted">
                <i className="bi bi-inbox fs-3 d-block mb-2 opacity-50" />
                {emptyMessage}
              </td>
            </tr>
          ) : (
            rows.map((row, idx) => (
              <tr key={getKey(row, idx)}>
                {columns.map((col) => (
                  <td key={col.key} className={col.cellClassName || ''}>
                    {col.render ? col.render(row, idx) : row?.[col.key] ?? '—'}
                  </td>
                ))}
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
};

export default Table;
