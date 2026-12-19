import { expect, test, type Page } from "@playwright/test";
import {
  enter,
  tileDrag,
  details,
  selectSpace,
  projectBackground,
  confirmRemoval,
} from "./product-ui-helpers";

const context = (page: Page) => page.locator(".product-context");
const snapshot = (page: Page) =>
  page.evaluate(() => ({
    document: window.gptmeble.serializeProject(),
    revision: window.gptmeble.getSnapshot().revision,
    parts: window.gptmeble.query({ op: "get_parts" }),
  }));
test("context tiles follow actual spaces, modules, fronts and panels; drafts cancel on selection", async ({
  page,
}) => {
  await enter(page);
  const tiles = context(page).locator(".product-tile");
  await expect(tiles).toHaveCount(5);
  expect(
    await tiles.evaluateAll((buttons) =>
      buttons.map((button) => button.getAttribute("data-action")),
    ),
  ).toEqual(["shelf", "partition", "doors", "drawer", "more"]);
  await page.locator('[data-action="shelf"]').click();
  await expect(context(page)).toHaveAttribute("data-context", "shelf");
  await details(page, "move");
  const field = page.getByRole("spinbutton", {
    name: "Od dołu przestrzeni",
    exact: true,
  });
  await field.fill("500");
  const before = await snapshot(page);
  await page.locator('[data-space-id="m-1.above"]').click();
  expect(await snapshot(page)).toEqual(before);
  await expect(context(page)).toHaveAttribute("data-context", "space");
  await page.locator('[data-interior-module="m-1"]').click();
  await expect(context(page)).toHaveAttribute("data-context-page", "tiles");
  await page.locator('[data-space-id="m-1.above"]').click();
  await page.locator('[data-action="partition"]').click();
  await expect(context(page)).toHaveAttribute("data-context", "partition");
  await selectSpace(page, "m-2.left");
  await details(page, "doors");
  await page.locator('[data-action="door-single"]').click();
  await expect(context(page)).toHaveAttribute("data-context", "front");
  await expect(page.locator('[data-action="toggle"]')).toBeVisible();
  await details(page, "opening");
  await expect(
    page.getByRole("combobox", { name: "Osadzenie frontu", exact: true }),
  ).toBeVisible();
  await page.locator(".product-back").click();
  await expect(context(page)).toHaveAttribute("data-context-page", "tiles");
  await page.getByRole("button", { name: "Korpus", exact: true }).click();
  await expect(context(page)).toHaveAttribute("data-context", "cabinet");
  await page.getByRole("button", { name: "Wnętrze", exact: true }).click();
  await page
    .locator('[data-part-id="corpus-1/side-left/0"]')
    .click({ position: { x: 2, y: 80 } });
  await expect(context(page)).toHaveAttribute("data-context", "part");
  await expect(page.locator(".studio-live-host .canvas-host")).toHaveAttribute(
    "data-selected-part",
    "corpus-1/side-left/0",
  );
  await expect(page.locator(".product-selected-part")).toBeVisible();
  await expect(
    page.locator(".studio-module-tree, .studio-object-list"),
  ).toHaveCount(0);
  await expect(page.locator(".studio-right .studio-properties")).toHaveCount(0);
  const beforePanel = (await snapshot(page)).document;
  await projectBackground(page);
  await page.locator('[data-action="add-panel"]').click();
  await expect(context(page)).toHaveAttribute("data-context", "part");
  await details(page, "dimensions");
  const panelWidth = page.getByRole("spinbutton", {
    name: "Szerokość",
    exact: true,
  });
  await panelWidth.fill("500");
  await panelWidth.press("Enter");
  expect(
    (
      await page.evaluate(() => window.gptmeble.getSnapshot().project)
    ).objects.find((o) => o.id === "panel-1")?.params.width,
  ).toBe(500);
  await details(page, "more");
  await page.locator(".studio-delete").click();
  await confirmRemoval(page);
  expect((await snapshot(page)).document).toBe(beforePanel);
});

test("removal previews actual panel consequences and an older confirmation cannot overwrite a newer command", async ({
  page,
}) => {
  await enter(page);
  await page.locator('[data-action="shelf"]').click();
  const before = await snapshot(page);
  await page.locator('[data-action="remove"]').click();
  await expect(page.getByRole("dialog")).toContainText("Usuwane formatki: 1");
  expect(await snapshot(page)).toEqual(before);
  await page
    .getByRole("button", { name: "Usuń zaznaczony element", exact: true })
    .click();
  await expect(page.locator("[data-interior-module]")).toHaveCount(0);
  await page.getByRole("button", { name: "Cofnij", exact: true }).click();
  expect((await snapshot(page)).document).toBe(before.document);
  await page.locator('[data-interior-module="m-1"]').click();
  await page.locator('[data-action="remove"]').click();
  await page.evaluate(() =>
    window.gptmeble.execute({
      op: "update_params",
      payload: { id: "corpus-1", params: { width: 1000 } },
    }),
  );
  await page
    .getByRole("button", { name: "Usuń zaznaczony element", exact: true })
    .click();
  await expect(page.locator("[data-interior-module]")).toHaveCount(1);
  await expect(page.getByRole("alert")).toContainText("Projekt zmienił się");
});

test.describe("touch and keyboard alternatives", () => {
  test.use({ hasTouch: true, viewport: { width: 390, height: 844 } });
  test("phone taps, decimal input, settings and reduced motion use existing commands", async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/");
    const tile = page.locator('[data-action="dimensions"]');
    const beforeScroll = await snapshot(page);
    const tileBox = (await tile.boundingBox())!;
    const client = await page.context().newCDPSession(page);
    const touch = {
      x: Math.round(tileBox.x + tileBox.width / 2),
      y: Math.round(tileBox.y + tileBox.height / 2),
      id: 0,
    };
    await client.send("Input.dispatchTouchEvent", {
      type: "touchStart",
      touchPoints: [touch],
    });
    for (let i = 1; i <= 6; i++)
      await client.send("Input.dispatchTouchEvent", {
        type: "touchMove",
        touchPoints: [{ ...touch, y: touch.y - i * 18 }],
      });
    await client.send("Input.dispatchTouchEvent", {
      type: "touchEnd",
      touchPoints: [],
    });
    await expect
      .poll(() => page.locator(".product-library").evaluate((e) => e.scrollTop))
      .toBeGreaterThan(20);
    expect(await snapshot(page)).toEqual(beforeScroll);
    await client.detach();

    expect(
      await tile.evaluate((e) => getComputedStyle(e).transitionDuration),
    ).toBe("0s");
    await tile.tap();
    await expect
      .poll(() => page.locator(".product-library").evaluate((e) => e.scrollTop))
      .toBe(0);
    const width = page.getByRole("spinbutton", {
      name: "Szerokość",
      exact: true,
    });
    await width.fill("812,5");
    await width.press("Enter");
    expect(
      (await page.evaluate(() => window.gptmeble.getSnapshot().project))
        .objects[0].params.width,
    ).toBe(812.5);
    await page.locator(".product-back").tap();
    await page.locator('[data-action="interior"]').tap();
    await page.locator('[data-action="shelf"]').tap();
    await expect(context(page)).toHaveAttribute("data-context", "shelf");
    const before = await snapshot(page);
    await page.getByRole("button", { name: "Ustawienia", exact: true }).tap();
    await expect(
      page.getByRole("button", { name: "Otwórz projekt", exact: true }),
    ).toBeVisible();
    expect(await snapshot(page)).toEqual(before);
    await page.getByRole("button", { name: "Podgląd 3D", exact: true }).tap();
    await expect(
      page.locator(".studio-live-host .canvas-host"),
    ).toHaveAttribute("data-part-count", "6");
    await page.screenshot({
      path: "docs/screenshots/product-ui/phone-3d.png",
      fullPage: true,
    });
  });
});

test("tile drop previews geometry, commits one undo, and cancels invalid, Escape and stale drops", async ({
  page,
}) => {
  await enter(page);
  const before = await snapshot(page);
  await tileDrag(page, "shelf", '[data-space-id="root"]');
  await expect(page.locator(".product-drop-region")).toBeVisible();
  expect(await snapshot(page)).toEqual(before);
  await page.mouse.up();
  await expect(context(page)).toHaveAttribute("data-context", "shelf");
  expect((await snapshot(page)).revision).toBe(1);
  await page.getByRole("button", { name: "Cofnij", exact: true }).click();
  expect((await snapshot(page)).document).toBe(before.document);
  await selectSpace(page, "root");
  const cancelled = await snapshot(page);
  await tileDrag(page, "partition", '[data-space-id="root"]');
  await page.keyboard.press("Escape");
  await page.mouse.up();
  expect(await snapshot(page)).toEqual(cancelled);
  await tileDrag(page, "partition", ".studio-header");
  await page.mouse.up();
  expect(await snapshot(page)).toEqual(cancelled);
  await tileDrag(page, "partition", '[data-space-id="root"]');
  await page.evaluate(() =>
    window.gptmeble.execute({
      op: "update_params",
      payload: { id: "corpus-1", params: { depth: 600 } },
    }),
  );
  await page.mouse.up();
  expect((await snapshot(page)).revision).toBe(cancelled.revision + 1);
  await expect(page.locator("[data-interior-module]")).toHaveCount(0);
  const safe = await snapshot(page);
  for (const distance of [0, 10]) {
    const source = (await page.locator('[data-action="shelf"]').boundingBox())!;
    await page.mouse.move(
      source.x + source.width / 2,
      source.y + source.height / 2,
    );
    await page.mouse.down();
    if (distance)
      await page.mouse.move(
        source.x + source.width / 2 + distance,
        source.y + source.height / 2,
      );
    await page.keyboard.press("Escape");
    await page.mouse.up();
    expect(await snapshot(page)).toEqual(safe);
  }
  await page.locator('[data-action="shelf"]').focus();
  await page.keyboard.press("Enter");
  await expect(page.locator("[data-interior-module]")).toHaveCount(1);
  await page.getByRole("button", { name: "Cofnij", exact: true }).click();
  expect((await snapshot(page)).document).toBe(safe.document);
  await page.getByRole("button", { name: "Wnętrze", exact: true }).click();
  await details(page, "more");
  await expect(context(page)).toHaveAttribute("data-context-page", "more");
});

test("PL/EN changes live without changing selection, camera, geometry, drilling or history", async ({
  page,
}) => {
  await enter(page);
  await page.locator('[data-action="shelf"]').click();
  await details(page, "mounting");
  await expect(page.locator('[data-mount-ready="true"]')).toBeVisible();
  const before = await snapshot(page);
  const mounts = await page.evaluate(() =>
    window.gptmeble.resolveInteriorMounts("corpus-1"),
  );
  const scale = await page
    .locator(".studio-canvas > svg")
    .getAttribute("data-view-scale");
  await page
    .getByRole("combobox", { name: "Język", exact: true })
    .selectOption("en");
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
  await expect(
    page.getByRole("combobox", { name: "Element joint", exact: true }),
  ).toBeVisible();
  await expect(context(page)).toHaveAttribute("data-context", "shelf");
  expect(await snapshot(page)).toEqual(before);
  expect(
    await page.evaluate(() =>
      window.gptmeble.resolveInteriorMounts("corpus-1"),
    ),
  ).toEqual(mounts);
  expect(
    await page.locator(".studio-canvas > svg").getAttribute("data-view-scale"),
  ).toBe(scale);
  await page.getByText("Drilling drawings", { exact: true }).click();
  await expect(page.locator(".studio-joint-svg")).toContainText("NOT APPROVED");
  await page
    .getByRole("combobox", { name: "Language", exact: true })
    .selectOption("pl");
  await expect(page.locator("html")).toHaveAttribute("lang", "pl");
  await page.locator('[data-space-id="m-1.above"]').click();
  await expect
    .poll(() => page.locator(".product-library").evaluate((e) => e.scrollTop))
    .toBe(0);
  expect(await snapshot(page)).toEqual(before);
});

test("panels resize with keyboard, collapse and reopen without a document command", async ({
  page,
}) => {
  await page.goto("/");
  const before = await snapshot(page);
  const contrast = await page
    .locator(".product-tile")
    .first()
    .evaluate((element) => {
      const style = getComputedStyle(element);
      const luminance = (value: string) => {
        const rgb = value
          .match(/[\d.]+/g)!
          .slice(0, 3)
          .map(Number)
          .map((n) => n / 255)
          .map((n) =>
            n <= 0.04045 ? n / 12.92 : ((n + 0.055) / 1.055) ** 2.4,
          );
        return rgb[0] * 0.2126 + rgb[1] * 0.7152 + rgb[2] * 0.0722;
      };
      const foreground = luminance(style.color),
        background = luminance(style.backgroundColor);
      return (
        (Math.max(foreground, background) + 0.05) /
        (Math.min(foreground, background) + 0.05)
      );
    });
  expect(contrast).toBeGreaterThanOrEqual(4.5);
  const resize = page.getByRole("separator");
  await resize.focus();
  await page.keyboard.press("End");
  await expect(resize).toHaveAttribute("aria-valuenow", "400");
  await expect(resize).toHaveCSS("outline-width", "2px");
  await page
    .getByRole("button", { name: "Zwiń panel elementów", exact: true })
    .click();
  await page
    .getByRole("button", { name: "Otwórz panel elementów", exact: true })
    .click();
  await page
    .getByRole("button", { name: "Zwiń podgląd 3D", exact: true })
    .click();
  await page
    .getByRole("button", { name: "Otwórz podgląd 3D", exact: true })
    .click();
  expect(await snapshot(page)).toEqual(before);
});

for (const [name, width, height] of [
  ["desktop", 1920, 1080],
  ["laptop", 1366, 768],
  ["tablet", 1024, 768],
  ["phone", 390, 844],
] as const) {
  test(`responsive ${name}: PL, EN and longer labels retain visible tiles and no page overflow`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height });
    await enter(page);
    await expect(page.locator('[data-action="shelf"]')).toBeVisible();
    if (width > 1180)
      await expect(
        page.locator(".studio-live-host .canvas-host"),
      ).toHaveAttribute("data-part-count", "5");
    await page.screenshot({
      path: `docs/screenshots/product-ui/${name}-pl.png`,
      fullPage: true,
    });
    await page
      .getByRole("combobox", { name: "Język", exact: true })
      .selectOption("en");
    await expect(page.locator('[data-action="shelf"]')).toContainText("Shelf");
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true);
    await page.screenshot({
      path: `docs/screenshots/product-ui/${name}-en.png`,
      fullPage: true,
    });
    await page.goto("/?uiPseudo=1");
    await expect(page.locator(".product-context h1")).toContainText("⟦");
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true);
    await page.screenshot({
      path: test.info().outputPath(`${name}-pseudo.png`),
      fullPage: true,
    });
  });
}
