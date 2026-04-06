import React, { useEffect, useRef } from 'react';
import { IconClose, IconDownload } from './Icons';
import { triggerDownload } from '../api';

const COLORS = {
  PASS: '#2D7A4F', FAIL: '#C0392B', ERROR: '#C0392B',
  WARN: '#C96A08', WARNING: '#C96A08', INFO: '#1A6BAD',
  METRIC: '#6B48C8',
};

function highlightLine(line) {
  for (const [kw, color] of Object.entries(COLORS)) {
    if (line.includes(`] ${kw} `) || line.includes(`  ${kw}`) || line === kw || line.startsWith(`[${kw}]`)) {
      return <span style={{ color }}>{line}</span>;
    }
  }
  if (line.trim().startsWith('"') && line.includes(':')) {
    const match = line.match(/^(\s*"[^"]+":)(.*)$/);
    if (match) return <span><span style={{ color: '#1A6BAD' }}>{match[1]}</span><span style={{ color: 'var(--text-0)' }}>{match[2]}</span></span>;
  }
  return <span style={{ color: 'var(--text-1)' }}>{line}</span>;
}

export default function FileModal({ item, content, loading, onClose }) {
  const overlayRef = useRef(null);
  useEffect(() => {
    const h = (e) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', h);
    return () => document.removeEventListener('keydown', h);
  }, [onClose]);
  if (!item) return null;

  return (
    <div ref={overlayRef} onClick={e => { if (e.target === overlayRef.current) onClose(); }}
      style={{ position: 'fixed', inset: 0, background: 'rgba(44,36,22,0.4)', zIndex: 200,
        display: 'flex', alignItems: 'center', justifyContent: 'center', backdropFilter: 'blur(3px)' }}>
      <div style={{
        width: '82vw', maxWidth: 980, maxHeight: '86vh',
        background: 'white', border: '1px solid var(--border)',
        borderRadius: 12, display: 'flex', flexDirection: 'column',
        boxShadow: '0 24px 64px rgba(0,0,0,0.18)', animation: 'modalIn 0.2s ease',
      }}>
        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '12px 18px',
          borderBottom: '1px solid var(--border)', flexShrink: 0, background: 'var(--bg-1)', borderRadius: '12px 12px 0 0' }}>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="var(--accent)" strokeWidth="2">
            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
            <polyline points="14 2 14 8 20 8"/>
          </svg>
          <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-0)', flex: 1,
            overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{item.name}</span>
          <span style={{ fontSize: 10, color: 'var(--text-2)', fontFamily: 'var(--mono)' }}>{item.path}</span>
          <button onClick={() => triggerDownload(item.path, item.name)}
            style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '5px 12px', borderRadius: 6,
              border: '1px solid var(--border)', background: 'white', color: 'var(--text-1)',
              fontSize: 12, cursor: 'pointer', fontFamily: 'var(--sans)', fontWeight: 500 }}
            onMouseEnter={e => { e.currentTarget.style.borderColor = 'var(--accent)'; e.currentTarget.style.color = 'var(--accent)'; }}
            onMouseLeave={e => { e.currentTarget.style.borderColor = ''; e.currentTarget.style.color = ''; }}
          ><IconDownload size={11} /> Download</button>
          <button onClick={onClose}
            style={{ width: 28, height: 28, borderRadius: 6, border: '1px solid var(--border)',
              background: 'white', color: 'var(--text-1)', display: 'flex', alignItems: 'center',
              justifyContent: 'center', cursor: 'pointer' }}
            onMouseEnter={e => { e.currentTarget.style.background = 'var(--red-lo)'; e.currentTarget.style.color = 'var(--red)'; e.currentTarget.style.borderColor = 'var(--red)'; }}
            onMouseLeave={e => { e.currentTarget.style.background = ''; e.currentTarget.style.color = ''; e.currentTarget.style.borderColor = ''; }}
          ><IconClose size={13} /></button>
        </div>
        {/* Body */}
        <div style={{ flex: 1, overflowY: 'auto', padding: '18px 20px', background: '#FAFAF8' }}>
          {loading
            ? <div style={{ display: 'flex', alignItems: 'center', gap: 10, color: 'var(--text-2)', fontSize: 12 }}>
                <div style={{ width: 16, height: 16, border: '2px solid var(--border)', borderTopColor: 'var(--accent)', borderRadius: '50%', animation: 'spin 0.7s linear infinite' }} />
                Loading…
              </div>
            : <pre style={{ margin: 0, fontSize: 12, lineHeight: 1.75, fontFamily: 'var(--mono)' }}>
                {(content || '').split('\n').map((line, i) => (
                  <div key={i} style={{ display: 'flex', gap: 14 }}>
                    <span style={{ color: 'var(--text-2)', userSelect: 'none', minWidth: 32, textAlign: 'right', flexShrink: 0 }}>{i+1}</span>
                    {highlightLine(line)}
                  </div>
                ))}
              </pre>
          }
        </div>
      </div>
    </div>
  );
}
