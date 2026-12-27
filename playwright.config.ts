import { defineConfig, devices } from '@playwright/test';

const url = 'http://localhost:4329';

// Tests run against the production build. The two sizes match the design screenshots.
export default defineConfig({
  testDir: 'tests',
  fullyParallel: true,
  use: { baseURL: url },
  projects: [
    {
      name: 'desktop',
      use: {
        ...devices['Desktop Chrome'],
        viewport: { width: 1440, height: 900 },
      },
    },
    {
      name: 'phone',
      use: {
        ...devices['Desktop Chrome'],
        viewport: { width: 390, height: 844 },
      },
    },
  ],
  webServer: {
    command: 'npm run build && npm run preview -- --port 4329 --ignore-lock',
    url,
    reuseExistingServer: false,
  },
});
