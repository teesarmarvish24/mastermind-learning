import { defineConfig } from "@playwright/test";

// The student portal, against a stand-in database on this computer. Nothing reaches the real one.
const site = "http://localhost:3200", database = "http://localhost:54329";
export default defineConfig({
  testDir: "e2e-portal",
  fullyParallel: true,
  workers: 2,
  timeout: 150_000,
  expect: { timeout: 20_000 },
  use: { baseURL: site, channel: "chrome", actionTimeout: 20_000, permissions: ["clipboard-read", "clipboard-write"] },
  webServer: [
    { command: "node e2e-portal/local-supabase.mjs", url: database, reuseExistingServer: false },
    { command: "npx next dev -p 3200", url: `${site}/robots.txt`, reuseExistingServer: false, timeout: 120_000, env: { NEXT_PUBLIC_SUPABASE_URL: database, NEXT_PUBLIC_SUPABASE_ANON_KEY: "local-only" } },
  ],
});
