import { expect, test } from "@playwright/test";
import { readFile } from "node:fs/promises";

const parts = (page: import("@playwright/test").Page) =>
  page.evaluate(() => {
    const result = window.gptmeble.query({ op: "get_parts" });
    if (!result.ok) throw new Error("Nie można pobrać części korpusu");
    return result.data;
  });

test("adds a real drawer in Studio, selects its boards, moves it in 3D and persists layout v5", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto("/");
  await expect(page.locator('[data-action="interior"]')).toBeVisible();
  await page.evaluate(() => {
    const result = window.gptmeble.execute({ op: "update_params", payload: { id: "corpus-1", params: { width: 500 } } });
    if (!result.ok) throw new Error(JSON.stringify(result.errors));
  });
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
  await expect(page.locator('[data-mounting-mark-count="8"]')).toBeVisible();
  await expect(page.getByText(/8 × MATRIX GP3516SBO/)).toBeVisible();
  await expect(page.getByText(/2 × GTV sprzęgła prowadnicy L\/P/)).toBeVisible();
  await expect(page.getByText(/w zestawie prowadnic/)).toBeVisible();
  const gtvRange = page.getByRole("slider", { name: "Poglądowy wysuw" });
  await gtvRange.focus();
  await gtvRange.press("End");
  await expect.poll(() => page.evaluate(() => window.gptmeble.getSnapshot().doorAngles["corpus-1/drawers/d-1"])).toBe(90);
  await expect(page.locator(".studio-live-host canvas")).toBeVisible();
  await page.screenshot({ path: test.info().outputPath("gtv-modern-slide-pro-open.png"), fullPage: true });
  await gtvRange.press("Home");
  await page.getByLabel("Prowadnica").selectOption("Blum/560F5000T@1");
  await expect(page.getByText(/1 × Blum 560F5000T \(para L\/P\)/)).toBeVisible();
  await expect(page.locator('[data-mounting-mark-count="12"]')).toBeVisible();
  await expect(page.getByText(/2 × Blum T51\.1700\.04 \(L\/P\)/)).toBeVisible();
  const tipOnAction = page.getByRole("button", { name: "Poglądowo naciśnij front, aby otworzyć" });
  await expect(tipOnAction).toBeVisible();
  await expect(page.getByText("1 × T57.1140S · 425 mm")).toBeVisible();
  await tipOnAction.click();
  await expect.poll(() => page.evaluate(() => window.gptmeble.getSnapshot().doorAngles["corpus-1/drawers/d-1"])).toBe(90);
  await page.getByRole("button", { name: "Poglądowo zamknij szufladę" }).click();
  await expect.poll(() => page.evaluate(() => window.gptmeble.getSnapshot().doorAngles["corpus-1/drawers/d-1"])).toBe(0);
  await gtvRange.press("Home");
  await page.getByLabel("Prowadnica").selectOption("Blum/560F5000B@1");
  await expect(page.getByText(/1 × Blum 560F5000B \(para L\/P\)/)).toBeVisible();
  await expect(page.locator('[data-mounting-mark-count="12"]')).toBeVisible();
  await expect(page.getByText(/12 × wkręt do płyty Ø4 × 15 mm/)).toBeVisible();
  await expect(page.getByText(/2 × Blum T51\.1700\.04 \(L\/P\)/)).toBeVisible();
  await expect(page.getByRole("spinbutton", { name: "Grubość boków skrzynki" })).toHaveValue("18");

  const project = await page.evaluate(() => window.gptmeble.getSnapshot().project);
  expect(project.schemaVersion).toBe(3);
  if (project.schemaVersion !== 3) throw new Error("Project layout upgrade failed");
  const layout = project.layouts.find((item) => item.cabinetId === "corpus-1");
  expect(layout?.layoutVersion).toBe(5);
  expect(layout?.layoutVersion === 5 && layout.drawers[0]).toMatchObject({ wall: 18, construction: "wooden-box@1", slide: { mode: "manual", manufacturer: "Blum", sku: "560F5000B" } });
  if (!layout || layout.layoutVersion !== 5) throw new Error("Drawer layout v5 is missing");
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
  await expect(page.getByRole("link", { name: "Rysunek montażowy Blum (455)" })).toHaveAttribute("href", "https://publications.blum.com/2026/catalogue/pl/455/");
  const drawingDownload = page.waitForEvent("download");
  await page.getByRole("button", { name: /Pobierz rysunek mocowania: Bok lewy/ }).click();
  const drawingPath = await (await drawingDownload).path();
  if (!drawingPath) throw new Error("Brak pliku rysunku SVG");
  const drawingSvg = await readFile(drawingPath, "utf8");
  expect(drawingSvg).toContain("PODGLĄD");
  expect(drawingSvg).toContain("side-left");
  expect(drawingSvg).toContain("Oznaczenia montażowe");
  expect(drawingSvg.match(/class="mount"/g)).toHaveLength(18);
  expect(drawingSvg).toContain("bez otworów pilotujących");

  const backDownload = page.waitForEvent("download");
  await page.locator('button[data-drawing-part$="/back"]').click();
  const backSvg = await readFile((await (await backDownload).path())!, "utf8");
  expect(backSvg.match(/Ø6 \/ 10/g)).toHaveLength(2);
  expect(backSvg).toContain("7, 11");
  expect(backSvg).toContain("T65.1000.02");
  expect(backSvg.match(/class="hole"/g)).toHaveLength(2);

  const download = page.waitForEvent("download");
  await page.getByRole("button", { name: "Pobierz projekt", exact: true }).click();
  const saved = await (await download).path();
  if (!saved) throw new Error("Brak pliku projektu");
  await page.reload();
  await expect(page.locator('[data-cabinet-id="corpus-1"]')).toBeVisible();
  const restored = await page.evaluate(() => window.gptmeble.getSnapshot().project);
  if (restored.schemaVersion !== 3) throw new Error("Project was not restored as v3");
  const restoredLayout = restored.layouts.find((item) => item.cabinetId === "corpus-1");
  if (!restoredLayout || restoredLayout.layoutVersion !== 5) throw new Error("Drawer layout was not restored");
  expect(restoredLayout.drawers).toHaveLength(1);
  expect(errors).toEqual([]);
});

test("configures GTV MODERN BOX A in the main editor with panels, mounting marks, 3D motion and persisted layout v5", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto("/");
  await page.locator('[data-action="interior"]').waitFor();
  await page.locator('[data-cabinet-id="corpus-1"]').click();
  await expect(page.locator('[data-space-id="root"]')).toBeVisible();
  await page.locator('[data-action="drawer"]').click();
  await expect(page.locator('[data-drawer-id="d-1"]').first()).toBeVisible();
  await page.locator('.product-tile[data-action="dimensions"]').click();
  const region = page.getByRole("region", { name: "Szuflada", exact: true });
  await region.getByLabel("Rodzaj skrzynki").selectOption("gtv-modern-box@1");
  await expect(region.getByRole("alert")).toContainText("764 mm przekracza NL450");
  await expect(region.locator(".studio-drawer-drawings")).toHaveCount(0);
  await page.evaluate(() => {
    const result = window.gptmeble.execute({ op: "update_params", payload: { id: "corpus-1", params: { width: 450 } } });
    if (!result.ok) throw new Error(JSON.stringify(result.errors));
  });
  await region.getByLabel("Wariant GTV MODERN BOX").selectOption("A");
  await region.getByLabel("Długość nominalna zestawu").selectOption("450");
  await expect(page.getByText("1 × GTV PB-D-KPL450A · kompletny zestaw L/P")).toBeVisible();
  await expect(page.locator('[data-mounting-mark-count="4"]')).toBeVisible();
  await expect(region.getByText(/4 × MATRIX GP3516SBO · wkręt do płyty Ø3[.,]5 × 16 mm/)).toHaveCount(1);
  await expect(page.locator(".studio-live-host canvas")).toBeVisible();
  await page.screenshot({ path: test.info().outputPath("gtv-modern-box-a.png"), fullPage: true });

  const travel = region.getByRole("slider", { name: "Poglądowy wysuw" });
  await travel.focus();
  await travel.press("End");
  await expect.poll(() => page.evaluate(() => window.gptmeble.getSnapshot().doorAngles["corpus-1/drawers/d-1"])).toBe(90);
  const modelData = await page.evaluate(() => {
    const snapshot = window.gptmeble.getSnapshot();
    const parts = window.gptmeble.query({ op: "get_parts" });
    return { project: snapshot.project, parts: parts.ok ? parts.data : [] };
  });
  expect(modelData.project.schemaVersion).toBe(3);
  if (modelData.project.schemaVersion !== 3) throw new Error("Project layout upgrade failed");
  const layout = modelData.project.layouts.find((item) => item.cabinetId === "corpus-1");
  expect(layout?.layoutVersion).toBe(5);
  expect(modelData.parts.filter((part) => part.role.startsWith("drawer-")).map((part) => part.role)).toEqual([
    "drawer-bottom", "drawer-back", "drawer-front",
  ]);

  await page.locator(".studio-drawer-drawings summary").click();
  const drawingDownload = page.waitForEvent("download");
  await page.getByRole("button", { name: /Pobierz rysunek mocowania: Bok lewy/ }).click();
  const drawingPath = await (await drawingDownload).path();
  if (!drawingPath) throw new Error("Brak pliku rysunku mocowania");
  const drawingSvg = await readFile(drawingPath, "utf8");
  expect(drawingSvg).toContain("Oznaczenia montażowe");
  expect(drawingSvg.match(/class="mount"/g)).toHaveLength(6);
  const frontDrawingDownload = page.waitForEvent("download");
  await page.getByRole("button", { name: /Pobierz rysunek mocowania: Front szuflady d-1/ }).click();
  const frontDrawingPath = await (await frontDrawingDownload).path();
  if (!frontDrawingPath) throw new Error("Brak rysunku mocowania frontu AXIS PRO");
  const frontSvg = await readFile(frontDrawingPath, "utf8");
  expect(frontSvg).toContain("Otwór zaczepu frontu Ø2 × 12 mm");
  expect(frontSvg.match(/class="mount"/g)).toHaveLength(12);
  expect(drawingSvg).toContain("bez otworów pilotujących");

  await travel.press("Home");
  await region.getByLabel("Wariant GTV MODERN BOX").selectOption("B");
  await expect(page.getByText(/1 × GTV PB-D-KPL450B/)).toBeVisible();
  await expect(page.getByText(/Brak wymaganej wysokości/)).toHaveCount(0);
  await region.getByLabel("Wariant GTV MODERN BOX").selectOption("C");
  await expect(page.getByText(/1 × GTV PB-D-KPL450C/)).toBeVisible();

  const download = page.waitForEvent("download");
  await page.getByRole("button", { name: "Pobierz projekt", exact: true }).click();
  expect(await (await download).path()).toBeTruthy();
  await page.reload();
  await page.locator('[data-cabinet-id="corpus-1"]').waitFor();
  const restored = await page.evaluate(() => window.gptmeble.getSnapshot().project);
  if (restored.schemaVersion !== 3) throw new Error("Project was not restored as v3");
  const restoredLayout = restored.layouts.find((item) => item.cabinetId === "corpus-1");
  expect(restoredLayout?.layoutVersion).toBe(5);
  expect(restoredLayout?.layoutVersion === 5 && restoredLayout.drawers[0]).toMatchObject({
    construction: "gtv-modern-box@1",
    modernBox: { type: "C", nominalLength: 450 },
  });
  expect(errors).toEqual([]);
});

test("configures GTV AXIS PRO A-D through the shared Drawer in the main editor", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto("/");
  const resize = await page.evaluate(() => window.gptmeble.execute({
    op: "update_params",
    payload: { id: "corpus-1", params: { width: 600, depth: 650 } },
  }));
  expect(resize.ok).toBe(true);
  await page.locator('[data-action="interior"]').waitFor();
  await page.locator('[data-cabinet-id="corpus-1"]').click();
  await expect(page.locator('[data-space-id="root"]')).toBeVisible();
  await page.locator('[data-action="drawer"]').click();
  await expect(page.locator('[data-drawer-id="d-1"]').first()).toBeVisible();
  await page.locator('.product-tile[data-action="dimensions"]').click();
  const region = page.getByRole("region", { name: "Szuflada", exact: true });
  await region.getByLabel("Rodzaj skrzynki").selectOption("gtv-axis-pro@1");
  await region.getByLabel("Wariant GTV AXIS PRO").selectOption("A");
  await region.getByLabel("Długość nominalna zestawu").selectOption("600");
  await expect(page.getByText("1 × GTV PB-AXISPRO-KPL600A · kompletny zestaw L/P")).toBeVisible();
  await expect(page.getByText(/4 × wkręt A \+ 18 × wkręt B/)).toBeVisible();
  await expect(page.locator('[data-mounting-mark-count="6"]')).toBeVisible();
  await expect(page.getByText(/6 × MATRIX GP3516SBO · wkręt do płyty Ø3[.,]5 × 16 mm/)).toBeVisible();
  await expect(page.getByText(/Minimalna głębokość × wysokość otwarcia korpusu: 610 × 115 mm/)).toBeVisible();
  await page.screenshot({ path: test.info().outputPath("gtv-axis-pro-a.png"), fullPage: true });
  const travel = region.getByRole("slider", { name: "Poglądowy wysuw" });
  await travel.focus();
  await travel.press("End");
  await expect.poll(() => page.evaluate(() => window.gptmeble.getSnapshot().doorAngles["corpus-1/drawers/d-1"])).toBe(90);

  await page.locator(".studio-drawer-drawings summary").click();
  const drawingDownload = page.waitForEvent("download");
  await page.getByRole("button", { name: /Pobierz rysunek mocowania: Bok lewy/ }).click();
  const drawingPath = await (await drawingDownload).path();
  if (!drawingPath) throw new Error("Brak pliku rysunku mocowania AXIS PRO");
  const drawingSvg = await readFile(drawingPath, "utf8");
  expect(drawingSvg).toContain("Oznaczenia montażowe");
  expect(drawingSvg.match(/class="mount"/g)).toHaveLength(9);

  for (const [type, sku, kitFasteners] of [
    ["B", "PB-AXISPRO-KPL600B", /4 × wkręt A/],
    ["C", "PB-AXISPRO-KPL600C", /8 × wkręt A/],
    ["D", "PB-AXISPRO-KPL600D", /8 × wkręt A/],
  ] as const) {
    await region.getByLabel("Wariant GTV AXIS PRO").selectOption(type);
    await expect(page.getByText(`1 × GTV ${sku} · kompletny zestaw L/P`)).toBeVisible();
    await expect(page.getByText(kitFasteners)).toBeVisible();
  }
  const project = await page.evaluate(() => window.gptmeble.getSnapshot().project);
  if (project.schemaVersion !== 3) throw new Error("Project layout upgrade failed");
  const layout = project.layouts.find((item) => item.cabinetId === "corpus-1");
  expect(layout?.layoutVersion).toBe(5);
  await expect(page.locator('[data-front-mark-count="8"]')).toBeVisible();
  expect(layout?.layoutVersion === 5 && layout.drawers[0]).toMatchObject({
    construction: "gtv-axis-pro@1",
    axisPro: { type: "D", nominalLength: 600 },
  });
  const download = page.waitForEvent("download");
  await page.getByRole("button", { name: "Pobierz projekt", exact: true }).click();
  expect(await (await download).path()).toBeTruthy();
  await page.reload();
  const restored = await page.evaluate(() => window.gptmeble.getSnapshot().project);
  if (restored.schemaVersion !== 3) throw new Error("Project was not restored as v3");
  const restoredLayout = restored.layouts.find((item) => item.cabinetId === "corpus-1");
  expect(restoredLayout?.layoutVersion).toBe(5);
  expect(restoredLayout?.layoutVersion === 5 && restoredLayout.drawers[0]).toMatchObject({
    construction: "gtv-axis-pro@1",
    axisPro: { type: "D", nominalLength: 600 },
  });
  expect(errors).toEqual([]);
});
test("configures Blum LEGRABOX in the main editor with a source-backed range, BOM, drawings and live motion", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto("/");
  const resize = await page.evaluate(() => window.gptmeble.execute({
    op: "update_params",
    payload: { id: "corpus-1", params: { width: 600, depth: 650 } },
  }));
  expect(resize.ok).toBe(true);
  await page.locator('[data-action="interior"]').waitFor();
  await page.locator('[data-cabinet-id="corpus-1"]').click();
  await expect(page.locator('[data-space-id="root"]')).toBeVisible();
  await page.locator('[data-action="drawer"]').click();
  await page.locator('.product-tile[data-action="dimensions"]').click();
  const region = page.getByRole("region", { name: "Szuflada", exact: true });
  await region.getByLabel("Rodzaj skrzynki").selectOption("blum-legrabox@1");
  await expect(page.getByText("Blum LEGRABOX M · 450 mm · 40 kg")).toBeVisible();
  await expect(page.getByText(/770M4502S \+ 750\.4501S/)).toBeVisible();
  await expect(page.getByText(/12 × wkręt do płyty Ø4 × 15 mm/)).toBeVisible();
  await expect(page.getByText("4 × Blum 609.1500 Ø3,5×15 mm")).toBeVisible();
  await expect(page.locator(".studio-live-host canvas")).toBeVisible();

  await page.locator(".studio-drawer-drawings summary").click();
  const carcassDownload = page.waitForEvent("download");
  await page.getByRole("button", { name: /Pobierz rysunek mocowania: Bok lewy/ }).click();
  const carcassPath = await (await carcassDownload).path();
  if (!carcassPath) throw new Error("Brak rysunku mocowania LEGRABOX");
  const carcassSvg = await readFile(carcassPath, "utf8");
  expect(carcassSvg).toContain("Oznaczenia montażowe");
  expect(carcassSvg).toContain("Wkręt A Ø4 × 15 mm");

  const frontDownload = page.waitForEvent("download");
  await page.getByRole("button", { name: /Pobierz rysunek mocowania: Front szuflady d-1/ }).click();
  const frontPath = await (await frontDownload).path();
  if (!frontPath) throw new Error("Brak rysunku frontu LEGRABOX");
  const frontSvg = await readFile(frontPath, "utf8");
  expect(frontSvg).toContain("Blum 609.1500 Ø3,5 × 15 mm");
  expect(frontSvg.match(/class="mount"/g)).toHaveLength(12);

  const travel = region.getByRole("slider", { name: "Poglądowy wysuw" });
  await travel.focus();
  await travel.press("End");
  await expect.poll(() => page.evaluate(() => window.gptmeble.getSnapshot().doorAngles["corpus-1/drawers/d-1"])).toBe(90);
  await travel.press("Home");
  await region.getByLabel("Wariant Blum LEGRABOX · 40 kg").selectOption("F");
  await expect(page.getByText("Blum LEGRABOX F · 450 mm · 40 kg")).toBeVisible();
  await expect(region.getByLabel("Wysokość frontu")).toHaveValue("257");
  await expect(page.getByText(/Blum LEGRABOX F 40 kg nie ma potwierdzonego zestawu/)).toHaveCount(0);

  const saved = page.waitForEvent("download");
  await page.getByRole("button", { name: "Pobierz projekt", exact: true }).click();
  expect(await (await saved).path()).toBeTruthy();
  const project = await page.evaluate(() => window.gptmeble.getSnapshot().project);
  if (project.schemaVersion !== 3) throw new Error("Expected project v3");
  const layout = project.layouts.find((item) => item.cabinetId === "corpus-1");
  expect(layout?.layoutVersion).toBe(5);
  expect(layout?.layoutVersion === 5 && layout.drawers[0]).toMatchObject({
    construction: "blum-legrabox@1",
    legrabox: { type: "F", nominalLength: 450 },
  });
  expect(errors).toEqual([]);
});

test("rebuilds the cut list, drawings and selected opening system in Studio", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto("/");
  await page.locator('[data-action="interior"]').waitFor();
  expect(
    await page.evaluate(
      () =>
        window.gptmeble.execute({
          op: "update_params",
          payload: { id: "corpus-1", params: { width: 450, depth: 550 } },
        }).ok,
    ),
  ).toBe(true);
  await page.locator('[data-cabinet-id="corpus-1"]').click();
  await page.locator('[data-action="drawer"]').click();
  await page.locator('.product-tile[data-action="dimensions"]').click();
  const region = page.getByRole("region", { name: "Szuflada", exact: true });
  for (const [family, sku] of [
    ["gtv-modern-box@1", "PB-D-P2O450A"],
    ["gtv-axis-pro@1", "PB-AXISPRO-P2O-KPL500A"],
    ["blum-legrabox@1", "T60L7340"],
    ["blum-tandembox@1", "T60B3330"],
  ]) {
    await region.getByLabel("Rodzaj skrzynki").selectOption(family);
    await region.getByLabel("Sposób otwierania").selectOption("push");
    await expect(region.locator(".studio-drawer-bom")).toContainText(sku);
    await region.getByRole("button", { name: "Poglądowo naciśnij front, aby otworzyć" }).click();
    await expect(region.getByRole("slider")).toHaveValue("1");
    await region.getByRole("button", { name: "Poglądowo zamknij szufladę" }).click();
  }
  for (const type of ["N", "M", "K", "C", "D"]) {
    await region.getByLabel("Wariant Blum TANDEMBOX").selectOption(type);
    await expect(region.locator(".studio-drawer-bom")).toContainText("Z30" + type + "000S");
  }
  await expect(region.getByLabel("Formatki")).toContainText("339 × 426 × 16");
  await expect(region.getByLabel("Formatki")).toContainText("327 × 199 × 16");
  await region.locator(".studio-drawer-drawings summary").click();
  await region.getByLabel("Podgląd rysunku").selectOption("corpus-1/root/drawer/d-1/front");
  const zoom = region.getByRole("button", { name: "Powiększ lub pomniejsz rysunek" });
  await zoom.click();
  await expect(zoom).toHaveAttribute("aria-pressed", "true");
  await zoom.click();
  await expect
    .poll(() =>
      region.locator(".studio-drawer-drawings img").evaluate((e) => (e as HTMLImageElement).naturalWidth),
    )
    .toBeGreaterThan(0);
  const download = page.waitForEvent("download");
  await region.locator('[data-drawing-part="corpus-1/root/drawer/d-1/front"]').click();
  const svg = await readFile((await (await download).path())!, "utf8");
  expect(svg).toContain("Ø10 / 12");
  await page.reload();
  await page.locator('[data-cabinet-id="corpus-1"]').waitFor();
  const saved = await page.evaluate(() => window.gptmeble.getSnapshot().project);
  if (saved.schemaVersion !== 3) throw Error();
  const layout = saved.layouts[0];
  expect(layout.layoutVersion === 5 && layout.drawers[0]).toMatchObject({
    tandembox: { type: "D", nominalLength: 450 },
    pushToOpen: true,
  });
  expect(errors).toEqual([]);
});

test("selects Soft Move without an SKU and regenerates the wooden floor, BOM and rear drawing", async ({
  page,
}) => {
  await page.goto("/");
  await page.locator('[data-action="interior"]').waitFor();
  expect(
    await page.evaluate(
      () =>
        window.gptmeble.execute({
          op: "update_params",
          payload: { id: "corpus-1", params: { width: 600, depth: 550 } },
        }).ok,
    ),
  ).toBe(true);
  await page.locator('[data-cabinet-id="corpus-1"]').click();
  await page.locator('[data-action="drawer"]').click();
  await page.locator('.product-tile[data-action="dimensions"]').click();
  const region = page.getByRole("region", { name: "Szuflada", exact: true });
  await region.getByLabel("Rodzaj skrzynki").selectOption("gtv-soft-move");
  await expect(region.getByText(/1 × GTV PB-2IN1-3D0SHX18-500-PRO/)).toBeVisible();
  await expect(region.getByText(/PB-2IN1-SYNCHROPRO-520-600/)).toBeVisible();
  await expect(region.getByText(/PB-2IN1-MOTION/)).toBeVisible();
  await region
    .getByRole("combobox", { name: "Długość prowadnicy", exact: true })
    .selectOption({ label: "450 mm" });
  await expect(region.getByText(/1 × GTV PB-2IN1-3D0SHX18-450-PRO/)).toBeVisible();
  await expect(region.locator('[data-mounting-mark-count="6"]')).toBeVisible();
  const generated = await parts(page);
  expect(generated.find((p) => p.role === "drawer-bottom")).toMatchObject({ width: 515, height: 422 });
  await region.locator(".studio-drawer-drawings summary").click();
  const download = page.waitForEvent("download");
  await region.locator('button[data-drawing-part$="/back"]').click();
  const svg = await readFile((await (await download).path())!, "utf8");
  expect(svg.match(/class="hole"/g)).toHaveLength(2);
  expect(svg).toContain("508, 11");
  await region.getByLabel("Rodzaj skrzynki").selectOption("wooden-box@1");
  await expect(region.getByText(/PB-2IN1-MOTION/)).toHaveCount(0);
});

test("opens a gallery drawer in Studio with the same panels and mechanism", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto("/okucia/?okucie=modern-box-c");
  await expect(page.getByRole("heading", { name: "GTV MODERN BOX C" })).toBeVisible();
  await page.getByRole("button", { name: "Blum TANDEMBOX TIP-ON", exact: true }).click();
  await expect(page.locator(".audit-stage canvas").first()).toBeVisible();
  await page.getByText(/Rysunki formatek/).click();
  await page.locator("#audit-drawing-part").selectOption("corpus-1/root/drawer/d-1/front");
  await expect(page.locator(".audit-drawing")).toBeVisible();
  await page.getByRole("link", { name: "Otwórz w Studio" }).click();
  await expect(page.locator('[data-drawer-id="d-1"]').first()).toBeVisible();
  const boards = await parts(page);
  expect(boards.find((p) => p.role === "drawer-back")).toMatchObject({
    width: 327,
    height: 199,
    thickness: 16,
  });
  const project = await page.evaluate(() => window.gptmeble.getSnapshot().project);
  if (project.schemaVersion !== 3 || project.layouts[0].layoutVersion !== 5) throw Error("layout v5");
  expect(project.layouts[0].drawers[0]).toMatchObject({
    pushToOpen: true,
    tandembox: { type: "D", nominalLength: 450 },
  });
  expect(errors).toEqual([]);
});
