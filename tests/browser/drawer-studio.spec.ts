import { expect, test } from "@playwright/test";
import { readFile } from "node:fs/promises";

const parts = (page: import("@playwright/test").Page) =>
  page.evaluate(() => {
    const result = window.gptmeble.query({ op: "get_parts" });
    if (!result.ok) throw new Error("Nie można pobrać części korpusu");
    return result.data;
  });

test("adds a real drawer in Studio, selects its boards, moves it in 3D and persists layout v4", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto("/");
  await expect(page.locator('[data-action="interior"]')).toBeVisible();
  await page.locator('[data-cabinet-id="corpus-1"]').click();
  await expect(page.locator('[data-space-id="root"]')).toBeVisible();
  const addDrawer = page.locator('[data-action="drawer"]');
  await expect(addDrawer).toBeEnabled();
  await addDrawer.click();

  await expect(page.locator('[data-drawer-id="d-1"]').first()).toBeVisible();
  await page.locator('.product-tile[data-action="dimensions"]').click();
  await expect(page.getByRole("region", { name: "Szuflada", exact: true })).toBeVisible();
  await expect(page.getByText(/2 strony L\/P · GTV PB-/)).toBeVisible();
  await expect(page.getByText(/Liczba jednostek handlowych SKU nie jest potwierdzona/)).toBeVisible();
  await expect(page.getByText(/Pozycje mocowań i wkręty nie są tu zweryfikowane/)).toBeVisible();
  await page.locator(".studio-module-properties select").selectOption("Blum/560F5000B@1");
  await expect(page.getByText(/1 × Blum 560F5000B \(para L\/P\)/)).toBeVisible();
  await expect(page.getByRole("spinbutton", { name: "Grubość boków skrzynki" })).toHaveValue("18");

  const project = await page.evaluate(() => window.gptmeble.getSnapshot().project);
  expect(project.schemaVersion).toBe(3);
  if (project.schemaVersion !== 3) throw new Error("Project layout upgrade failed");
  const layout = project.layouts.find((item) => item.cabinetId === "corpus-1");
  expect(layout?.layoutVersion).toBe(4);
  expect(layout?.layoutVersion === 4 && layout.drawers[0]).toMatchObject({ wall: 18, slide: { mode: "manual", manufacturer: "Blum", sku: "560F5000B" } });
  if (!layout || layout.layoutVersion !== 4) throw new Error("Drawer layout v4 is missing");
  const generated = await parts(page);
  expect(generated.filter((part) => part.role.startsWith("drawer-"))).toHaveLength(6);
  const cutlist = await page.evaluate(() => window.gptmeble.query({ op: "generate_cutlist" }));
  expect(cutlist.ok && cutlist.data.filter((part) => part.role.startsWith("drawer-")).length).toBe(6);

  const range = page.getByRole("slider", { name: "Poglądowy wysuw" });
  await range.focus();
  await range.press("End");
  await expect.poll(() => page.evaluate(() => window.gptmeble.getSnapshot().doorAngles["corpus-1/drawers/d-1"])).toBe(90);
  await expect(page.locator(".studio-live-host canvas")).toBeVisible();
  await page.screenshot({ path: test.info().outputPath("drawer-studio-open.png"), fullPage: true });

  await page.locator(".studio-drawer-drawings summary").click();
  const drawingDownload = page.waitForEvent("download");
  await page.locator(".studio-drawer-drawing").first().click();
  const drawingPath = await (await drawingDownload).path();
  if (!drawingPath) throw new Error("Brak pliku rysunku SVG");
  const drawingSvg = await readFile(drawingPath, "utf8");
  expect(drawingSvg).toContain("PODGLĄD");
  expect(drawingSvg).toContain("drawer/d-1/side-left");

  const download = page.waitForEvent("download");
  await page.getByRole("button", { name: "Pobierz projekt", exact: true }).click();
  const saved = await (await download).path();
  if (!saved) throw new Error("Brak pliku projektu");
  await page.reload();
  await expect(page.locator('[data-cabinet-id="corpus-1"]')).toBeVisible();
  const restored = await page.evaluate(() => window.gptmeble.getSnapshot().project);
  if (restored.schemaVersion !== 3) throw new Error("Project was not restored as v3");
  const restoredLayout = restored.layouts.find((item) => item.cabinetId === "corpus-1");
  if (!restoredLayout || restoredLayout.layoutVersion !== 4) throw new Error("Drawer layout was not restored");
  expect(restoredLayout.drawers).toHaveLength(1);
  expect(errors).toEqual([]);
});
