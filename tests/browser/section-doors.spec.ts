import { confirmRemoval, details, selectSpace } from "./product-ui-helpers";
import { test, expect, type Page } from "@playwright/test";
import { readFile } from "node:fs/promises";
const panel = (p: Page) =>
  p.getByRole("region", { name: "Drzwi i ich mocowania", exact: true });
async function open(page: Page) {
  await page.goto("/");
  await expect(
    page.getByRole("group", { name: "Projekt 2D od frontu", exact: true }),
  ).toHaveAttribute("data-view-ready", "true");
  await page.locator('[data-cabinet-id="corpus-1"]').click();
}
async function frontLayer(page: Page) {
  await page.getByRole("button", { name: "Fronty", exact: true }).click();
  await details(page, "doors");
}
async function add(page: Page, whole = false) {
  await frontLayer(page);
  await page
    .getByRole("button", {
      name: whole ? "Drzwi na cały korpus" : "Dodaj drzwi pojedyncze",
      exact: true,
    })
    .click();
  // Lazy catalogue chunks can take more than5 s on Windows/SwiftShader cold starts.
  await details(page, "more");
  await expect(panel(page)).toHaveAttribute("data-door-ready", "true", {
    timeout: 15000,
  });
}
async function result(page: Page) {
  return page.evaluate(async () => {
    const r = await window.gptmeble.resolveSectionDoors("corpus-1");
    if (!r.ok) throw Error(JSON.stringify(r.errors));
    return r.data;
  });
}
test("doors overlay the shelving, resolve actual hardware and animate in the shared live3D", async ({
  page,
}, info) => {
  await open(page);
  await page.getByRole("button", { name: "Dodaj półkę", exact: true }).click();
  await add(page, true);
  await expect(page.locator("[data-front-part]")).toHaveCount(2);
  let r = await result(page);
  expect(r.parts.filter((p) => p.role === "door").map((p) => p.width)).toEqual([
    395.5, 395.5,
  ]);
  expect(r.mounting.mounts).toHaveLength(4);
  expect(
    r.requirements
      .filter((r) => r.role === "hinges")
      .every((r) => r.status === "resolved"),
  ).toBe(true);
  const host = page.locator(".studio-live-host .canvas-host");
  await expect(host).toHaveAttribute("data-door-bounds", /fronts/);
  const closed = await host.getAttribute("data-door-bounds");
  await page.screenshot({
    path: info.outputPath("doors-closed.png"),
    fullPage: true,
  });
  const revision = await page.evaluate(
    () => window.gptmeble.getSnapshot().revision,
  );
  await page
    .getByRole("slider", { name: "Otwarcie drzwi", exact: true })
    .focus();
  await page.keyboard.press("End");
  await expect
    .poll(async () => {
      const bounds = JSON.parse(
        (await host.getAttribute("data-door-bounds")) ?? "{}",
      );
      return Math.max(
        ...Object.values(bounds).map((b) => (b as { max: number[] }).max[2]),
      );
    })
    .toBeGreaterThan(0.8);
  expect(await host.getAttribute("data-door-bounds")).not.toBe(closed);
  expect(
    await page.evaluate(() => window.gptmeble.getSnapshot().revision),
  ).toBe(revision);
  r = await result(page);
  expect(r.parts.filter((p) => p.role === "door").map((p) => p.width)).toEqual([
    395.5, 395.5,
  ]);
  await page.screenshot({
    path: info.outputPath("doors-desktop.png"),
    fullPage: true,
  });
  await page
    .getByRole("button", { name: "Powiększ podgląd 3D", exact: true })
    .click();
  await page.screenshot({
    path: info.outputPath("doors-open-3d.png"),
    fullPage: true,
  });
  await page
    .getByRole("button", { name: "Zmniejsz podgląd 3D", exact: true })
    .click();
  await page.getByRole("button", { name: "Wnętrze", exact: true }).click();
  await expect(page.locator("[data-interior-module]")).toHaveCount(1);
  await expect(page.locator("[data-front-part]")).toHaveCount(0);
});
test("selects compartment doors on the canvas, edits handedness and preserves incompatible choices", async ({
  page,
}) => {
  await open(page);
  await page
    .getByRole("button", { name: "Dodaj przegrodę", exact: true })
    .click();
  await selectSpace(page, "m-1.left");
  await add(page);
  await expect(page.locator("[data-front-part]")).toHaveCount(1);
  await page
    .getByRole("combobox", { name: "Kierunek otwierania", exact: true })
    .selectOption("right");
  await panel(page)
    .getByText("Zawiasy, uchwyty i braki", { exact: true })
    .click();
  await expect(panel(page)).toContainText("Brak zgodnego doboru");
  expect((await result(page)).parts.find((p) => p.role === "door")!.width).toBe(
    395.5,
  );
  await panel(page)
    .getByText("Zaawansowane wyposażenie drzwi", { exact: true })
    .click();
  const select = page.getByRole("combobox", {
    name: "Dobór zawiasów",
    exact: true,
  });
  const manual = await select
    .locator("option")
    .filter({ hasText: "ZM-DCHCB09-3DBEO@1" })
    .getAttribute("value");
  await select.selectOption(manual!);
  await expect(panel(page)).toContainText("Ręczny wybór zachowany");
  await expect(select).toHaveValue(manual!);
  await selectSpace(page, "m-1.right");
  await page.locator("[data-front-part]").click();
  await details(page, "more");
  await expect(
    page.getByRole("combobox", { name: "Kierunek otwierania", exact: true }),
  ).toHaveValue("right");
});
test("downloads combined drawings of the real front and maintains unknown screw data", async ({
  page,
}, info) => {
  await open(page);
  await add(page);
  await panel(page)
    .getByText("Rysunki drzwi i mocowań", { exact: true })
    .click();
  await expect(panel(page).locator(".studio-joint-svg svg")).toBeVisible();
  await page
    .getByRole("button", { name: "Powiększ rysunek drzwi", exact: true })
    .click();
  await expect(
    page.getByRole("dialog", { name: "Rysunek drzwi i mocowań", exact: true }),
  ).toBeVisible();
  expect(
    (await page
      .getByRole("dialog", { name: "Rysunek drzwi i mocowań", exact: true })
      .boundingBox())!.width,
  ).toBeGreaterThan(900);
  await page.screenshot({
    path: info.outputPath("doors-drawing.png"),
    fullPage: true,
  });
  await page
    .getByRole("button", { name: "Zamknij rysunek drzwi", exact: true })
    .click();
  const pending = page.waitForEvent("download");
  await page
    .getByRole("button", { name: "Pobierz SVG drzwi", exact: true })
    .click();
  const file = await pending;
  const svg = await readFile((await file.path())!, "utf8");
  expect(svg).toContain("794");
  expect(svg).toContain("35");
  expect(svg).toContain("?");
  const r = await result(page);
  expect(r.productionReady).toBe(false);
  expect(r.technology.operations.some((o) => o.depth.state === "unknown")).toBe(
    true,
  );
});
test("resizes the shared cabinet, undoes front edits and reloads the full saved project", async ({
  page,
}) => {
  await open(page);
  await add(page);
  await page
    .getByRole("combobox", { name: "Rodzaj drzwi", exact: true })
    .selectOption("double");
  await expect(page.locator("[data-front-part]")).toHaveCount(2);
  await page.getByRole("button", { name: "Cofnij", exact: true }).click();
  await expect(page.locator("[data-front-part]")).toHaveCount(1);
  await page.getByRole("button", { name: "Ponów", exact: true }).click();
  await expect(page.locator("[data-front-part]")).toHaveCount(2);
  await page.getByRole("button", { name: "Korpus", exact: true }).click();
  await details(page, "dimensions");
  const field = page.getByRole("spinbutton", {
    name: "Szerokość",
    exact: true,
  });
  await field.fill("1000");
  await field.press("Enter");
  expect(
    (await result(page)).parts
      .filter((p) => p.role === "door")
      .map((p) => p.width),
  ).toEqual([495.5, 495.5]);
  const canvas = page.getByRole("group", {
    name: "Projekt 2D od frontu",
    exact: true,
  });
  const scale = Number(await canvas.getAttribute("data-view-scale"));
  const edge = (await page
    .getByRole("button", { name: "Rozciągnij prawą krawędź", exact: true })
    .boundingBox())!;
  const revision = await page.evaluate(
    () => window.gptmeble.getSnapshot().revision,
  );
  await page.mouse.move(edge.x + edge.width / 2, edge.y + edge.height / 2);
  await page.mouse.down();
  await page.mouse.move(
    edge.x + edge.width / 2 + 100 * scale,
    edge.y + edge.height / 2,
    { steps: 6 },
  );
  await expect(field).toHaveValue("1100");
  expect(
    await page.evaluate(() => window.gptmeble.getSnapshot().revision),
  ).toBe(revision);
  await page.mouse.up();
  expect(
    (await result(page)).parts
      .filter((p) => p.role === "door")
      .map((p) => p.width),
  ).toEqual([545.5, 545.5]);
  expect(
    await page.evaluate(() => window.gptmeble.getSnapshot().revision),
  ).toBe(revision + 1);
  await page.getByRole("button", { name: "Cofnij", exact: true }).click();
  await expect(field).toHaveValue("1000");
  const d = page.waitForEvent("download");
  await page
    .getByRole("button", { name: "Pobierz projekt", exact: true })
    .click();
  const file = await d;
  const saved = JSON.parse(await readFile((await file.path())!, "utf8"));
  expect(saved.layouts[0].layoutVersion).toBe(3);
  expect(saved.objects[0].params.width).toBe(1000);
  await page.reload();
  await expect(
    page.getByRole("group", { name: "Projekt 2D od frontu", exact: true }),
  ).toHaveAttribute("data-view-ready", "true");
  expect(
    (await result(page)).parts.filter((p) => p.role === "door"),
  ).toHaveLength(2);
});
test("invalid front settings and overlapping fronts preserve the document; removing the last restores depth", async ({
  page,
}) => {
  await open(page);
  await add(page);
  const before = await page.evaluate(() => window.gptmeble.serializeProject());
  const gap = page.getByRole("spinbutton", {
    name: "Szczelina frontów",
    exact: true,
  });
  await gap.fill("21");
  await gap.press("Enter");
  await expect(
    page.locator(".product-library > .studio-message[role=alert]"),
  ).toContainText("Nieprawidłowe ustawienia drzwi");
  expect(await page.evaluate(() => window.gptmeble.serializeProject())).toBe(
    before,
  );
  await gap.press("Escape");
  await selectSpace(page, "root");
  await expect(page.locator('[data-action="doors"]')).toBeDisabled();
  await expect(
    page
      .locator(".studio-compatibility")
      .filter({ hasText: "Fronty nakładają się" }),
  ).toBeVisible();
  expect(await page.evaluate(() => window.gptmeble.serializeProject())).toBe(
    before,
  );
  await page.locator("[data-front-part]").click();
  await details(page, "more");
  await page.getByRole("button", { name: "Usuń drzwi", exact: true }).click();
  await confirmRemoval(page);
  await expect(page.locator("[data-front-part]")).toHaveCount(0);
  const parts = await page.evaluate(() =>
    window.gptmeble.query({ op: "get_parts" }),
  );
  expect(
    parts.ok && parts.data.find((p) => p.role === "side-left")?.width,
  ).toBe(547);
});
test("phone offers doors and material editing without horizontal overflow", async ({
  page,
}, info) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await open(page);
  await add(page);
  await page
    .getByRole("combobox", { name: "Materiał frontów", exact: true })
    .selectOption("white");
  // Lazy catalogue chunks can take more than5 s on Windows/SwiftShader cold starts.
  await details(page, "more");
  await expect(panel(page)).toHaveAttribute("data-door-ready", "true", {
    timeout: 15000,
  });
  expect(
    (await result(page)).parts.find((p) => p.role === "door")?.materialId,
  ).toBe("white");
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
  await page.screenshot({
    path: info.outputPath("doors-mobile.png"),
    fullPage: true,
  });
  await panel(page)
    .getByText("Rysunki drzwi i mocowań", { exact: true })
    .click();
  await expect(panel(page).locator(".studio-joint-svg svg")).toBeVisible();
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
});
