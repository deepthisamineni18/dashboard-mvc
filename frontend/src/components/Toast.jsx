import React, { useState, useCallback, useRef } from 'react';

const BORDER = { success: '#2D7A4F', error: '#C0392B', info: '#1A6BAD' };
const BG = { success: '#E6F4EC', error: '#FDECEA', info: '#E8F1FA' };

let _addToast = null;
export function toast(msg, type = 'info') { _addToast?.(msg, type); }

export default function ToastContainer() {
  const [toasts, setToasts] = useState([]);
  const idRef = useRef(0);
  _addToast = useCallback((msg, type) => {
    const id = ++idRef.current;
    setToasts(t => [...t, { id, msg, type }]);
    setTimeout(() => setToasts(t => t.filter(x => x.id !== id)), 3000);
  }, []);

  return (
    <div style={{ position: 'fixed', bottom: 20, right: 20, zIndex: 9999, display: 'flex', flexDirection: 'column', gap: 8, pointerEvents: 'none' }}>
      {toasts.map(t => (
        <div key={t.id} style={{
          padding: '9px 14px', borderRadius: 8,
          background: BG[t.type] || BG.info,
          border: `1px solid ${BORDER[t.type] || BORDER.info}`,
          fontSize: 12, color: 'var(--text-0)', fontFamily: 'var(--sans)', fontWeight: 500,
          boxShadow: '0 4px 14px rgba(0,0,0,0.1)', animation: 'fadeUp 0.2s ease', maxWidth: 280,
        }}>{t.msg}</div>
      ))}
    </div>
  );
}
