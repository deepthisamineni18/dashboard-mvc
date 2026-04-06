const BASE = process.env.REACT_APP_API_URL || '';

export async function listDir(path = '/') {
  const res = await fetch(`${BASE}/api/list?path=${encodeURIComponent(path)}`);
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
}

export async function getFile(path) {
  const res = await fetch(`${BASE}/api/file?path=${encodeURIComponent(path)}`);
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.text();
}

export async function statItem(path) {
  const res = await fetch(`${BASE}/api/stat?path=${encodeURIComponent(path)}`);
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
}

export async function searchFiles(q, path = '/') {
  const res = await fetch(`${BASE}/api/search?q=${encodeURIComponent(q)}&path=${encodeURIComponent(path)}`);
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
}

export function downloadUrl(path) {
  return `${BASE}/api/download?path=${encodeURIComponent(path)}`;
}

export function triggerDownload(path, filename) {
  const a = document.createElement('a');
  a.href = downloadUrl(path);
  a.download = filename;
  a.click();
}

export function formatSize(bytes) {
  if (bytes == null) return '—';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1048576) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / 1048576).toFixed(1)} MB`;
}

export function formatDate(iso) {
  if (!iso) return '—';
  const d = new Date(iso);
  return d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })
    + ' ' + d.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
}
