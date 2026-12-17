import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['icon.svg', 'apple-touch-icon.png', 'pwa-192x192.png', 'pwa-512x512.png', 'pwa-maskable-512x512.png'],
      manifest: {
        id: '/',
        name: 'TGPU Wellness — Student & Family Wellbeing',
        short_name: 'Wellness',
        description: 'Healthy habits. Meaningful living. A privacy-first wellbeing companion for students and families.',
        theme_color: '#103B2C',
        background_color: '#FAFAF6',
        display: 'standalone',
        start_url: '/',
        scope: '/',
        icons: [
          {
            src: '/pwa-192x192.png',
            sizes: '192x192',
            type: 'image/png',
            purpose: 'any',
          },
          {
            src: '/pwa-512x512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'any',
          },
          {
            src: '/pwa-maskable-512x512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'maskable',
          },
        ],
      },
      workbox: {
        maximumFileSizeToCacheInBytes: 5 * 1024 * 1024,
        globPatterns: ['index.html', 'assets/*-*.{js,css,jpg,webp,png,woff2}', 'manifest.webmanifest', 'icon.svg', 'pwa-*.png', 'apple-touch-icon.png'],
        globIgnores: ['**/aistudio/**', '**/*.map'],
        navigateFallbackDenylist: [/^\/api(?:\/|$)/, /^\/assets\/aistudio(?:\/|$)/i, /^\/firebase-applet-config\.json$/, /^\/account\.html/, /^\/sign-up\.html/, /^\/reset-password\.html/, /^\/auth-confirm\.html/, /^\/kunyit-hitam/, /^\/moringa/, /^\/sacha-inchi/, /^\/tongkat-ali/, /^\/legacy-wellness/, /^\/v1/],
      },
      devOptions: {
        enabled: true,
        type: 'module',
      },
    }),
  ],
  server: {
    host: '0.0.0.0',
    port: 3000,
    hmr: false,
  },
  build: {
    outDir: 'dist',
    emptyOutDir: true,
  },
});
