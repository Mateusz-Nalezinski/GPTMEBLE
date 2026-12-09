import {
  confirmRemoval,
  details,
  projectBackground,
} from "./product-ui-helpers";
import { expect, test, type Page } from "@playwright/test";
import { readFile } from "node:fs/promises";
const canvas = (page: Page) =>
  page.getByRole("group", { name: "Projekt 2D od frontu", exact: true });
const width = (page: Page) =>
  page.getByRole("spinbutton", { name: "Szerokość", exact: true });
const project = (page: Page) =>
  page.evaluate(() => window.gptmeble.getSnapshot().project);
async function size3d(page: Page, expected: number[]) {
  await expect
    .poll(async () => {
      const text = await page
        .locator(".studio-live-host .canvas-host")
        .getAttribute("data-model-size");
      return text ? JSON.parse(text) : null;
    })
    .toEqual(expected);
}
async function startDrag(page: Page, label: string, dx: number, dy: number) {
  await expect(canvas(page)).toHaveAttribute("data-view-ready", "true");
  const scale = Number(await canvas(page).getAttribute("data-view-scale"));
  const box = await page
    .getByRole("button", { name: label, exact: true })
    .boundingBox();
  if (!box) throw Error("No handle");
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.down();
  await page.mouse.move(
    box.x + box.width / 2 + dx * scale,
    box.y + box.height / 2 - dy * scale,
    { steps: 12 },
  );
}
test.beforeEach(async ({ page }) => {
  await page.goto("/");
  await details(page, "dimensions");
  await expect(width(page)).toHaveValue("800");
  await expect(canvas(page)).toHaveAttribute("data-view-ready", "true");
});

test("starts with a real carcass, shared 2D/3D geometry and a clean desktop", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await expect(canvas(page)).toBeVisible();
  await size3d(page, [800, 1800, 550]);
  expect((await project(page)).objects[0].params).toMatchObject({
    shelfCount: 0,
    doorCount: 0,
    thickness: 18,
  });
  const parts = await page.evaluate(() =>
    window.gptmeble.query({ op: "get_parts" }),
  );
  expect(parts.ok && parts.data.length).toBe(5);
  await canvas(page).click({ position: { x: 25, y: 80 } });
  await expect(width(page)).toHaveCount(0);
  await page.locator(".studio-live-host canvas").click();
  await page.getByRole("button", { name: "Korpus", exact: true }).click();
  await details(page, "dimensions");
  await expect(width(page)).toHaveValue("800");
  await expect(page.locator('[data-cabinet-id="corpus-1"]')).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
  await page.screenshot({
    path: test.info().outputPath("studio-desktop.png"),
    fullPage: true,
  });
  expect(errors).toEqual([]);
});

test("right-edge resize previews real geometry live and commits exactly one undo step", async ({
  page,
}) => {
  await startDrag(page, "Rozciągnij prawą krawędź", 100, 0);
  await expect(width(page)).toHaveValue("900");
  await expect(canvas(page)).toContainText("900mm");
  expect((await project(page)).objects[0].params.width).toBe(800);
  expect(await page.evaluate(() => window.gptmeble.getSnapshot().canUndo)).toBe(
    false,
  );
  await size3d(page, [900, 1800, 550]);
  expect(
    await page.evaluate(() => localStorage.getItem("gptmeble.project.v1")),
  ).toBeNull();
  await page.screenshot({
    path: test.info().outputPath("studio-live-resize.png"),
    fullPage: true,
  });
  await page.mouse.up();
  expect((await project(page)).objects[0].params.width).toBe(900);
  expect(
    await page.evaluate(() => window.gptmeble.getSnapshot().revision),
  ).toBe(1);
  await page.getByRole("button", { name: "Cofnij", exact: true }).click();
  await expect(width(page)).toHaveValue("800");
  await expect(
    page.getByRole("button", { name: "Cofnij", exact: true }),
  ).toBeDisabled();
  await size3d(page, [800, 1800, 550]);
  await page.getByRole("button", { name: "Ponów", exact: true }).click();
  await expect(width(page)).toHaveValue("900");
});

test("corner resize keeps the opposite anchor in world coordinates", async ({
  page,
}) => {
  await startDrag(page, "Rozciągnij lewy górny narożnik", -200, 100);
  await page.mouse.up();
  const p = await project(page);
  expect(p.objects[0].params).toMatchObject({ width: 1000, height: 1900 });
  expect(p.objects[0].position).toEqual([-200, 0, 0]);
  await size3d(page, [1000, 1900, 550]);
  await page.getByRole("button", { name: "Cofnij", exact: true }).click();
  await startDrag(page, "Rozciągnij prawy dolny narożnik", 100, -50);
  await page.mouse.up();
  expect((await project(page)).objects[0]).toMatchObject({
    position: [0, -50, 0],
    params: { width: 900, height: 1850 },
  });
});

test("Escape, pointer cancellation and invalid resize never commit a gesture", async ({
  page,
}) => {
  const before = await page.evaluate(() => window.gptmeble.serializeProject());
  await startDrag(page, "Rozciągnij prawą krawędź", 100, 0);
  await expect(width(page)).toHaveValue("900");
  await page.keyboard.press("Escape");
  await page.mouse.up();
  await expect(width(page)).toHaveValue("800");
  await size3d(page, [800, 1800, 550]);
  await startDrag(page, "Rozciągnij prawą krawędź", 100, 0);
  await canvas(page).dispatchEvent("pointercancel", { pointerId: 1 });
  await page.mouse.up();
  await expect(width(page)).toHaveValue("800");
  await startDrag(page, "Rozciągnij prawą krawędź", -800, 0);
  await page.mouse.up();
  await expect(page.getByRole("alert")).toBeVisible();
  expect(await page.evaluate(() => window.gptmeble.serializeProject())).toBe(
    before,
  );
  await expect(width(page)).toHaveValue("800");
});

test("clickable dimensions and basic properties update the same engine with numeric precision", async ({
  page,
}) => {
  await page
    .getByRole("button", { name: "Edytuj szerokość na rysunku", exact: true })
    .click();
  const exact = page.getByRole("spinbutton", {
    name: "Dokładna szerokość",
    exact: true,
  });
  await exact.fill("1001");
  await exact.press("Enter");
  await expect(width(page)).toHaveValue("1001");
  await size3d(page, [1001, 1800, 550]);
  const depth = page.getByRole("spinbutton", {
    name: "Głębokość",
    exact: true,
  });
  await depth.fill("600");
  await depth.press("Enter");
  await size3d(page, [1001, 1800, 600]);
  const thickness = page.getByRole("spinbutton", {
    name: "Grubość płyty",
    exact: true,
  });
  await thickness.fill("21");
  await thickness.press("Enter");
  await details(page, "material");
  await page.getByRole("button", { name: /Materiał:.*dąb/i }).click();
  await details(page, "dimensions");
  expect((await project(page)).objects[0].params).toMatchObject({
    width: 1001,
    depth: 600,
    thickness: 21,
    materialId: "oak",
  });
  const rows = await page.evaluate(() =>
    window.gptmeble.query({ op: "generate_cutlist" }),
  );
  expect(rows.ok && rows.data.find((p) => p.role === "top")?.width).toBe(959);
  await width(page).fill("-10");
  await width(page).press("Enter");
  await expect(width(page)).toHaveAttribute("aria-invalid", "true");
  expect((await project(page)).objects[0].params.width).toBe(1001);
  await width(page).fill("20001");
  await width(page).press("Enter");
  await expect(width(page)).toHaveAttribute("aria-invalid", "true");
  expect((await project(page)).objects[0].params.width).toBe(1001);
});

test("adding, selecting and moving a carcass supports screen-space snapping and Alt", async ({
  page,
}) => {
  await projectBackground(page);
  await page.getByRole("button", { name: "Dodaj korpus", exact: true }).click();
  expect((await project(page)).objects).toHaveLength(2);
  await expect(
    page.getByRole("heading", { name: "Korpus", exact: true }),
  ).toBeVisible();
  const move = async (alt: boolean) => {
    await expect(canvas(page)).toHaveAttribute("data-view-ready", "true");
    const scale = Number(await canvas(page).getAttribute("data-view-scale"));
    const box = await page
      .locator('[data-cabinet-id="corpus-2"]')
      .boundingBox();
    if (!box) throw Error();
    if (alt) await page.keyboard.down("Alt");
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
    await page.mouse.down();
    await page.mouse.move(
      box.x + box.width / 2 - 196 * scale,
      box.y + box.height / 2,
      { steps: 10 },
    );
    // SVG lines have a zero-width box although their stroke is visible.
    if (!alt) {
      await expect(page.locator(".studio-guide").first()).toHaveCSS(
        "stroke-width",
        "1px",
      );
      expect(
        await page.locator(".studio-guide").first().getAttribute("x1"),
      ).toBeTruthy();
    }
    await page.mouse.up();
    if (alt) await page.keyboard.up("Alt");
  };
  await move(false);
  expect((await project(page)).objects[1].position[0]).toBe(800);
  await page.getByRole("button", { name: "Cofnij", exact: true }).click();
  await move(true);
  expect((await project(page)).objects[1].position[0]).toBe(804);
  await page.locator('[data-cabinet-id="corpus-1"]').focus();
  await expect(
    page.getByRole("heading", { name: "Korpus", exact: true }),
  ).toBeVisible();
});

test("zoom, pan, fit and keyboard movement keep view state separate from the project", async ({
  page,
}) => {
  const before = await page.evaluate(() => window.gptmeble.serializeProject());
  const oldScale = Number(await canvas(page).getAttribute("data-view-scale"));
  await page.getByRole("button", { name: "Powiększ", exact: true }).click();
  expect(
    Number(await canvas(page).getAttribute("data-view-scale")),
  ).toBeGreaterThan(oldScale);
  const oldBox = await page
    .locator('[data-cabinet-id="corpus-1"]')
    .boundingBox();
  const area = await canvas(page).boundingBox();
  if (!area || !oldBox) throw Error();
  await page.mouse.move(area.x + 30, area.y + 100);
  await page.mouse.down({ button: "middle" });
  await page.mouse.move(area.x + 90, area.y + 130, { steps: 5 });
  await page.mouse.up({ button: "middle" });
  const box = await page.locator('[data-cabinet-id="corpus-1"]').boundingBox();
  expect(box!.x - oldBox.x).toBeCloseTo(60);
  expect(box!.y - oldBox.y).toBeCloseTo(30);
  await page
    .getByRole("button", { name: "Dopasuj do ekranu", exact: true })
    .click();
  expect(await page.evaluate(() => window.gptmeble.serializeProject())).toBe(
    before,
  );
  await canvas(page).focus();
  await page.keyboard.press("ArrowRight");
  await page.keyboard.press("Shift+ArrowUp");
  expect((await project(page)).objects[0].position).toEqual([1, 10, 0]);
  await page.keyboard.press("Control+z");
  expect((await project(page)).objects[0].position).toEqual([1, 0, 0]);
  await page.keyboard.press("Delete");
  await confirmRemoval(page);
  expect((await project(page)).objects).toHaveLength(0);
  await page.keyboard.press("Control+z");
  expect((await project(page)).objects).toHaveLength(1);
});

test("save, reload, open file and new project retain the real document and history", async ({
  page,
}) => {
  await width(page).fill("1200");
  await width(page).press("Enter");
  const download = page.waitForEvent("download");
  await page
    .getByRole("button", { name: "Pobierz projekt", exact: true })
    .click();
  const text = await readFile((await (await download).path())!, "utf8");
  expect(JSON.parse(text).objects[0].params.width).toBe(1200);
  await page.reload();
  await details(page, "dimensions");
  await expect(width(page)).toHaveValue("1200");
  await page.getByRole("button", { name: "Nowy projekt", exact: true }).click();
  await page
    .getByRole("button", { name: "Utwórz nowy projekt", exact: true })
    .click();
  await expect(width(page)).toHaveValue("800");
  await page.getByLabel("Plik projektu", { exact: true }).setInputFiles({
    name: "projekt.json",
    mimeType: "application/json",
    buffer: Buffer.from(text),
  });
  await page
    .getByRole("button", { name: "Otwórz ten projekt", exact: true })
    .click();
  await expect(width(page)).toHaveValue("1200");
  const before = await page.evaluate(() => window.gptmeble.serializeProject());
  await page.getByLabel("Plik projektu", { exact: true }).setInputFiles({
    name: "zly.json",
    mimeType: "application/json",
    buffer: Buffer.from('{"wrong":1}'),
  });
  await expect(page.getByRole("alert")).toContainText("niepoprawny");
  expect(await page.evaluate(() => window.gptmeble.serializeProject())).toBe(
    before,
  );
});

test("basic editing remains usable on a phone without horizontal overflow", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await expect(canvas(page)).toBeVisible();
  await width(page).fill("1000");
  await width(page).press("Enter");
  await page.screenshot({
    path: test.info().outputPath("studio-mobile-2d.png"),
    fullPage: true,
  });
  await page.getByRole("button", { name: "Podgląd 3D", exact: true }).click();
  await size3d(page, [1000, 1800, 550]);
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
  await page.screenshot({
    path: test.info().outputPath("studio-mobile.png"),
    fullPage: true,
  });
});

test("an external command cannot be overwritten by an older mouse preview", async ({
  page,
}) => {
  await startDrag(page, "Rozciągnij prawą krawędź", 100, 0);
  await expect(width(page)).toHaveValue("900");
  await page.evaluate(() =>
    window.gptmeble.execute({
      op: "update_params",
      payload: { id: "corpus-1", params: { depth: 650 } },
    }),
  );
  await page.mouse.up();
  await expect(width(page)).toHaveValue("800");
  expect((await project(page)).objects[0].params).toMatchObject({ depth: 650 });
  await size3d(page, [800, 1800, 650]);
  await page.getByRole("button", { name: "Cofnij", exact: true }).click();
  await size3d(page, [800, 1800, 550]);
  await expect(
    page.getByRole("button", { name: "Cofnij", exact: true }),
  ).toBeDisabled();
});

test("typing, cancelled dimensions and unchanged values do not create accidental commands", async ({
  page,
}) => {
  const before = await page.evaluate(() => window.gptmeble.serializeProject());
  await width(page).fill("1234");
  await width(page).press("Escape");
  await expect(width(page)).toHaveValue("800");
  await width(page).focus();
  await width(page).press("Enter");
  await page
    .getByRole("button", { name: "Edytuj wysokość na rysunku", exact: true })
    .click();
  const height = page.getByRole("spinbutton", {
    name: "Dokładna wysokość",
    exact: true,
  });
  await height.fill("1500");
  await height.press("Escape");
  expect(await page.evaluate(() => window.gptmeble.serializeProject())).toBe(
    before,
  );
  expect(
    await page.evaluate(() => window.gptmeble.getSnapshot().revision),
  ).toBe(0);
  await page
    .getByRole("button", { name: "Powiększ podgląd 3D", exact: true })
    .click();
  await expect(page.locator(".studio-preview")).toHaveClass(/is-expanded/);
  await page
    .getByRole("button", { name: "Dopasuj podgląd 3D", exact: true })
    .click();
  await page
    .getByRole("button", { name: "Zmniejsz podgląd 3D", exact: true })
    .click();
  await size3d(page, [800, 1800, 550]);
});

test("measures real mouse feedback through 2D and the live 3D adapter", async ({
  page,
}) => {
  await size3d(page, [800, 1800, 550]);
  const handle = (await page
    .getByRole("button", { name: "Rozciągnij prawą krawędź", exact: true })
    .boundingBox())!;
  const scale = Number(await canvas(page).getAttribute("data-view-scale"));
  await page.mouse.move(
    handle.x + handle.width / 2,
    handle.y + handle.height / 2,
  );
  await page.mouse.down();
  await page.evaluate(() => {
    const root = document.querySelector<SVGElement>(".studio-canvas > svg")!;
    const samples: number[] = [];
    (window as unknown as { studioFeedback: number[] }).studioFeedback =
      samples;
    root.addEventListener("pointermove", () => {
      const start = performance.now();
      const previous = document.querySelector<HTMLElement>(
        ".studio-live-host .canvas-host",
      )!.dataset.modelSize;
      const check = () => {
        const host = document.querySelector<HTMLElement>(
          ".studio-live-host .canvas-host",
        )!;
        if (host.dataset.modelSize !== previous)
          samples.push(performance.now() - start);
        else if (performance.now() - start < 2000) requestAnimationFrame(check);
      };
      requestAnimationFrame(check);
    });
  });
  for (let n = 1; n <= 15; n++) {
    await page.mouse.move(
      handle.x + handle.width / 2 + n * 10 * scale,
      handle.y + handle.height / 2,
    );
    await expect(width(page)).toHaveValue(String(800 + n * 10));
    await size3d(page, [800 + n * 10, 1800, 550]);
  }
  await page.mouse.up();
  const report = await page.evaluate(() => {
    const samples = (
      window as unknown as { studioFeedback: number[] }
    ).studioFeedback.sort((a, b) => a - b);
    const gl = document.querySelector("canvas")!.getContext("webgl2")!;
    const extension = gl.getExtension("WEBGL_debug_renderer_info");
    return {
      samples: samples.length,
      medianMs: samples[Math.floor(samples.length / 2)],
      p95Ms: samples[Math.floor(samples.length * 0.95)],
      renderer: extension
        ? gl.getParameter(extension.UNMASKED_RENDERER_WEBGL)
        : gl.getParameter(gl.RENDERER),
      userAgent: navigator.userAgent,
      note: "Pointer event to updated Three.js bounds, sampled on animation frames; not a GPU paint or field INP measurement.",
    };
  });
  expect(report.samples).toBe(15);
  console.log("STUDIO_FEEDBACK " + JSON.stringify(report));
  await test.info().attach("studio-feedback.json", {
    body: JSON.stringify(report, null, 2),
    contentType: "application/json",
  });
});
