import { defineConfig, devices } from '@playwright/test';
export default defineConfig({
  testDir: 'tests/e2e',
  timeout: 30_000,
  workers: 4,
  projects: [
    { name: 'chromium', testIgnore: /youtube\.spec/, use: { ...devices['Desktop Chrome'], baseURL: 'http://localhost:4321' } },
    { name: 'youtube', testMatch: /youtube\.spec/, use: { ...devices['Desktop Chrome'], baseURL: 'http://localhost:4322' } },
  ],
  webServer: [
    { command: 'node scripts/e2e-server.mjs', url: 'http://localhost:4322', reuseExistingServer: false, timeout: 240_000 },
  ],
});
