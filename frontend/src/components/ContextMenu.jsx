import React, { useEffect, useRef } from 'react';
import { IconDownload, IconCopy } from './Icons';

export default function ContextMenu({ x, y, item, onClose, onOpen, onDownload, onCopyPath }) {
  const menuRef = useRef(null);
  useEffect(() => {
    const h = () => onClose();
    document.addEventListener('click', h);
    return () => document.removeEventListener('click', h);
  }, [onClose]);

  const mx = Math.min(x, window.innerWidth - 190);
  const my = Math.min(y, window.innerHeight - 140);

  const itemStyle = {
    display: 'flex', alignItems: 'center', gap: 9,
    padding: '8px 14px', fontSize: 12, cursor: 'pointer',
    color: 'var(--text-1)', fontFamily: 'var(--sans)', fontWeight: 500,
    transition: 'background 0.1s, color 0.1s',
  };

  return (
    <>
      <div style={{ position: 'fixed', inset: 0, zIndex: 500 }} onContextMenu={e => { e.preventDefault(); onClose(); }} />
      <div ref={menuRef} style={{
        position: 'fixed', left: mx, top: my, zIndex: 501,
        background: 'white', border: '1px solid var(--border)', borderRadius: 8,
        minWidth: 175, padding: '4px 0',
        boxShadow: '0 8px 28px rgba(0,0,0,0.14)', animation: 'fadeUp 0.1s ease',
      }}>
        <div style={itemStyle} onClick={() => { onOpen(item); onClose(); }}
          onMouseEnter={e => { e.currentTarget.style.background = 'var(--bg-1)'; e.currentTarget.style.color = 'var(--text-0)'; }}
          onMouseLeave={e => { e.currentTarget.style.background = ''; e.currentTarget.style.color = ''; }}>
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/>
            <polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/>
          </svg>
          Open
        </div>
        <div style={{ height: 1, background: 'var(--bg-2)', margin: '3px 0' }} />
        <div style={itemStyle} onClick={() => { onDownload(item); onClose(); }}
          onMouseEnter={e => { e.currentTarget.style.background = 'var(--bg-1)'; e.currentTarget.style.color = 'var(--text-0)'; }}
          onMouseLeave={e => { e.currentTarget.style.background = ''; e.currentTarget.style.color = ''; }}>
          <IconDownload size={13} />
          Download{item?.isFolder ? ' (.tar.gz)' : ''}
        </div>
        <div style={{ height: 1, background: 'var(--bg-2)', margin: '3px 0' }} />
        <div style={itemStyle} onClick={() => { onCopyPath(item); onClose(); }}
          onMouseEnter={e => { e.currentTarget.style.background = 'var(--bg-1)'; e.currentTarget.style.color = 'var(--text-0)'; }}
          onMouseLeave={e => { e.currentTarget.style.background = ''; e.currentTarget.style.color = ''; }}>
          <IconCopy size={13} />
          Copy Path
        </div>
      </div>
    </>
  );
}
