import { defineConfig, devices } from "@playwright/test";

/**
 * E2E tests run against a production build in Demo Mode (no paid API calls).
 * `npm run test:e2e` builds first (pretest:e2e), then starts `next start` on port 3100.
 * All projects use Chromium (with each device's viewport/touch settings) so only one browser is
 * needed on Windows CI machines.
 */
const PORT = Number(process.env.E2E_PORT || 3100);
const chromium = (d: (typeof devices)[string]) => ({ ...d, browserName: "chromium" as const, defaultBrowserType: "chromium" as const });

export default defineConfig({
  testDir: "tests/e2e",
  timeout: 60_000,
  expect: { timeout: 10_000 },
  fullyParallel: false,
  workers: 1,
  retries: 0,
  reporter: [["list"]],
  use: { baseURL: `http://localhost:${PORT}`, trace: "retain-on-failure" },
  webServer: {
    command: `npx next start -p ${PORT}`,
    url: `http://localhost:${PORT}/api/health`,
    reuseExistingServer: true,
    timeout: 120_000,
    env: { DEMO_MODE: "true", DEMO_NO_DELAY: "true", PUBLIC_URL: `http://localhost:${PORT}` },
  },
  projects: [
    { name: "galaxy-360", use: { ...chromium(devices["Galaxy S9+"]), viewport: { width: 360, height: 800 } } },
    { name: "pixel-7", use: chromium(devices["Pixel 7"]), testIgnore: /screens|kamala/ },
    { name: "iphone-se", use: chromium(devices["iPhone SE"]), testIgnore: /screens|kamala/ },
    { name: "iphone-15", use: chromium(devices["iPhone 15"]), testIgnore: /screens|kamala/ },
    { name: "tablet", use: chromium(devices["iPad (gen 7)"]), testIgnore: /screens|kamala/ },
    { name: "desktop", use: { ...devices["Desktop Chrome"] }, testIgnore: /screens|kamala/ },
  ],
});
