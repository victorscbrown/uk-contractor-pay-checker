import { defineConfig, devices } from "@playwright/test";

export default defineConfig({
  testDir: "./tests/e2e",
  fullyParallel: true,
  reporter: "list",
  use: {
    baseURL: "http://127.0.0.1:4173",
    trace: "retain-on-failure"
  },
  projects: [
    {
      name: "chromium-desktop",
      testIgnore: /prerender\.spec\.ts/,
      use: { ...devices["Desktop Chrome"], viewport: { width: 1440, height: 1000 }, browserName: "chromium" }
    },
    {
      name: "chromium-mobile",
      testIgnore: /prerender\.spec\.ts/,
      use: { ...devices["iPhone 13"], browserName: "chromium" }
    },
    {
      // Runs against the production build (npm run build first), where the page is pre-rendered.
      name: "production-build",
      testMatch: /prerender\.spec\.ts/,
      use: { ...devices["Desktop Chrome"], viewport: { width: 1440, height: 1000 }, browserName: "chromium", baseURL: "http://127.0.0.1:4174" }
    }
  ],
  webServer: [
    {
      command: "npm run dev -- --host 127.0.0.1 --port 4173",
      url: "http://127.0.0.1:4173",
      reuseExistingServer: !process.env.CI,
      timeout: 30_000
    },
    {
      command: "npm run preview -- --host 127.0.0.1 --port 4174 --strictPort",
      url: "http://127.0.0.1:4174",
      reuseExistingServer: !process.env.CI,
      timeout: 30_000
    }
  ]
});
