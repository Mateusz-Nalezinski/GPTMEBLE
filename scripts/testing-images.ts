import { chromium } from "@playwright/test";
import { readFileSync, readdirSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
// Isolated test browser; never launches the user's Chrome or copies any browser profile.
const browser = await chromium.launch();
const sources: Record<string, { svg: string; png: string }> = {};
const hash = (file: string) =>
  createHash("sha256")
    .update(readFileSync("public/testing-assets/" + file))
    .digest("hex");
try {
  const page = await browser.newPage({
    viewport: { width: 900, height: 560 },
    deviceScaleFactor: 1,
  });
  for (const file of readdirSync("public/testing-assets").filter((n) =>
    n.endsWith(".svg"),
  )) {
    await page.setContent(
      readFileSync(`public/testing-assets/${file}`, "utf8"),
    );
    await page.locator("svg").screenshot({
      path: `public/testing-assets/${file.replace(".svg", ".png")}`,
    });
    sources[file] = {
      svg: hash(file),
      png: hash(file.replace(".svg", ".png")),
    };
  }
  writeFileSync(
    "public/testing-assets/raster-sources.json",
    JSON.stringify(sources, null, 2) + "\n",
  );
} finally {
  await browser.close();
}
