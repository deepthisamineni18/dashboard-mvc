import React from 'react';
import { formatSize, formatDate, triggerDownload } from '../api';
import { getFileIcon, getFileAccentColor, IconDownload } from './Icons';

/* ── Grid Card ─────────────────────────────────────────────────────── */
export function GridCard({ item, onOpen, onContextMenu }) {
  const [hovered, setHovered] = React.useState(false);
  const accent = getFileAccentColor(item);

  return (
    <div
      onClick={() => onOpen(item)}
      onContextMenu={e => { e.preventDefault(); onContextMenu(e, item); }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        display: 'flex', flexDirection: 'column', alignItems: 'center',
        padding: '20px 10px 14px', borderRadius: 10, cursor: 'pointer',
        background: hovered ? 'white' : 'var(--bg-1)',
        border: `1px solid ${hovered ? accent + '66' : 'var(--border)'}`,
        transition: 'all 0.15s',
        transform: hovered ? 'translateY(-2px)' : 'none',
        boxShadow: hovered ? `0 6px 20px rgba(0,0,0,0.08), 0 0 0 1px ${accent}33` : '0 1px 3px rgba(0,0,0,0.04)',
        userSelect: 'none',
      }}
    >
      <div style={{ marginBottom: 10, transition: 'transform 0.15s', transform: hovered ? 'scale(1.06)' : 'scale(1)' }}>
        {getFileIcon(item, 40)}
      </div>
      <div style={{
        fontSize: 11, fontFamily: 'var(--sans)', textAlign: 'center', fontWeight: 500,
        color: hovered ? 'var(--text-0)' : 'var(--text-1)',
        wordBreak: 'break-all', lineHeight: 1.5,
        overflow: 'hidden', display: '-webkit-box',
        WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', width: '100%',
      }}>
        {item.name}
      </div>
      {!item.isFolder && (
        <div style={{ marginTop: 4, fontSize: 10, color: 'var(--text-2)', opacity: hovered ? 1 : 0, transition: 'opacity 0.15s' }}>
          {formatSize(item.size)}
        </div>
      )}
    </div>
  );
}

/* ── List Row ──────────────────────────────────────────────────────── */
export function ListRow({ item, onOpen, onContextMenu }) {
  const [hovered, setHovered] = React.useState(false);
  const accent = getFileAccentColor(item);

  return (
    <div
      onClick={() => onOpen(item)}
      onContextMenu={e => { e.preventDefault(); onContextMenu(e, item); }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        display: 'grid', gridTemplateColumns: '28px 1fr 85px 155px 34px',
        alignItems: 'center', gap: 12, padding: '7px 12px',
        borderRadius: 7, cursor: 'pointer',
        background: hovered ? 'white' : 'transparent',
        border: `1px solid ${hovered ? 'var(--border)' : 'transparent'}`,
        boxShadow: hovered ? '0 1px 6px rgba(0,0,0,0.06)' : 'none',
        transition: 'all 0.1s', position: 'relative',
      }}
    >
      {hovered && (
        <div style={{ position: 'absolute', left: 0, top: 4, bottom: 4, width: 3, background: accent, borderRadius: '0 3px 3px 0' }} />
      )}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        {getFileIcon(item, 20)}
      </div>
      <div style={{ fontSize: 12, fontFamily: 'var(--sans)', fontWeight: hovered ? 600 : 500,
        color: hovered ? 'var(--text-0)' : 'var(--text-1)',
        overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{item.name}</div>
      <div style={{ fontSize: 11, color: 'var(--text-2)', textAlign: 'right', fontFamily: 'var(--mono)' }}>
        {item.isFolder ? '—' : formatSize(item.size)}
      </div>
      <div style={{ fontSize: 10, color: 'var(--text-2)', fontFamily: 'var(--mono)' }}>
        {formatDate(item.modified)}
      </div>
      <div
        onClick={e => { e.stopPropagation(); triggerDownload(item.path, item.isFolder ? item.name + '.tar.gz' : item.name); }}
        style={{ width: 26, height: 26, display: 'flex', alignItems: 'center', justifyContent: 'center',
          borderRadius: 5, border: '1px solid transparent', color: 'var(--text-2)', transition: 'all 0.12s' }}
        onMouseEnter={e => { e.currentTarget.style.background = 'var(--bg-2)'; e.currentTarget.style.color = 'var(--accent)'; e.currentTarget.style.borderColor = 'var(--border)'; }}
        onMouseLeave={e => { e.currentTarget.style.background = ''; e.currentTarget.style.color = ''; e.currentTarget.style.borderColor = ''; }}
        title="Download"
      >
        <IconDownload size={11} />
      </div>
    </div>
  );
}

/* ── Section header ────────────────────────────────────────────────── */
export function SectionHeader({ label, count }) {
  return (
    <div style={{
      fontSize: 11, fontWeight: 700, letterSpacing: '0.08em',
      textTransform: 'uppercase', color: 'var(--text-2)',
      marginBottom: 12, paddingBottom: 8,
      borderBottom: '1px solid var(--border)',
      display: 'flex', alignItems: 'center', gap: 8,
    }}>
      {label}
      <span style={{
        background: 'var(--bg-2)', borderRadius: 4, padding: '1px 7px',
        fontSize: 10, color: 'var(--text-2)', border: '1px solid var(--border)',
      }}>{count}</span>
    </div>
  );
}

/* ── List header row ───────────────────────────────────────────────── */
export function ListHeader() {
  return (
    <div style={{
      display: 'grid', gridTemplateColumns: '28px 1fr 85px 155px 34px',
      gap: 12, padding: '4px 12px 9px',
      fontSize: 10, fontWeight: 700, letterSpacing: '0.08em',
      textTransform: 'uppercase', color: 'var(--text-2)',
      borderBottom: '1px solid var(--border)', marginBottom: 4,
    }}>
      <span></span><span>Name</span>
      <span style={{ textAlign: 'right' }}>Size</span>
      <span>Modified</span><span></span>
    </div>
  );
}
