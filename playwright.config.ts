import { defineConfig } from "@playwright/test";

// Runs against the production build: `npm run build` first.
export default defineConfig({
  testDir: "tests",
  fullyParallel: true,
  use: {
    baseURL: "http://localhost:3210",
    // Draw on the real GPU: the software renderer says nothing about speed.
    launchOptions: { args: process.platform === "darwin" ? ["--use-angle=metal", "--enable-gpu", "--ignore-gpu-blocklist"] : [] },
  },
  webServer: { command: "npx next start -p 3210", url: "http://localhost:3210", reuseExistingServer: true },
});
