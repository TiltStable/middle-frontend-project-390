import { defineConfig } from '@playwright/test';

// The address of the running application comes from the environment only:
// no hardcoded URLs, so local dev server, vite preview and CI are all valid targets.
const appUrl = process.env.APP_URL;

if (!appUrl) {
  throw new Error(
    'APP_URL is not set. Start the app (npm run mock + npm run dev) and run: APP_URL=http://localhost:5173 make test',
  );
}

new URL(appUrl);

export default defineConfig({
  testDir: './e2e',
  retries: process.env.CI ? 1 : 0,
  use: {
    baseURL: appUrl,
    // Windows dev machines use the preinstalled Edge; Linux (CI, WSL) uses
    // the Playwright chromium build installed via `npx playwright install`.
    channel: process.platform === 'win32' ? 'msedge' : 'chromium',
  },
});
