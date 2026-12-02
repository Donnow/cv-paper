import { defineConfig } from '@playwright/test';

const baseURL = 'http://127.0.0.1:4175';
const outputDir = 'node_modules/.cache/cv-paper-e2e';

export default defineConfig({
  testDir: './e2e',
  forbidOnly: Boolean(process.env.CI),
  use: {
    baseURL,
    browserName: 'chromium',
    trace: 'retain-on-failure',
    launchOptions: { executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE },
  },
  webServer: {
    command: `npm run build -- --outDir ${outputDir} && npm run preview -- --outDir ${outputDir} --host 127.0.0.1 --port 4175 --strictPort`,
    url: baseURL,
  },
});
