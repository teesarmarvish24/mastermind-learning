import { defineConfig, devices } from "@playwright/test";

// Runs against the finished build, using the Chrome already on this computer. Run `npm run build` first.
const url = "http://localhost:3100";
export default defineConfig({
  testDir: "e2e",
  fullyParallel: true,
  workers: 2,
  timeout: 60_000,
  expect: { timeout: 15_000 },
  use: { baseURL: url, channel: "chrome" },
  projects: [
    { name: "phone", use: { viewport: { width: 360, height: 740 }, hasTouch: true } },
    { name: "computer", use: { ...devices["Desktop Chrome"], channel: "chrome", viewport: { width: 1280, height: 800 } } },
  ],
  webServer: { command: "npm run start -- -p 3100", url, reuseExistingServer: false },
});
