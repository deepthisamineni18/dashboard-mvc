const fs = require('fs');
const path = require('path');
const { DATA_ROOT, MAX_SEARCH_RESULTS } = require('../config');

// ─── Helpers ──────────────────────────────────────────────────────────────────

function resolveSafePath(requestedPath) {
  const resolved = path.resolve(DATA_ROOT, requestedPath.replace(/^\//, ''));
  if (!resolved.startsWith(DATA_ROOT)) {
    throw new Error('Path traversal not allowed');
  }
  return resolved;
}

function statItem(fullPath) {
  const stat = fs.statSync(fullPath);
  const isFolder = stat.isDirectory();
  const relativePath = fullPath.replace(DATA_ROOT, '') || '/';
  return {
    name: path.basename(fullPath),
    path: relativePath,
    isFolder,
    size: isFolder ? null : stat.size,
    modified: stat.mtime.toISOString(),
  };
}

// ─── Model methods ────────────────────────────────────────────────────────────

function listDirectory(requestedPath) {
  const fullPath = resolveSafePath(requestedPath);
  if (!fs.existsSync(fullPath)) throw Object.assign(new Error('Path not found'), { status: 404 });
  if (!fs.statSync(fullPath).isDirectory()) throw Object.assign(new Error('Not a directory'), { status: 400 });

  const entries = fs.readdirSync(fullPath).map(name => statItem(path.join(fullPath, name)));
  entries.sort((a, b) => {
    if (a.isFolder !== b.isFolder) return a.isFolder ? -1 : 1;
    return a.name.localeCompare(b.name);
  });
  return entries;
}

function readFile(requestedPath) {
  const fullPath = resolveSafePath(requestedPath);
  if (!fs.existsSync(fullPath)) throw Object.assign(new Error('File not found'), { status: 404 });
  if (fs.statSync(fullPath).isDirectory()) throw Object.assign(new Error('Path is a directory'), { status: 400 });
  return fs.readFileSync(fullPath, 'utf8');
}

function statPath(requestedPath) {
  const fullPath = resolveSafePath(requestedPath);
  if (!fs.existsSync(fullPath)) throw Object.assign(new Error('Not found'), { status: 404 });
  return statItem(fullPath);
}

function getDownloadPath(requestedPath) {
  const fullPath = resolveSafePath(requestedPath);
  if (!fs.existsSync(fullPath)) throw Object.assign(new Error('Not found'), { status: 404 });
  return { fullPath, stat: fs.statSync(fullPath) };
}

function searchFiles(searchPath, query) {
  if (!query.trim()) return [];
  const results = [];
  const q = query.toLowerCase();

  function walk(dir) {
    try {
      for (const name of fs.readdirSync(dir)) {
        const full = path.join(dir, name);
        if (name.toLowerCase().includes(q)) results.push(statItem(full));
        try { if (fs.statSync(full).isDirectory()) walk(full); } catch (_) {}
      }
    } catch (_) {}
  }

  walk(resolveSafePath(searchPath));
  return results.slice(0, MAX_SEARCH_RESULTS);
}

module.exports = { listDirectory, readFile, statPath, getDownloadPath, searchFiles, resolveSafePath };
