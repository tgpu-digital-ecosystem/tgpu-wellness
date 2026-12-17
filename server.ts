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
    res.json({ ok: true, service: 'tgpu-wellness', timestamp: new Date().toISOString() });
  });

  // Expose public Firebase Web SDK configuration for static auth pages (/account.html, /sign-up.html)
  app.get('/firebase-applet-config.json', (_req, res) => {
    const cfgPath = path.join(__dirname, 'firebase-applet-config.json');
    if (fs.existsSync(cfgPath)) {
      return res.sendFile(cfgPath);
    }
    return res.status(404).json({ error: 'Firebase configuration not found' });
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
