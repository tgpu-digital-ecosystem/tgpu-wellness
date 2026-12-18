import { defineConfig } from '@playwright/test';
export default defineConfig({
  testDir:'./tests',
  testMatch:'**/*-browser.spec.mjs',
  workers:2,
  use: {
    browserName:'chromium',
    reducedMotion:'reduce',
    launchOptions: process.env.CHROMIUM_PATH ? {executablePath:process.env.CHROMIUM_PATH} : {},
  },
  webServer: {
    command: process.env.WELLNESS_FIXTURE_HOST === 'true' ? 'node --import tsx scripts/preview-test-host.mjs' : 'wrangler dev --local --ip 127.0.0.1 --port 8789',
    url: 'http://127.0.0.1:8789/api/health',
    timeout:120000,
    reuseExistingServer:false,
    env:{WRANGLER_SEND_METRICS:'false'},
  },
});
