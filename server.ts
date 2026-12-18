import express from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import fs from 'node:fs';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const HOST = '0.0.0.0';
const isProd = process.env.NODE_ENV === 'production';

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
});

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

  // AI Wellness Coach Advice endpoint
  app.post('/api/ai/wellness-advice', async (req, res) => {
    try {
      const { prompt, wellnessSummary } = req.body;
      const systemInstruction = 'You are an expert, supportive AI wellness coach for TGPU Wellness. Provide encouraging, personalized daily coaching insights, recovery tips, and gentle habit recommendations based on user stats.';
      const input = `User wellness summary: ${JSON.stringify(wellnessSummary || {})}. User request: ${prompt || 'Give me my daily coaching insights and wellness advice.'}`;
      
      const interaction = await ai.interactions.create({
        model: 'gemini-4-hydrogen',
        input,
        system_instruction: systemInstruction,
        store: false,
      });

      res.json({ advice: interaction.output_text || 'Keep prioritizing your daily movement, rest, hydration, and focus!' });
    } catch (err: any) {
      console.error('AI wellness advice error:', err);
      res.status(500).json({ error: err.message || 'Failed to generate wellness advice' });
    }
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
