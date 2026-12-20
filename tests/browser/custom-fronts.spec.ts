import { confirmRemoval, details, selectSpace } from "./product-ui-helpers";
import { test, expect, type Page } from "@playwright/test";
import { readFile } from "node:fs/promises";
const canvas = (p: Page) =>
  p.getByRole("group", { name: "Projekt 2D od frontu", exact: true });
const panel = (p: Page) =>
  p.getByRole("region", { name: "Drzwi i ich mocowania", exact: true });
async function open(page: Page) {
  await page.goto("/");
  await expect(canvas(page)).toHaveAttribute("data-view-ready", "true");
  await page.locator('[data-cabinet-id="corpus-1"]').click();
}
async function add(page: Page) {
  await page.getByRole("button", { name: "Fronty", exact: true }).click();
  await details(page, "doors");
  await page
    .getByRole("button", { name: "Dodaj drzwi pojedyncze", exact: true })
    .click();
  await details(page, "more");
  await expect(panel(page)).toHaveAttribute("data-door-ready", "true", {
    timeout: 15000,
  });
}
async function front(page: Page) {
  return page.evaluate(async () => {
    const r = await window.gptmeble.resolveSectionDoors("corpus-1");
    if (!r.ok) throw Error(JSON.stringify(r.errors));
    return r.data.parts.find((p) => p.role === "door")!;
  });
}
const revision = (p: Page) =>
  p.evaluate(() => window.gptmeble.getSnapshot().revision);
async function drag(page: Page, edge: string, dx: number, dy: number) {
  const box = (await page
    .locator(`[data-front-handle="${edge}"]`)
    .boundingBox())!;
  const scale = Number(await canvas(page).getAttribute("data-view-scale"));
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.down();
  await page.mouse.move(
    box.x + box.width / 2 + dx * scale,
    box.y + box.height / 2 - dy * scale,
    { steps: 6 },
  );
}

test("one front covers selected adjacent spaces while keeping the other field open", async ({
  page,
}, info) => {
  await open(page);
  await page.getByRole("button", { name: "Dodaj półkę", exact: true }).click();
  await selectSpace(page, "m-1.above");
  await page.getByRole("button", { name: "Dodaj półkę", exact: true }).click();
  await page.getByRole("button", { name: "Fronty", exact: true }).click();
  await details(page, "doors");
  await page.getByText("Jeden front na kilka pól (0)", { exact: true }).click();
  await page
    .getByRole("checkbox", { name: "Zakryj przestrzeń 2", exact: true })
    .check();
  await page
    .getByRole("checkbox", { name: "Zakryj przestrzeń 3", exact: true })
    .check();
  await page
    .getByRole("button", { name: "Dodaj drzwi pojedyncze", exact: true })
    .click();
  await details(page, "more");
  await expect(panel(page)).toHaveAttribute("data-door-ready", "true", {
    timeout: 15000,
  });
  expect(await front(page)).toMatchObject({
    width: 794,
    height: 895.5,
    position: [3, 901.5, 532],
  });
  await page.screenshot({
    path: info.outputPath("multi-space.png"),
    fullPage: true,
  });
  await page.getByRole("button", { name: "Wnętrze", exact: true }).click();
  await expect(page.locator("[data-interior-module]")).toHaveCount(2);
});

test("mouse edges and corners resize the front in live2D/3D with one history entry, escape cancels", async ({
  page,
}, info) => {
  await open(page);
  await add(page);
  const rev = await revision(page);
  await drag(page, "se", -100, 100);
  await expect(
    page.getByRole("spinbutton", {
      name: "Szerokość zestawu frontów",
      exact: true,
    }),
  ).toHaveValue("694");
  await expect(
    page.getByRole("spinbutton", {
      name: "Wysokość zestawu frontów",
      exact: true,
    }),
  ).toHaveValue("1694");
  expect(await revision(page)).toBe(rev);
  const host = page.locator(".studio-live-host .canvas-host");
  await expect
    .poll(async () => {
      const all = JSON.parse(
        (await host.getAttribute("data-door-bounds")) ?? "{}",
      );
      const b = Object.values(all)[0] as
        { min: number[]; max: number[] } | undefined;
      return b ? +(b.max[0] - b.min[0]).toFixed(3) : 0;
    })
    .toBe(0.694);
  await page.mouse.up();
  expect(await revision(page)).toBe(rev + 1);
  expect(await front(page)).toMatchObject({
    width: 694,
    height: 1694,
    position: [3, 103, 532],
  });
  await page.getByRole("button", { name: "Cofnij", exact: true }).click();
  expect((await front(page)).width).toBe(794);
  await page.getByRole("button", { name: "Ponów", exact: true }).click();
  expect((await front(page)).width).toBe(694);
  const saved = await page.evaluate(() => window.gptmeble.serializeProject());
  await drag(page, "w", 50, 0);
  await page.keyboard.press("Escape");
  await page.mouse.up();
  expect(await page.evaluate(() => window.gptmeble.serializeProject())).toBe(
    saved,
  );
  await page.screenshot({
    path: info.outputPath("custom-size.png"),
    fullPage: true,
  });
});

test("clickable dimensions, custom reset, inset and project download survive reload", async ({
  page,
}) => {
  await open(page);
  await add(page);
  await page
    .getByRole("button", {
      name: "Edytuj szerokość frontu na rysunku",
      exact: true,
    })
    .click();
  const exact = page.getByRole("spinbutton", {
    name: "Dokładna szerokość frontu",
    exact: true,
  });
  await exact.fill("720");
  await exact.press("Enter");
  expect((await front(page)).width).toBe(720);
  await panel(page)
    .getByText("Przesunięcie i dopasowanie frontu", { exact: true })
    .click();
  await page
    .getByRole("button", { name: "Dopasuj front do przestrzeni", exact: true })
    .click();
  expect((await front(page)).width).toBe(794);
  await page
    .getByRole("combobox", { name: "Osadzenie frontu", exact: true })
    .selectOption("inset");
  expect(await front(page)).toMatchObject({
    width: 758,
    height: 1758,
    position: [21, 21, 532],
  });
  const width = page.getByRole("spinbutton", {
    name: "Szerokość zestawu frontów",
    exact: true,
  });
  await width.fill("700");
  await width.press("Enter");
  const pending = page.waitForEvent("download");
  await page
    .getByRole("button", { name: "Pobierz projekt", exact: true })
    .click();
  const file = await pending,
    saved = JSON.parse(await readFile((await file.path())!, "utf8"));
  expect(saved.layouts[0].fronts[0]).toMatchObject({
    frontVersion: 3,
    hardwareSystem: {mode:"auto"},
    fit: "inset",
    size: { width: 700 },
  });
  await page.waitForTimeout(500);
  await page.reload();
  await expect(canvas(page)).toHaveAttribute("data-view-ready", "true");
  expect((await front(page)).width).toBe(700);
});

test("inset up/down flaps move in real Three bounds and retain truthful missing hardware", async ({
  page,
}, info) => {
  await open(page);
  await add(page);
  await page
    .getByRole("combobox", { name: "Osadzenie frontu", exact: true })
    .selectOption("inset");
  const host = page.locator(".studio-live-host .canvas-host");
  for (const hand of ["up", "down"]) {
    await page
      .getByRole("combobox", { name: "Kierunek otwierania", exact: true })
      .selectOption(hand);
    const rev = await revision(page);
    await page
      .getByRole("slider", { name: "Otwarcie drzwi", exact: true })
      .focus();
    await page.keyboard.press("End");
    await expect
      .poll(async () => {
        const all = JSON.parse(
          (await host.getAttribute("data-door-bounds")) ?? "{}",
        );
        const b = Object.values(all)[0] as
          { min: number[]; max: number[] } | undefined;
        return b ? +(b.max[1] - b.min[1]).toFixed(3) : 0;
      })
      .toBe(0.018);
    const all = JSON.parse((await host.getAttribute("data-door-bounds"))!),
      b = Object.values(all)[0] as { min: number[]; max: number[] };
    expect(b.max[2]).toBeGreaterThan(2.2);
    if (hand === "up") expect(b.min[1]).toBeGreaterThan(1.7);
    else expect(b.max[1]).toBeLessThan(0.1);
    expect(await revision(page)).toBe(rev);
    await expect(panel(page)).toContainText("Ruch koncepcyjny");
    const r = await page.evaluate(async () =>
      window.gptmeble.resolveSectionDoors("corpus-1"),
    );
    expect(
      r.ok && r.data.technology.operations.some((o) => o.kind === "cup"),
    ).toBe(false);
    await page
      .getByRole("button", { name: "Powiększ podgląd 3D", exact: true })
      .click();
    await page
      .getByRole("button", { name: "Dopasuj podgląd 3D", exact: true })
      .click();
    await page.screenshot({
      path: info.outputPath(`flap-${hand}.png`),
      fullPage: true,
    });
    await page
      .getByRole("button", { name: "Zmniejsz podgląd 3D", exact: true })
      .click();
  }
});

test("invalid outward drag and stale gesture never overwrite the project", async ({
  page,
}) => {
  await open(page);
  await add(page);
  const saved = await page.evaluate(() => window.gptmeble.serializeProject());
  await drag(page, "e", 100, 0);
  await page.mouse.up();
  expect(await page.evaluate(() => window.gptmeble.serializeProject())).toBe(
    saved,
  );
  await drag(page, "e", -100, 0);
  await page.evaluate(() =>
    window.gptmeble.execute({
      op: "update_params",
      payload: { id: "corpus-1", params: { width: 1000 } },
    }),
  );
  await page.mouse.up();
  expect((await front(page)).width).toBe(994);
});

test("phone exposes multi-space selection and inset/flap properties without overflow", async ({
  page,
}, info) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await open(page);
  await add(page);
  await page
    .getByRole("combobox", { name: "Osadzenie frontu", exact: true })
    .selectOption("inset");
  await page
    .getByRole("combobox", { name: "Kierunek otwierania", exact: true })
    .selectOption("down");
  await expect(
    page.getByRole("spinbutton", {
      name: "Szerokość zestawu frontów",
      exact: true,
    }),
  ).toHaveValue("758");
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth,
    ),
  ).toBe(true);
  await page.screenshot({
    path: info.outputPath("custom-mobile.png"),
    fullPage: true,
  });
});

test("keyboard editing targets the selected front and never resizes the cabinet", async ({
  page,
}) => {
  await open(page);
  await add(page);
  const handle = page.locator('[data-front-handle="e"]');
  await handle.focus();
  await page.keyboard.press("ArrowLeft");
  expect((await front(page)).width).toBe(793);
  await canvas(page).focus();
  await page.keyboard.press("ArrowRight");
  expect((await front(page)).position[0]).toBe(4);
  const project = await page.evaluate(
    () => window.gptmeble.getSnapshot().project,
  );
  expect(project.objects[0].params.width).toBe(800);
  await page.keyboard.press("Delete");
  await confirmRemoval(page);
  await expect(page.locator("[data-front-part]")).toHaveCount(0);
  expect(
    (await page.evaluate(() => window.gptmeble.getSnapshot().project)).objects,
  ).toHaveLength(1);
});

test("surrounding divider follows inset and overlay fronts through UI, undo and reload", async ({
  page,
}, info) => {
  await open(page);
  await page
    .getByRole("button", { name: "Dodaj przegrodę", exact: true })
    .click();
  await page.getByRole("button", { name: "Fronty", exact: true }).click();
  const addToSelectedSpace = async () => {
    await details(page, "doors");
    await page
      .getByRole("button", { name: "Dodaj drzwi pojedyncze", exact: true })
      .click();
    await details(page, "more");
    await expect(panel(page)).toHaveAttribute("data-door-ready", "true", {
      timeout: 15000,
    });
  };
  await selectSpace(page, "m-1.left");
  await addToSelectedSpace();
  await page
    .getByRole("combobox", { name: "Osadzenie frontu", exact: true })
    .selectOption("inset");
  const dividerEnd = () =>
    page.evaluate(() => {
      const r = window.gptmeble.query({ op: "get_parts" });
      if (!r.ok) throw Error(JSON.stringify(r.errors));
      const p = r.data.find((p) => p.role === "partition")!;
      return p.position[2] + p.size[2];
    });
  expect(await dividerEnd()).toBe(550);
  await selectSpace(page, "m-1.right");
  await addToSelectedSpace();
  expect(await dividerEnd()).toBe(532);
  const host = page.locator(".studio-live-host .canvas-host");
  await expect
    .poll(async () => {
      const bounds = JSON.parse(
        (await host.getAttribute("data-door-bounds")) ?? "{}",
      );
      return Object.values(bounds)
        .map((b) => +(b as { min: number[] }).min[2].toFixed(3))
        .sort();
    })
    .toEqual([0.514, 0.532]);
  await page.getByRole("button", { name: "Cofnij", exact: true }).click();
  expect(await dividerEnd()).toBe(550);
  await page.getByRole("button", { name: "Ponów", exact: true }).click();
  expect(await dividerEnd()).toBe(532);
  const saved = await page.evaluate(() =>
    JSON.stringify(JSON.parse(window.gptmeble.serializeProject())),
  );
  await expect
    .poll(() =>
      page.evaluate(() => localStorage.getItem("gptmeble.project.v1")),
    )
    .toBe(saved);
  await page.reload();
  await expect(canvas(page)).toHaveAttribute("data-view-ready", "true");
  expect(await dividerEnd()).toBe(532);
  await page.locator('[data-cabinet-id="corpus-1"]').click();
  await page.getByRole("button", { name: "Fronty", exact: true }).click();
  await page.locator("[data-front-part]").first().click();
  await details(page, "more");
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
    .toBeGreaterThan(0.7);
  await page.screenshot({
    path: info.outputPath("front-support-depth.png"),
    fullPage: true,
  });
});
