const path = require('path');
const fs = require('fs');
const express = require('express');
const os = require('os');
const multer = require('multer');
const extract = require('extract-zip');
const helmet = require('helmet');
const compression = require('compression');
const morgan = require('morgan');
require('dotenv').config();

const app = express();

// Security headers
app.use(helmet({
  contentSecurityPolicy: false
}));

// HTTP request logging
app.use(morgan('combined'));

// Gzip/Brotli compression
app.use(compression());

// Determine content directories
const siteDir = path.resolve(__dirname, 'site');
const publicDir = path.resolve(__dirname, 'public');

// Serve from site first (if present), then fall back to public
app.use(express.static(siteDir, {
  maxAge: '7d',
  setHeaders: (res, filePath) => {
    if (path.extname(filePath) === '.html') {
      res.setHeader('Cache-Control', 'no-cache');
    }
  }
}));
app.use(express.static(publicDir, {
  maxAge: '7d',
  setHeaders: (res, filePath) => {
    if (path.extname(filePath) === '.html') {
      res.setHeader('Cache-Control', 'no-cache');
    }
  }
}));

// Health check
app.get('/healthz', (_req, res) => {
  res.status(200).json({ status: 'ok' });
});

// SPA fallback mode: serve index.html for unknown routes if SPA_MODE=true
const isSpaMode = String(process.env.SPA_MODE || '').toLowerCase() === 'true';
if (isSpaMode) {
  app.get('*', (req, res, next) => {
    const requestedPath = path.join(contentDir, req.path);
    if (fs.existsSync(requestedPath) && fs.statSync(requestedPath).isFile()) {
      return next();
    }
    const indexPath = path.join(contentDir, 'index.html');
    if (fs.existsSync(indexPath)) {
      return res.sendFile(indexPath);
    }
    return next();
  });
}

// 404 handler
app.use((req, res) => {
  const notFoundPath = path.join(contentDir, '404.html');
  if (fs.existsSync(notFoundPath)) {
    return res.status(404).sendFile(notFoundPath);
  }
  res.status(404).send('Not Found');
});

const port = Number(process.env.PORT) || 3000;
app.listen(port, () => {
  // eslint-disable-next-line no-console
  console.log(`Server listening on http://localhost:${port}`);
});

// ---------------------- Admin upload ----------------------
const uploadToken = process.env.UPLOAD_TOKEN || '';
const upload = multer({
  dest: path.join(os.tmpdir(), 'site-upload'),
  limits: { fileSize: 1024 * 1024 * 500 } // 500MB
});

function ensureToken(req, res, next) {
  if (!uploadToken) return res.status(503).json({ error: 'Uploads disabled. Set UPLOAD_TOKEN.' });
  const token = req.get('x-upload-token') || req.query.token;
  if (token !== uploadToken) return res.status(401).json({ error: 'Unauthorized' });
  next();
}

app.get('/admin', (_req, res) => {
  const adminHtml = path.join(publicDir, 'admin.html');
  if (fs.existsSync(adminHtml)) return res.sendFile(adminHtml);
  res.status(404).send('Admin page not found');
});

app.post('/admin/upload', ensureToken, upload.single('file'), async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ error: 'No file uploaded. Use field name "file".' });
    const filePath = req.file.path;

    // Prepare temp extract dir
    const tmpExtractDir = fs.mkdtempSync(path.join(os.tmpdir(), 'site-extract-'));

    // Extract ZIP
    await extract(filePath, { dir: tmpExtractDir });

    // Determine source content folder (handle single top-level folder case)
    let sourceDir = tmpExtractDir;
    const entries = fs.readdirSync(tmpExtractDir, { withFileTypes: true });
    if (entries.length === 1 && entries[0].isDirectory()) {
      sourceDir = path.join(tmpExtractDir, entries[0].name);
    }

    // Replace site directory content
    fs.rmSync(siteDir, { recursive: true, force: true });
    fs.mkdirSync(siteDir, { recursive: true });
    fs.cpSync(sourceDir, siteDir, { recursive: true });

    // Cleanup uploaded file
    fs.rmSync(filePath, { force: true });

    res.json({ ok: true });
  } catch (err) {
    // eslint-disable-next-line no-console
    console.error(err);
    res.status(500).json({ error: 'Failed to import ZIP' });
  }
});

