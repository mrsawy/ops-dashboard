import { defineConfig, devices } from '@playwright/test';
import { API_URL, WEB_URL } from './e2e/support/urls';

const isCi = Boolean(process.env.CI);

/** Own ports and an own build folder, so the tests run next to `npm run dev`. Needs both apps built. */
export default defineConfig({
  testDir: './e2e',
  // All tests share one API, whose state they reset and change.
  workers: 1,
  retries: isCi ? 1 : 0,
  forbidOnly: isCi,
  timeout: 20_000,
  reporter: isCi ? [['github'], ['html', { open: 'never' }]] : 'list',
  use: {
    baseURL: WEB_URL,
    trace: 'retain-on-failure',
    // OpenStreetMap's servers are not for automated tests. Pages also have to work without them.
    ...devices['Desktop Chrome'],
  },
  webServer: [
    {
      command: 'node dist/src/main.js',
      cwd: '../api',
      url: `${API_URL}/health`,
      env: {
        PORT: new URL(API_URL).port,
        WEB_ORIGIN: WEB_URL,
        JWT_SECRET: 'only-for-browser-tests-only-for-browser-tests',
        COOKIE_SECURE: 'false',
        SIMULATOR_ENABLED: 'false',
        ENABLE_TEST_CONTROLS: 'true',
      },
    },
    {
      command: `next start --port ${new URL(WEB_URL).port}`,
      url: `${WEB_URL}/login`,
      env: {
        NEXT_DIST_DIR: '.next-e2e',
        DEMO_LOGIN: 'true',
        DEMO_ADMIN_EMAIL: 'admin@ops.test',
        DEMO_ADMIN_PASSWORD: 'admin-demo-1234',
        DEMO_VIEWER_EMAIL: 'viewer@ops.test',
        DEMO_VIEWER_PASSWORD: 'viewer-demo-1234',
      },
    },
  ],
});
