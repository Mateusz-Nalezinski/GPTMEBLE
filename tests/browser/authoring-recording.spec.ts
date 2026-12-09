import { test, expect } from "@playwright/test";
import { enter, details } from "./product-ui-helpers";
import { hingeDefinition } from "../../src/hardware/authoring/examples";
test.use({
  viewport: { width: 1440, height: 1000 },
  video: { mode: "on", size: { width: 1280, height: 720 } },
});
test("records a new runtime definition, its mounting and the existing Studio", async ({
  page,
}) => {
  await enter(page);
  await details(page, "doors");
  await page.locator('[data-action="door-single"]').click();
  await expect
    .poll(() =>
      page.evaluate(() => localStorage.getItem("gptmeble.project.v1") ?? ""),
    )
    .toContain('"fronts":[{');
  await page.goto("/?hardwareLab=1&authoring=1");
  await expect(page.locator(".authoring-canvas canvas")).toBeVisible();
  await page.getByRole("button", { name: "Zbliżenie okucia" }).click();
  await page.getByRole("slider", { name: "Postęp ruchu" }).fill("100");
  await page.waitForTimeout(600); // Deliberate reading pause in recorded evidence, not synchronization.
  await page
    .getByRole("checkbox", { name: "Widok rozstrzelony (poglądowy)" })
    .check();
  await page.waitForTimeout(600);
  await page
    .getByRole("checkbox", { name: "Widok rozstrzelony (poglądowy)" })
    .uncheck();
  const d = hingeDefinition();
  d.product.sku = "RECORDED-RUNTIME-TEST";
  d.product.manufacturer = "DEMO";
  d.notes.push("Synthetic identity for runtime demonstration");
  await page
    .getByRole("textbox", { name: "Definicja okucia JSON" })
    .fill(JSON.stringify(d, null, 2));
  await page.getByRole("button", { name: "Sprawdź JSON", exact: true }).click();
  await page
    .getByRole("button", { name: "Zatwierdź do lokalnej biblioteki" })
    .click();
  const download = page.waitForEvent("download");
  await page
    .getByRole("button", { name: "Pobierz instrukcję dla ChatGPT" })
    .click();
  expect((await download).suggestedFilename()).toBe("HARDWARE_AI_CONTRACT.md");
  await page
    .getByRole("button", { name: "Sprawdź montaż w projekcie" })
    .click();
  await page.getByRole("button", { name: "Zastosuj do projektu" }).click();
  await page.getByRole("link", { name: "Wróć do projektu" }).click();
  await expect(page.locator(".canvas-host")).toHaveAttribute(
    "data-authored-hardware-count",
    "1",
    { timeout: 15000 },
  );
  await page.locator('[data-action="interior"]').click();
  await page
    .locator(".product-layers")
    .getByRole("button", { name: "Fronty", exact: true })
    .click();
  const front = page.locator("[data-front-part]").first();
  await front.click();
  await page.locator('[data-action="toggle"]').click();
  await page.waitForTimeout(800);
});
