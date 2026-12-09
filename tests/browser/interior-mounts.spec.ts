import { details, selectSpace } from "./product-ui-helpers";
import { test, expect, type Page } from "@playwright/test";
import { readFile } from "node:fs/promises";
const panel = (page: Page) =>
  page.getByRole("region", { name: "Mocowania modułów", exact: true });
async function open(page: Page) {
  await page.goto("/");
  await expect(
    page.getByRole("group", { name: "Projekt 2D od frontu", exact: true }),
  ).toHaveAttribute("data-view-ready", "true");
  await page.locator('[data-cabinet-id="corpus-1"]').click();
}
async function add(page: Page, kind: "półkę" | "przegrodę", target?: string) {
  if (target) await selectSpace(page, target);
  await page
    .getByRole("button", { name: "Dodaj " + kind, exact: true })
    .click();
  await details(page, "mounting");
  await expect(panel(page)).toHaveAttribute("data-mount-ready", "true");
}
async function result(page: Page) {
  return page.evaluate(async () => {
    const r = await window.gptmeble.resolveInteriorMounts("corpus-1");
    if (!r.ok) throw Error(JSON.stringify(r.errors));
    return r.data;
  });
}

test("a new shelf gets automatic physical mounts, real holes, xray and a drawing in the main editor", async ({
  page,
}, info) => {
  await open(page);
  await add(page, "półkę");
  await expect(panel(page).getByRole("status")).toHaveText(
    "4 łączniki · 12 operacji tego modułu",
  );
  await expect(page.locator(".studio-live-host .canvas-host")).toHaveAttribute(
    "data-mount-count",
    "4",
  );
  const r = await result(page);
  expect(r.operations).toHaveLength(12);
  expect(
    r.operations.find((o) => o.partId === "corpus-1/side-left/0")?.uv,
  ).toMatchObject({ state: "known", value: [50, 900] });
  await page
    .getByRole("checkbox", { name: "Pokaż mocowania przez płyty w 3D" })
    .check();
  await expect(page.locator(".studio-live-host .canvas-host")).toHaveAttribute(
    "data-mount-count",
    "4",
  );
  await expect(page.locator(".studio-live-host .canvas-host")).toHaveAttribute(
    "data-mount-xray",
    "true",
  );
  await expect(page.locator(".studio-preview")).toBeInViewport();
  await page.screenshot({
    path: info.outputPath("automatic-mounts.png"),
    fullPage: true,
  });
  await page
    .getByRole("button", { name: "Powiększ podgląd 3D", exact: true })
    .click();
  await expect(page.locator(".studio-preview")).toHaveClass(/is-expanded/);
  await page.screenshot({
    path: info.outputPath("fasteners-live-3d.png"),
    fullPage: true,
  });
  await page
    .getByRole("button", { name: "Zmniejsz podgląd 3D", exact: true })
    .click();
  await panel(page).getByText("Rysunki wierceń", { exact: true }).click();
  await expect(page.locator(".studio-joint-svg svg")).toBeVisible();
  await expect(page.locator(".studio-joint-svg")).toContainText(
    "NIE ZATWIERDZONO",
  );
  await page
    .getByRole("button", { name: "Powiększ rysunek", exact: true })
    .click();
  await expect(
    page.getByRole("dialog", { name: "Rysunek wierceń formatki", exact: true }),
  ).toBeVisible();
  await page.screenshot({
    path: info.outputPath("drawing-expanded.png"),
    fullPage: true,
  });
  await page
    .getByRole("button", { name: "Zamknij rysunek", exact: true })
    .click();
  const download = page.waitForEvent("download");
  await page
    .getByRole("button", { name: "Pobierz rysunek SVG", exact: true })
    .click();
  const file = await download;
  const svg = await readFile((await file.path())!, "utf8");
  expect(svg).toContain("U0");
  expect(svg).toContain("?");
  await page.screenshot({
    path: info.outputPath("mounting-drawing.png"),
    fullPage: true,
  });
});
test("system and per-module overrides update BOM and live3D with undo and saved reload", async ({
  page,
}) => {
  await open(page);
  await add(page, "przegrodę");
  await page
    .getByRole("combobox", { name: "Domyślne połączenie", exact: true })
    .selectOption("dowel");
  await expect(panel(page).getByRole("status")).toHaveText(
    "4 łączniki · 8 operacji tego modułu",
  );
  expect(
    (await result(page)).mounts.every((m) => m.family === "joint.dowel"),
  ).toBe(true);
  await page
    .getByRole("combobox", { name: "Połączenie modułu", exact: true })
    .selectOption("confirmat-dowel");
  await expect(panel(page).getByRole("status")).toHaveText(
    "8 łączników · 20 operacji tego modułu",
  );
  await expect(page.locator(".studio-live-host .canvas-host")).toHaveAttribute(
    "data-mount-count",
    "8",
  );
  await page.getByRole("button", { name: "Cofnij", exact: true }).click();
  await expect(panel(page).getByRole("status")).toHaveText(
    "4 łączniki · 8 operacji tego modułu",
  );
  await page.getByRole("button", { name: "Ponów", exact: true }).click();
  await expect(panel(page).getByRole("status")).toHaveText(
    "8 łączników · 20 operacji tego modułu",
  );
  const download = page.waitForEvent("download");
  await page
    .getByRole("button", { name: "Pobierz zestawienie mocowań", exact: true })
    .click();
  const file = await download;
  const exported = JSON.parse(await readFile((await file.path())!, "utf8"));
  expect(
    exported.billOfMaterials.map((b: { quantity: number }) => b.quantity),
  ).toEqual([4, 4]);
  await expect(
    page.getByText("Zapisano na tym urządzeniu", { exact: true }),
  ).toBeVisible();
  await page.reload();
  await page.locator('[data-cabinet-id="corpus-1"]').click();
  const restored = await result(page);
  expect(restored.mounts.map((m) => m.id)).toEqual(
    exported.mounts.map((m: { id: string }) => m.id),
  );
});
test("opposed shelves use dowels at staggered positions, while explicit obstructed confirmats are diagnosed", async ({
  page,
}) => {
  await open(page);
  await add(page, "przegrodę");
  await add(page, "półkę", "m-1.left");
  await add(page, "półkę", "m-1.right");
  const r = await result(page),
    inside = r.mounts.filter((m) => m.hostId === "corpus-1/interior/m-1");
  expect(inside).toHaveLength(4);
  expect(inside.every((m) => m.family === "joint.dowel")).toBe(true);
  expect(inside.some((m) => m.shifted)).toBe(true);
  expect(r.diagnostics.filter((d) => d.severity === "error")).toEqual([]);
  await panel(page).getByText("Dobór i konflikty", { exact: true }).click();
  await expect(panel(page).getByText(/Przesunięto stacje/)).toBeVisible();
  await page
    .getByRole("combobox", { name: "Domyślne połączenie", exact: true })
    .selectOption("confirmat");
  await expect(panel(page).locator("[data-placement-ready]")).toHaveAttribute(
    "data-placement-ready",
    "false",
  );
  await expect(
    panel(page)
      .getByText(/Nie znaleziono wolnej stacji/)
      .first(),
  ).toBeVisible();
  expect(
    (await result(page)).mounts.every((m) => m.family === "fastener.confirmat"),
  ).toBe(true);
});
test("workshop dimensions stay explicit, invalid input and Escape preserve the previous project", async ({
  page,
}) => {
  await open(page);
  await add(page, "półkę");
  await panel(page)
    .getByText("Zaawansowane ustawienia mocowań", { exact: true })
    .click();
  await panel(page)
    .getByText("Własne parametry wiercenia", { exact: true })
    .click();
  const before = await page.evaluate(() => window.gptmeble.serializeProject());
  const input = page.getByRole("textbox", {
    name: "Pilot konfirmatu Ø",
    exact: true,
  });
  await input.fill("5");
  await input.press("Escape");
  expect(await page.evaluate(() => window.gptmeble.serializeProject())).toBe(
    before,
  );
  await input.fill("-2");
  await input.press("Enter");
  await expect(input).toHaveValue("");
  expect(await page.evaluate(() => window.gptmeble.serializeProject())).toBe(
    before,
  );
  await input.fill("5");
  await input.press("Enter");
  await expect(input).toHaveValue("5");
  const r = await result(page);
  expect(
    r.operations.find((o) => o.templateKey === "edge-pilot")?.diameter,
  ).toMatchObject({
    state: "known",
    value: 5,
    sources: ["user-workshop-drilling-v1"],
  });
  await page
    .getByRole("combobox", { name: "Połączenie modułu", exact: true })
    .selectOption("none");
  await expect(panel(page).getByRole("status")).toHaveText(
    "0 łączników · 0 operacji tego modułu",
  );
  await expect(page.locator(".studio-live-host .canvas-host")).toHaveAttribute(
    "data-mount-count",
    "0",
  );
});
test("a legacy layout upgrades explicitly without changing any board IDs or dimensions", async ({
  page,
}) => {
  await open(page);
  await add(page, "półkę");
  const before = await page.evaluate(() => {
    const p = structuredClone(window.gptmeble.getSnapshot().project);
    if (p.schemaVersion !== 3) throw Error();
    const { mounting: _, ...layout } = p.layouts[0] as Extract<
      (typeof p.layouts)[number],
      { layoutVersion: 2 }
    >;
    void _;
    p.layouts = [
      {
        ...layout,
        layoutVersion: 1,
        modules: layout.modules.map(({ mounting: __, ...m }) => {
          void __;
          return m;
        }),
      },
    ];
    window.gptmeble.execute({ op: "import_project", payload: p });
    const parts = window.gptmeble.query({ op: "get_parts" });
    return parts.ok ? parts.data : [];
  });
  await page
    .getByRole("button", { name: "Włącz automatyczne mocowania", exact: true })
    .click();
  await expect(panel(page)).toHaveAttribute("data-mount-ready", "true");
  expect(
    await page.evaluate(() => {
      const r = window.gptmeble.query({ op: "get_parts" });
      return r.ok ? r.data : [];
    }),
  ).toEqual(before);
});
test("phone exposes mounting controls without horizontal overflow", async ({
  page,
}, info) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await open(page);
  await add(page, "półkę");
  await page
    .getByRole("combobox", { name: "Połączenie modułu", exact: true })
    .selectOption("dowel");
  await expect(panel(page).getByRole("status")).toHaveText(
    "4 łączniki · 8 operacji tego modułu",
  );
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth + 1,
    ),
  ).toBe(true);
  await page.screenshot({
    path: info.outputPath("mounting-mobile.png"),
    fullPage: true,
  });
});
