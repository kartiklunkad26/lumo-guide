// Smoke test config (M1). Owner: evals. Spec: evals/smoke/SPEC.md.
// Local only, not CI: `npm run smoke` from app/. Builds and serves a production build
// with VERCEL_ENV=production (so lessons hidden in production stay hidden), on its own port,
// plus `next dev` for the chat-send check.
// Free: /api/chat is mocked in the tests and a real request fails the run.
import path from "node:path";
import { defineConfig, devices } from "@playwright/test";

const PORT = 3310; // production build: checks 1-8, 10-12
const DEV_PORT = 3311; // next dev: check 9 (chat send), since BotID skips its challenge only in development
const APP = path.join(__dirname, "..", "..");

const DESKTOP = { ...devices["Desktop Chrome"], viewport: { width: 1440, height: 900 } };
// iPhone 13 size and touch, run in Chromium (the only browser installed for this).
const MOBILE = { ...devices["iPhone 13"], browserName: "chromium" as const };

export default defineConfig({
  testDir: __dirname,
  outputDir: path.join(__dirname, "results"),
  timeout: 120_000,
  expect: { timeout: 10_000 },
  fullyParallel: true,
  workers: 4,
  retries: 0,
  forbidOnly: true,
  reporter: [["list"]],
  use: {
    baseURL: `http://127.0.0.1:${PORT}`,
    // A service worker could fetch /api/chat around page.route; block them.
    serviceWorkers: "block",
    trace: "retain-on-failure",
  },
  // The M1 launch gate is desktop only (founder, 2026-12-15). Mobile projects run only with
  // SMOKE_MOBILE=1, are informational, and don't gate anything.
  projects: [
    { name: "desktop", testMatch: "lessons.spec.ts", use: { ...DESKTOP } },
    { name: "desktop-dev", testMatch: "chat.spec.ts", use: { ...DESKTOP, baseURL: `http://127.0.0.1:${DEV_PORT}` } },
    ...(process.env.SMOKE_MOBILE === "1"
      ? [
          { name: "mobile", testMatch: "lessons.spec.ts", use: { ...MOBILE } },
          { name: "mobile-dev", testMatch: "chat.spec.ts", use: { ...MOBILE, baseURL: `http://127.0.0.1:${DEV_PORT}` } },
        ]
      : []),
  ],
  webServer: [
    {
      command: `npm run build && npx next start -H 127.0.0.1 -p ${PORT}`,
      cwd: APP,
      url: `http://127.0.0.1:${PORT}`,
      reuseExistingServer: false,
      timeout: 600_000,
      env: { ...(process.env as Record<string, string>), VERCEL_ENV: "production" },
      stdout: "ignore",
      stderr: "pipe",
    },
    {
      // next dev writes to .next/dev, so it doesn't collide with the production build.
      command: `npx next dev -H 127.0.0.1 -p ${DEV_PORT}`,
      cwd: APP,
      url: `http://127.0.0.1:${DEV_PORT}`,
      reuseExistingServer: false,
      timeout: 300_000,
      stdout: "ignore",
      stderr: "pipe",
    },
  ],
});
