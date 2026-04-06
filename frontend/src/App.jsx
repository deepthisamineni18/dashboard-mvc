import React, { useState, useCallback, useEffect } from 'react';
import Sidebar from './components/Sidebar';
import Header from './components/Header';
import FileModal from './components/FileModal';
import ContextMenu from './components/ContextMenu';
import ToastContainer, { toast } from './components/Toast';
import { GridCard, ListRow, SectionHeader, ListHeader } from './components/FileItems';
import { listDir, getFile, triggerDownload } from './api';

function Spinner() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100%', gap: 14, color: 'var(--text-2)' }}>
      <div style={{ width: 30, height: 30, border: '2px solid var(--border)', borderTopColor: 'var(--accent)', borderRadius: '50%', animation: 'spin 0.7s linear infinite' }} />
      <span style={{ fontSize: 12, fontWeight: 500 }}>Loading…</span>
    </div>
  );
}

function EmptyState({ error }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: 220, gap: 12, color: 'var(--text-2)', fontSize: 13 }}>
      <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.2">
        {error ? <><circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/></> : <path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"/>}
      </svg>
      <span style={{ color: error ? 'var(--red)' : 'var(--text-2)', fontWeight: 500 }}>{error || 'Empty directory'}</span>
    </div>
  );
}

function StatsBar({ items }) {
  if (!items.length) return null;
  const folders = items.filter(i => i.isFolder).length;
  const files = items.filter(i => !i.isFolder).length;
  const logs = items.filter(i => !i.isFolder && i.name.endsWith('.log')).length;
  const jsons = items.filter(i => !i.isFolder && i.name.endsWith('.json')).length;
  return (
    <div style={{ display: 'flex', alignItems: 'center', height: 36, padding: '0 20px', background: 'var(--bg-1)', borderBottom: '1px solid var(--border)', fontSize: 11, color: 'var(--text-2)', fontWeight: 500, gap: 0 }}>
      {folders > 0 && <Chip color="#F0A030" label="Folders" value={folders} />}
      {folders > 0 && files > 0 && <Div />}
      {files > 0 && <Chip color="#1A6BAD" label="Files" value={files} />}
      {logs > 0 && <><Div /><Chip color="#6B48C8" label=".log" value={logs} /></>}
      {jsons > 0 && <><Div /><Chip color="#2D7A4F" label=".json" value={jsons} /></>}
    </div>
  );
}
const Chip = ({ color, label, value }) => (
  <div style={{ display: 'flex', alignItems: 'center', gap: 5, padding: '0 10px' }}>
    <span style={{ width: 7, height: 7, borderRadius: '50%', background: color }} />
    <span style={{ color: 'var(--text-0)', fontWeight: 600 }}>{value}</span>
    <span>{label}</span>
  </div>
);
const Div = () => <div style={{ width: 1, height: 14, background: 'var(--border)' }} />;

function FileBrowser({ items, viewMode, onOpen, onContextMenu, loading, error }) {
  if (loading) return <Spinner />;
  if (error) return <EmptyState error={error} />;
  if (!items.length) return <EmptyState />;

  const folders = items.filter(i => i.isFolder);
  const files = items.filter(i => !i.isFolder);

  if (viewMode === 'grid') {
    return (
      <div style={{ padding: '24px 24px 32px' }}>
        {folders.length > 0 && (
          <>
            <SectionHeader label="Folders" count={folders.length} />
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(130px, 1fr))', gap: 12, marginBottom: 28 }}>
              {folders.map(item => <GridCard key={item.path} item={item} onOpen={onOpen} onContextMenu={onContextMenu} />)}
            </div>
          </>
        )}
        {files.length > 0 && (
          <>
            <SectionHeader label="Files" count={files.length} />
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(130px, 1fr))', gap: 12 }}>
              {files.map(item => <GridCard key={item.path} item={item} onOpen={onOpen} onContextMenu={onContextMenu} />)}
            </div>
          </>
        )}
      </div>
    );
  }

  return (
    <div style={{ padding: '18px 22px' }}>
      <ListHeader />
      {items.map(item => <ListRow key={item.path} item={item} onOpen={onOpen} onContextMenu={onContextMenu} />)}
    </div>
  );
}

export default function App() {
  const [currentPath, setCurrentPath] = useState('/');
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const [loadError, setLoadError] = useState(null);
  const [viewMode, setViewMode] = useState('grid');
  const [modalItem, setModalItem] = useState(null);
  const [modalContent, setModalContent] = useState('');
  const [modalLoading, setModalLoading] = useState(false);
  const [ctxMenu, setCtxMenu] = useState(null);

  const loadDir = useCallback(async (path) => {
    setLoading(true); setLoadError(null); setItems([]);
    try { setItems(await listDir(path)); }
    catch (e) { setLoadError(e.message); }
    finally { setLoading(false); }
  }, []);

  const navigate = useCallback(async (path) => {
    const p = path || '/';
    setCurrentPath(p);
    // Persist path in URL hash so it survives page refresh and is bookmarkable
    window.history.replaceState(null, '', '#' + p);
    await loadDir(p);
  }, [loadDir]);

  const navigateUp = useCallback(() => {
    const parts = currentPath.split('/').filter(Boolean);
    if (!parts.length) return;
    parts.pop(); navigate('/' + parts.join('/'));
  }, [currentPath, navigate]);

  // On mount, restore path from URL hash (falls back to root)
  useEffect(() => {
    const hash = window.location.hash.slice(1); // strip leading '#'
    const initial = hash || '/';
    navigate(initial);

    // Keep in sync if user navigates with browser back/forward buttons
    const onHashChange = () => {
      const h = window.location.hash.slice(1);
      const p = h || '/';
      setCurrentPath(p);
      loadDir(p);
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const openItem = useCallback(async (item) => {
    if (item.isFolder) { navigate(item.path); return; }
    setModalItem(item); setModalContent(''); setModalLoading(true);
    try { setModalContent(await getFile(item.path)); }
    catch (e) { setModalContent(`Error loading file: ${e.message}`); }
    finally { setModalLoading(false); }
  }, [navigate]);

  const handleDownload = useCallback((item) => {
    const fname = item.isFolder ? item.name + '.tar.gz' : item.name;
    triggerDownload(item.path, fname);
    toast(`Downloading ${fname}`, 'success');
  }, []);

  const handleCopyPath = useCallback((item) => {
    navigator.clipboard.writeText('/data' + item.path);
    toast('Path copied to clipboard', 'success');
  }, []);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100vh' }}>
      <div style={{ display: 'flex', flex: 1, overflow: 'hidden' }}>
        <Sidebar currentPath={currentPath} onNavigate={navigate} />
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
          <Header currentPath={currentPath} viewMode={viewMode} onViewChange={setViewMode} onNavigate={navigate} onNavigateUp={navigateUp} onOpenFile={openItem} />
          <StatsBar items={items} />
          <div style={{ flex: 1, overflowY: 'auto' }}>
            <FileBrowser items={items} viewMode={viewMode} onOpen={openItem} onContextMenu={(e, item) => { e.preventDefault(); setCtxMenu({ x: e.clientX, y: e.clientY, item }); }} loading={loading} error={loadError} />
          </div>
        </div>
      </div>
      {modalItem && <FileModal item={modalItem} content={modalContent} loading={modalLoading} onClose={() => setModalItem(null)} />}
      {ctxMenu && <ContextMenu x={ctxMenu.x} y={ctxMenu.y} item={ctxMenu.item} onClose={() => setCtxMenu(null)} onOpen={openItem} onDownload={handleDownload} onCopyPath={handleCopyPath} />}
      <ToastContainer />
    </div>
  );
}
