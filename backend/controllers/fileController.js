const archiver = require('archiver');
const fs = require('fs');
const path = require('path');
const FileSystem = require('../models/fileSystem');

// ─── Directory listing ────────────────────────────────────────────────────────
const list = async (req, res) => {
  try {
    const entries = await FileSystem.listDirectory(req.query.path || '/');
    res.json(entries);
  } catch (e) {
    res.status(e.status || 500).json({ error: e.message });
  }
};

// ─── File content ─────────────────────────────────────────────────────────────
const readFile = async (req, res) => {
  try {
    const content = await FileSystem.readFile(req.query.path || '');
    res.type('text/plain').send(content);
  } catch (e) {
    res.status(e.status || 500).json({ error: e.message });
  }
};

// ─── Item stat ────────────────────────────────────────────────────────────────
const stat = async (req, res) => {
  try {
    const result = await FileSystem.statPath(req.query.path || '/');
    res.json(result);
  } catch (e) {
    res.status(e.status || 500).json({ error: e.message });
  }
};

// ─── Download (file or zipped folder) ────────────────────────────────────────
const download = async (req, res) => {
  try {
    const { fullPath, stat: fileStat } = await FileSystem.getDownloadPath(req.query.path || '');

    if (!fileStat.isDirectory()) {
      const name = path.basename(fullPath);
      res.setHeader('Content-Disposition', `attachment; filename="${name}"`);
      res.setHeader('Content-Type', 'application/octet-stream');
      return fs.createReadStream(fullPath).pipe(res);
    }

    const folderName = path.basename(fullPath);
    res.setHeader('Content-Disposition', `attachment; filename="${folderName}.tar.gz"`);
    res.setHeader('Content-Type', 'application/gzip');

    const archive = archiver('tar', { gzip: true, gzipOptions: { level: 6 } });
    archive.on('error', err => {
      if (!res.headersSent) res.status(500).json({ error: err.message });
    });
    archive.pipe(res);
    archive.directory(fullPath, folderName);
    archive.finalize();
  } catch (e) {
    res.status(e.status || 500).json({ error: e.message });
  }
};

// ─── Search ───────────────────────────────────────────────────────────────────
const search = async (req, res) => {
  try {
    const { path: searchPath = '/', q = '' } = req.query;
    const results = await FileSystem.searchFiles(searchPath, q);
    res.json(results);
  } catch (e) {
    res.status(e.status || 500).json({ error: e.message });
  }
};

// ─── Export all together ──────────────────────────────────────────────────────
module.exports = { list, readFile, stat, download, search };
