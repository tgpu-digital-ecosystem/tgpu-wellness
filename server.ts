import express from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import fs from 'node:fs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const HOST = '0.0.0.0';
const isProd = process.env.NODE_ENV === 'production';

async function startServer() {
  const app = express();
  const publicDir = path.join(__dirname, 'public');
  const distDir = path.join(__dirname, 'dist');

  app.disable('x-powered-by');
  app.use(express.json());

  // Health endpoint for deployment checks
  app.get('/api/health', (_req, res) => {
    res.set('Cache-Control', 'no-store').json({ ok: true, service: 'tgpu-wellness', accountMode: 'guest-preview', clinicalExchange: false });
  });

  app.use((req, res, next) => {
    if (req.path === '/firebase-applet-config.json') return res.status(503).set('Cache-Control', 'no-store').json({ error: 'Wellness cloud accounts are not enabled' });
    if (/^\/assets\/aistudio(?:\/|$)/i.test(req.path)) return res.status(404).set('Cache-Control', 'no-store').json({ error: 'Not found' });
    if (req.path === '/api' || req.path.startsWith('/api/')) return res.status(404).set('Cache-Control', 'no-store').json({ error: 'Not found' });
    next();
  });

  // Serve existing static assets, account pages, product pages, and legacy routes
  app.use(
    express.static(publicDir, {
      index: 'index.html',
      extensions: ['html'],
    })
  );

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true, hmr: false },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(distDir));
    app.use((_req, res) => {
      const indexFile = path.join(distDir, 'index.html');
      if (fs.existsSync(indexFile)) {
        return res.sendFile(indexFile);
      }
      return res.status(404).sendFile(path.join(publicDir, '404.html'));
    });
  }

  app.listen(PORT, HOST, () => {
    console.log(`TGPU Wellness listening on http://${HOST}:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start TGPU Wellness server:', err);
  process.exit(1);
});
