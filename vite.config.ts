import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";
import { resolve } from "node:path";
import { execFileSync } from "node:child_process";
import pkg from "./package.json" with { type: "json" };
const commit =
  process.env.GITHUB_SHA ??
  execFileSync("git", ["rev-parse", "HEAD"], { encoding: "utf8" }).trim();
const dirty =
  execFileSync("git", ["status", "--porcelain"], { encoding: "utf8" }).trim()
    .length > 0;
export default defineConfig(({ mode }) => ({
  base: "./",
  plugins: [react()],
  define: {
    __GPTMEBLE_BUILD__: JSON.stringify({
      commit,
      dirty,
      applicationVersion: pkg.version,
    }),
  },
  test: { include: ["tests/**/*.test.ts"] },
  build: {
    chunkSizeWarningLimit: 700,
    manifest: true,
    rolldownOptions: {
      input: mode === "hardware-offline"
        ? resolve("okucia/index.html")
        : { studio: resolve("index.html"), hardwarePreview: resolve("okucia/index.html") },
    },
  },
}));
