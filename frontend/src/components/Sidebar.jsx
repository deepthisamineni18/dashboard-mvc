import React, { useEffect, useState } from 'react';
import { listDir } from '../api';
import { IconFolder, IconSignal } from './Icons';

export default function Sidebar({ currentPath, onNavigate }) {
  const [services, setServices] = useState([]);

  useEffect(() => {
    listDir('/test_pipeline_results')
      .then(items => {
        setServices(items.filter(i => i.isFolder));
      })
      .catch(() => {});
  }, []);

  return (
    <div style={{
      width: 230, flexShrink: 0,
      background: 'var(--bg-1)',
      borderRight: '1px solid var(--border)',
      overflowY: 'auto',
      display: 'flex', flexDirection: 'column',
    }}>
      {/* Logo */}
      <div style={{
        display: 'flex', alignItems: 'center', gap: 10,
        padding: '18px 16px 15px',
        borderBottom: '1px solid var(--border)',
      }}>
        <div style={{
          width: 32, height: 32, borderRadius: 8,
          background: '#FEF0DC',
          border: '1px solid #F0A03066',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          flexShrink: 0,
        }}>
          <IconSignal size={15} />
        </div>
        <div>
          <div style={{
            fontFamily: 'var(--sans)', fontSize: 13, fontWeight: 700,
            color: 'var(--text-0)', letterSpacing: '-0.01em', lineHeight: 1.2,
          }}>
            Test Report
          </div>
          <div style={{ fontSize: 10, color: 'var(--text-2)', letterSpacing: '0.04em', fontWeight: 500 }}>
            Dashboard
          </div>
        </div>
      </div>

      {/* Navigation */}
      <div style={{ padding: '14px 10px 4px' }}>
        <SectionLabel>Navigation</SectionLabel>
        <NavItem label="/ root" active={currentPath === '/'} onClick={() => onNavigate('/')} />
        <NavItem label="pipeline results" active={currentPath === '/test_pipeline_results'} onClick={() => onNavigate('/test_pipeline_results')} icon={<IconFolder size={14}/>} />
      </div>

      <div style={{ height: 1, background: 'var(--border)', margin: '8px 12px' }} />

      {/* Pipelines */}
      <div style={{ padding: '4px 10px' }}>
        <SectionLabel>Pipelines</SectionLabel>
        {services.map(svc => {
          const active = currentPath.startsWith(svc.path);
          return (
            <div
              key={svc.path}
              onClick={() => onNavigate(svc.path)}
              onMouseEnter={e => { if (!active) e.currentTarget.style.background = 'var(--bg-2)'; }}
              onMouseLeave={e => { if (!active) e.currentTarget.style.background = 'transparent'; }}
              style={{
                display: 'flex', alignItems: 'center', gap: 8,
                padding: '7px 9px', borderRadius: 7, cursor: 'pointer',
                fontSize: 12, fontFamily: 'var(--sans)', fontWeight: active ? 600 : 400,
                color: active ? 'var(--accent-hi)' : 'var(--text-1)',
                background: active ? 'var(--accent-lo)' : 'transparent',
                border: `1px solid ${active ? '#F0A03044' : 'transparent'}`,
                transition: 'all 0.12s', marginBottom: 2,
              }}
            >
              <IconFolder size={15} />
              <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', flex: 1 }}>
                {svc.name}
              </span>
              {active && <span style={{ width: 6, height: 6, borderRadius: '50%', background: 'var(--accent)', flexShrink: 0 }} />}
            </div>
          );
        })}
      </div>

      <div style={{ flex: 1 }} />
      <div style={{ padding: '12px 16px', borderTop: '1px solid var(--border)' }}>
        <div style={{ fontSize: 10, color: 'var(--text-2)', lineHeight: 1.7, fontFamily: 'var(--mono)' }}>
          <span style={{ color: 'var(--accent)', fontWeight: 700 }}>TRD</span> · v1.0.0<br/>
          <span>CI Pipeline Viewer</span>
        </div>
      </div>
    </div>
  );
}

function SectionLabel({ children }) {
  return (
    <div style={{
      fontSize: 10, fontWeight: 700, letterSpacing: '0.1em',
      textTransform: 'uppercase', color: 'var(--text-2)',
      padding: '0 6px 8px',
    }}>{children}</div>
  );
}

function NavItem({ label, active, onClick, icon }) {
  return (
    <div
      onClick={onClick}
      onMouseEnter={e => { if (!active) e.currentTarget.style.background = 'var(--bg-2)'; }}
      onMouseLeave={e => { if (!active) e.currentTarget.style.background = 'transparent'; }}
      style={{
        display: 'flex', alignItems: 'center', gap: 8,
        padding: '6px 9px', borderRadius: 6, cursor: 'pointer',
        fontSize: 12, fontFamily: 'var(--sans)',
        color: active ? 'var(--accent-hi)' : 'var(--text-1)',
        background: active ? 'var(--accent-lo)' : 'transparent',
        border: `1px solid ${active ? '#F0A03044' : 'transparent'}`,
        transition: 'all 0.12s', marginBottom: 2,
        fontWeight: active ? 600 : 400,
      }}
    >
      {icon || <span style={{ fontSize: 13 }}>⌂</span>}
      <span>{label}</span>
    </div>
  );
}
