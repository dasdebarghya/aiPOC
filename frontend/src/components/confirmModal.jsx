import React from 'react';

export default function ConfirmModal({ open, title = 'Confirm', message, onConfirm, onCancel, confirmLabel='Yes', cancelLabel='Cancel' }) {
  if (!open) return null;
  return (
    <div style={{
      position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.35)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000
    }}>
      <div style={{ width: 420, background: '#fff', borderRadius: 8, boxShadow: '0 6px 24px rgba(0,0,0,0.2)', padding: 20 }}>
        <h3 style={{ marginTop: 0 }}>{title}</h3>
        <div style={{ margin: '12px 0' }}>{message}</div>
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
          <button onClick={onCancel}>{cancelLabel}</button>
          <button onClick={onConfirm} style={{ background: '#cc0000', color: '#fff', padding: '6px 12px', borderRadius: 4 }}>{confirmLabel}</button>
        </div>
      </div>
    </div>
  );
}
