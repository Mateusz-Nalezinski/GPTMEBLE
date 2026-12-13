import { defineConfig } from "@playwright/test";
const requestedPort = Number(process.env.GPTMEBLE_TEST_PORT ?? 4173);
const port = Number.isInteger(requestedPort) && requestedPort >= 1024 && requestedPort <= 65535
  ? requestedPort : 4173;
const url = `http://127.0.0.1:${port}`;
export default defineConfig({
  testDir: "./tests/browser",
  outputDir: "./test-results/playwright",
  fullyParallel: false,
  workers: 1,
  timeout: 60000,
  retries: process.env.CI ? 1 : 0,
  use: {
    locale: "pl-PL",
    baseURL: url,
    viewport: { width: 1440, height: 1000 },
    trace: "retain-on-failure",
    launchOptions: {
      args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader"],
    },
  },
  webServer: {
    command: `npm run preview -- --port ${port} --strictPort`,
    url,
    reuseExistingServer: !process.env.CI,
  },
});
