import React from 'react';

/* ── Classic orange folder (Image 2 style) ──────────────────────── */
export const IconFolder = ({ size = 20 }) => (
  <svg width={size} height={size} viewBox="0 0 56 46" fill="none" xmlns="http://www.w3.org/2000/svg">
    {/* Tab flap */}
    <path d="M2 10C2 8.34 3.34 7 5 7H20L24 12H51C52.66 12 54 13.34 54 15V40C54 41.66 52.66 43 51 43H5C3.34 43 2 41.66 2 40V10Z" fill="#F0A030"/>
    {/* Body lighter shade */}
    <path d="M2 14H54V40C54 41.66 52.66 43 51 43H5C3.34 43 2 41.66 2 40V14Z" fill="#F5B042"/>
    {/* Top edge highlight */}
    <path d="M2 14H54V17H2V14Z" fill="#F8C060" opacity="0.5"/>
    {/* Bottom shadow */}
    <path d="M2 39H54V43H5C3.34 43 2 41.66 2 40V39Z" fill="#D4881A" opacity="0.35"/>
  </svg>
);

/* ── .log file ────────────────────────────────────────────────────── */
export const IconLog = ({ size = 20 }) => (
  <svg width={size} height={size} viewBox="0 0 42 50" fill="none">
    <path d="M4 2H28L38 12V48H4V2Z" fill="#EDE8DF" stroke="#D4CCB8" strokeWidth="1.2"/>
    <path d="M28 2L38 12H28V2Z" fill="#DDD6CA" stroke="#D4CCB8" strokeWidth="1.2"/>
    <rect x="4" y="36" width="34" height="12" fill="#6B48C8"/>
    <text x="21" y="44.5" textAnchor="middle" fill="white" fontSize="7.5" fontFamily="monospace" fontWeight="bold">LOG</text>
    <line x1="9" y1="18" x2="33" y2="18" stroke="#BFB8A8" strokeWidth="1.2"/>
    <line x1="9" y1="23" x2="29" y2="23" stroke="#D4CCB8" strokeWidth="1.2"/>
    <line x1="9" y1="28" x2="31" y2="28" stroke="#D4CCB8" strokeWidth="1.2"/>
  </svg>
);

/* ── .json file ───────────────────────────────────────────────────── */
export const IconJson = ({ size = 20 }) => (
  <svg width={size} height={size} viewBox="0 0 42 50" fill="none">
    <path d="M4 2H28L38 12V48H4V2Z" fill="#EDE8DF" stroke="#D4CCB8" strokeWidth="1.2"/>
    <path d="M28 2L38 12H28V2Z" fill="#DDD6CA" stroke="#D4CCB8" strokeWidth="1.2"/>
    <rect x="4" y="36" width="34" height="12" fill="#2D7A4F"/>
    <text x="21" y="44.5" textAnchor="middle" fill="white" fontSize="6.5" fontFamily="monospace" fontWeight="bold">JSON</text>
    <text x="21" y="26" textAnchor="middle" fill="#2D7A4F" fontSize="11" fontFamily="monospace">{'{ }'}</text>
  </svg>
);

/* ── .txt file ────────────────────────────────────────────────────── */
export const IconTxt = ({ size = 20 }) => (
  <svg width={size} height={size} viewBox="0 0 42 50" fill="none">
    <path d="M4 2H28L38 12V48H4V2Z" fill="#EDE8DF" stroke="#D4CCB8" strokeWidth="1.2"/>
    <path d="M28 2L38 12H28V2Z" fill="#DDD6CA" stroke="#D4CCB8" strokeWidth="1.2"/>
    <rect x="4" y="36" width="34" height="12" fill="#9B8E78"/>
    <text x="21" y="44.5" textAnchor="middle" fill="white" fontSize="7.5" fontFamily="monospace" fontWeight="bold">TXT</text>
    <line x1="9" y1="18" x2="33" y2="18" stroke="#BFB8A8" strokeWidth="1.2"/>
    <line x1="9" y1="23" x2="27" y2="23" stroke="#D4CCB8" strokeWidth="1.2"/>
    <line x1="9" y1="28" x2="30" y2="28" stroke="#D4CCB8" strokeWidth="1.2"/>
  </svg>
);

/* ── .sh file ─────────────────────────────────────────────────────── */
export const IconSh = ({ size = 20 }) => (
  <svg width={size} height={size} viewBox="0 0 42 50" fill="none">
    <path d="M4 2H28L38 12V48H4V2Z" fill="#EDE8DF" stroke="#D4CCB8" strokeWidth="1.2"/>
    <path d="M28 2L38 12H28V2Z" fill="#DDD6CA" stroke="#D4CCB8" strokeWidth="1.2"/>
    <rect x="4" y="36" width="34" height="12" fill="#2D7A4F"/>
    <text x="21" y="44.5" textAnchor="middle" fill="white" fontSize="8" fontFamily="monospace" fontWeight="bold">SH</text>
    <text x="11" y="27" fill="#2D7A4F" fontSize="10" fontFamily="monospace">$_</text>
  </svg>
);

/* ── Generic file ────────────────────────────────────────────────── */
export const IconFile = ({ size = 20 }) => (
  <svg width={size} height={size} viewBox="0 0 42 50" fill="none">
    <path d="M4 2H28L38 12V48H4V2Z" fill="#EDE8DF" stroke="#D4CCB8" strokeWidth="1.2"/>
    <path d="M28 2L38 12H28V2Z" fill="#DDD6CA" stroke="#D4CCB8" strokeWidth="1.2"/>
    <line x1="9" y1="19" x2="33" y2="19" stroke="#BFB8A8" strokeWidth="1.2"/>
    <line x1="9" y1="25" x2="29" y2="25" stroke="#D4CCB8" strokeWidth="1.2"/>
    <line x1="9" y1="31" x2="31" y2="31" stroke="#D4CCB8" strokeWidth="1.2"/>
  </svg>
);

/* ── UI icons ──────────────────────────────────────────────────────── */
export const IconSearch = ({ size = 14 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
  </svg>
);

export const IconDownload = ({ size = 13 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
    <polyline points="7 10 12 15 17 10"/>
    <line x1="12" y1="15" x2="12" y2="3"/>
  </svg>
);

export const IconChevLeft = ({ size = 13 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
    <polyline points="15 18 9 12 15 6"/>
  </svg>
);

export const IconClose = ({ size = 14 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
  </svg>
);

export const IconGrid = ({ size = 13 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/>
    <rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/>
  </svg>
);

export const IconList = ({ size = 13 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <line x1="8" y1="6" x2="21" y2="6"/><line x1="8" y1="12" x2="21" y2="12"/>
    <line x1="8" y1="18" x2="21" y2="18"/>
    <line x1="3" y1="6" x2="3.01" y2="6"/><line x1="3" y1="12" x2="3.01" y2="12"/>
    <line x1="3" y1="18" x2="3.01" y2="18"/>
  </svg>
);

export const IconSignal = ({ size = 16 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="#E8831A" strokeWidth="2">
    <polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/>
  </svg>
);

export const IconCopy = ({ size = 13 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <rect x="9" y="9" width="13" height="13" rx="2"/>
    <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>
  </svg>
);

export const IconPass = ({ size = 11 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="#2D7A4F" strokeWidth="2.5">
    <polyline points="20 6 9 17 4 12"/>
  </svg>
);

export const IconFail = ({ size = 11 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="#C0392B" strokeWidth="2.5">
    <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
  </svg>
);

export function getFileIcon(item, size = 20) {
  if (item.isFolder) return <IconFolder size={size} />;
  const ext = (item.name.split('.').pop() || '').toLowerCase();
  if (ext === 'json') return <IconJson size={size} />;
  if (ext === 'log') return <IconLog size={size} />;
  if (ext === 'sh') return <IconSh size={size} />;
  if (ext === 'txt') return <IconTxt size={size} />;
  return <IconFile size={size} />;
}

export function getFileAccentColor(item) {
  if (item.isFolder) return '#F0A030';
  const ext = (item.name.split('.').pop() || '').toLowerCase();
  if (ext === 'json') return '#2D7A4F';
  if (ext === 'log') return '#6B48C8';
  if (ext === 'sh') return '#2D7A4F';
  return '#9B8E78';
}
