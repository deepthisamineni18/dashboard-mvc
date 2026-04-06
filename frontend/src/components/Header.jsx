import React, { useState, useRef, useEffect, useCallback } from 'react';
import { searchFiles, triggerDownload } from '../api';
import { IconSearch, IconDownload, IconChevLeft, IconGrid, IconList, getFileIcon } from './Icons';

export default function Header({ currentPath, viewMode, onViewChange, onNavigate, onNavigateUp, onOpenFile }) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [showDrop, setShowDrop] = useState(false);
  const timerRef = useRef(null);
  const parts = currentPath.split('/').filter(Boolean);

  useEffect(() => {
    clearTimeout(timerRef.current);
    if (!query.trim()) { setShowDrop(false); return; }
    timerRef.current = setTimeout(async () => {
      try { const r = await searchFiles(query.trim(), '/'); setResults(r); setShowDrop(true); } catch {}
    }, 280);
  }, [query]);

  const handleClick = useCallback(async (item) => {
    setShowDrop(false); setQuery('');
    if (item.isFolder) { onNavigate(item.path); }
    else { const p = item.path.split('/').slice(0,-1).join('/') || '/'; await onNavigate(p); onOpenFile(item); }
  }, [onNavigate, onOpenFile]);

  const btn = (active) => ({
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    width: 30, height: 30, borderRadius: 6, cursor: 'pointer',
    border: `1px solid ${active ? '#F0A030' : 'var(--border)'}`,
    background: active ? 'var(--accent-lo)' : 'white',
    color: active ? 'var(--accent)' : 'var(--text-2)',
    transition: 'all 0.12s',
  });

  return (
    <div style={{
      display: 'flex', alignItems: 'center', gap: 10,
      padding: '0 18px', height: 54, flexShrink: 0,
      background: 'white', borderBottom: '1px solid var(--border)',
      boxShadow: '0 1px 4px rgba(0,0,0,0.05)',
    }}>
      {/* Back button */}
      <button
        onClick={onNavigateUp}
        style={{
          display: 'flex', alignItems: 'center', gap: 5,
          padding: '0 12px', height: 30, borderRadius: 6,
          border: '1px solid var(--border)', background: 'white',
          color: 'var(--text-1)', fontSize: 12, cursor: 'pointer',
          fontFamily: 'var(--sans)', fontWeight: 500,
          transition: 'all 0.12s', flexShrink: 0,
        }}
        onMouseEnter={e => { e.currentTarget.style.borderColor = 'var(--accent)'; e.currentTarget.style.color = 'var(--accent)'; }}
        onMouseLeave={e => { e.currentTarget.style.borderColor = ''; e.currentTarget.style.color = ''; }}
      >
        <IconChevLeft size={12} /> Back
      </button>

      <div style={{ width: 1, height: 22, background: 'var(--border)', flexShrink: 0 }} />

      {/* Breadcrumbs */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 3, overflow: 'hidden', flex: 1 }}>
        <span
          onClick={() => onNavigate('/')}
          style={{ fontSize: 12, padding: '3px 7px', borderRadius: 5, cursor: parts.length ? 'pointer' : 'default',
            color: parts.length ? 'var(--text-2)' : 'var(--text-0)', fontWeight: parts.length ? 400 : 600,
            background: parts.length === 0 ? 'var(--bg-1)' : 'transparent',
            transition: 'all 0.1s', whiteSpace: 'nowrap' }}
          onMouseEnter={e => { if (parts.length) e.currentTarget.style.color = 'var(--accent)'; }}
          onMouseLeave={e => { if (parts.length) e.currentTarget.style.color = ''; }}
        >/data</span>
        {parts.map((part, i) => {
          const isLast = i === parts.length - 1;
          const pathTo = '/' + parts.slice(0, i+1).join('/');
          return (
            <React.Fragment key={pathTo}>
              <span style={{ color: 'var(--text-2)', fontSize: 10, flexShrink: 0 }}>›</span>
              <span
                onClick={() => !isLast && onNavigate(pathTo)}
                style={{ fontSize: 12, padding: '3px 7px', borderRadius: 5,
                  cursor: isLast ? 'default' : 'pointer',
                  color: isLast ? 'var(--text-0)' : 'var(--text-2)',
                  fontWeight: isLast ? 600 : 400,
                  background: isLast ? 'var(--bg-1)' : 'transparent',
                  whiteSpace: 'nowrap', transition: 'all 0.1s' }}
                onMouseEnter={e => { if (!isLast) e.currentTarget.style.color = 'var(--accent)'; }}
                onMouseLeave={e => { if (!isLast) e.currentTarget.style.color = ''; }}
              >{part}</span>
            </React.Fragment>
          );
        })}
      </div>

      {/* Download folder */}
      <button
        onClick={() => triggerDownload(currentPath, (parts[parts.length-1] || 'data') + '.tar.gz')}
        style={{
          display: 'flex', alignItems: 'center', gap: 6,
          padding: '0 12px', height: 30, borderRadius: 6,
          border: '1px solid var(--border)', background: 'white',
          color: 'var(--text-1)', fontSize: 12, cursor: 'pointer',
          fontFamily: 'var(--sans)', fontWeight: 500, flexShrink: 0,
          transition: 'all 0.12s',
        }}
        onMouseEnter={e => { e.currentTarget.style.borderColor = 'var(--accent)'; e.currentTarget.style.color = 'var(--accent)'; e.currentTarget.style.background = 'var(--accent-lo)'; }}
        onMouseLeave={e => { e.currentTarget.style.borderColor = ''; e.currentTarget.style.color = ''; e.currentTarget.style.background = ''; }}
      >
        <IconDownload size={12} /> Download Folder
      </button>

      <div style={{ width: 1, height: 22, background: 'var(--border)', flexShrink: 0 }} />

      {/* Search */}
      <div style={{ position: 'relative', flexShrink: 0 }}>
        <span style={{ position: 'absolute', left: 9, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-2)', pointerEvents: 'none' }}>
          <IconSearch size={13} />
        </span>
        <input
          style={{
            width: 210, height: 30, padding: '0 10px 0 30px',
            background: 'var(--bg-1)', border: '1px solid var(--border)',
            borderRadius: 6, color: 'var(--text-0)', fontSize: 12, outline: 'none',
            transition: 'border-color 0.15s, width 0.2s',
          }}
          placeholder="Search files…"
          value={query}
          onChange={e => setQuery(e.target.value)}
          onFocus={e => { e.target.style.borderColor = 'var(--accent)'; e.target.style.width = '260px'; e.target.style.background = 'white'; if (query) setShowDrop(true); }}
          onBlur={e => { e.target.style.borderColor = ''; e.target.style.width = ''; e.target.style.background = ''; setTimeout(() => setShowDrop(false), 200); }}
        />
        {showDrop && (
          <div style={{
            position: 'absolute', top: 'calc(100% + 5px)', right: 0,
            width: 340, maxHeight: 280, overflowY: 'auto',
            background: 'white', border: '1px solid var(--border)',
            borderRadius: 8, zIndex: 100, boxShadow: '0 8px 24px rgba(0,0,0,0.12)',
            animation: 'fadeUp 0.1s ease',
          }}>
            {results.length === 0
              ? <div style={{ padding: '10px 14px', fontSize: 12, color: 'var(--text-2)' }}>No results found</div>
              : results.map((r, i) => (
                <div key={r.path+i} onClick={() => handleClick(r)}
                  style={{ display: 'flex', alignItems: 'center', gap: 9, padding: '8px 12px', cursor: 'pointer', fontSize: 12, borderBottom: '1px solid var(--bg-1)', transition: 'background 0.1s' }}
                  onMouseEnter={e => e.currentTarget.style.background = 'var(--bg-1)'}
                  onMouseLeave={e => e.currentTarget.style.background = ''}
                >
                  {getFileIcon(r, 16)}
                  <div><div style={{ color: 'var(--text-0)', fontWeight: 500 }}>{r.name}</div>
                  <div style={{ color: 'var(--text-2)', fontSize: 10, marginTop: 1 }}>{r.path}</div></div>
                </div>
              ))
            }
          </div>
        )}
      </div>

      <div style={{ width: 1, height: 22, background: 'var(--border)', flexShrink: 0 }} />

      {/* View toggle */}
      <div style={{ display: 'flex', gap: 3 }}>
        <div style={btn(viewMode === 'grid')} onClick={() => onViewChange('grid')} title="Grid view"><IconGrid size={13} /></div>
        <div style={btn(viewMode === 'list')} onClick={() => onViewChange('list')} title="List view"><IconList size={13} /></div>
      </div>
    </div>
  );
}
