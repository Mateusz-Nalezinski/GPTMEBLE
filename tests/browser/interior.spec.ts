import { expect, test, type Page } from "@playwright/test";
import { readFile } from "node:fs/promises";
import { readFileSync } from "node:fs";
const equipped = JSON.parse(
  readFileSync(
    new URL("../../examples/cabinet-adjustable.v2.json", import.meta.url),
    "utf8",
  ),
);

const canvas = (page: Page) =>
  page.getByRole("group", { name: "Projekt 2D od frontu", exact: true });
const host = (page: Page) => page.locator(".studio-live-host .canvas-host");
const project = (page: Page) =>
  page.evaluate(() => window.gptmeble.getSnapshot().project);
const open = async (page: Page, id = "corpus-1") => {
  await expect(canvas(page)).toHaveAttribute("data-view-ready", "true");
  await page.locator(`[data-cabinet-id="${id}"]`).click();
  await expect(
    page.getByRole("button", { name: "Dodaj przegrodę", exact: true }),
  ).toBeVisible();
  await expect(canvas(page)).toHaveAttribute("data-view-ready", "true");
};
const addPartition = async (page: Page) => {
  await page
    .getByRole("button", { name: "Dodaj przegrodę", exact: true })
    .click();
  await expect(page.locator('[data-interior-module="m-1"]')).toBeVisible();
};
async function parts(page: Page) {
  return page.evaluate(() => {
    const result = window.gptmeble.query({ op: "get_parts" });
    if (!result.ok) throw Error();
    return result.data;
  });
}
test.beforeEach(async ({ page }) => {
  await page.goto("/");
  await expect(
    page.getByRole("spinbutton", { name: "Szerokość", exact: true }),
  ).toHaveValue("800");
});

test("click enters only that cabinet in both views; returning does not change the document", async ({
  page,
}) => {
  await page.getByRole("button", { name: "Dodaj korpus", exact: true }).click();
  const before = await page.evaluate(() => window.gptmeble.serializeProject());
  const revision = await page.evaluate(
    () => window.gptmeble.getSnapshot().revision,
  );
  await open(page, "corpus-2");
  await expect(page.locator("[data-cabinet-id]")).toHaveCount(1);
  await expect(page.locator('[data-cabinet-id="corpus-2"]')).toBeVisible();
  await expect(page.locator(".studio-breadcrumb strong")).toHaveText(
    "Korpus 2",
  );
  await expect(host(page)).toHaveAttribute("data-part-count", "5");
  expect((await project(page)).objects).toHaveLength(2);
  expect(await page.evaluate(() => window.gptmeble.serializeProject())).toBe(
    before,
  );
  await page
    .locator(".studio-breadcrumb")
    .getByRole("button", { name: "Cały projekt", exact: false })
    .click();
  await expect(page.locator("[data-cabinet-id]")).toHaveCount(2);
  await expect(host(page)).toHaveAttribute("data-part-count", "10");
  expect(
    await page.evaluate(() => window.gptmeble.getSnapshot().revision),
  ).toBe(revision);
});

test("adds nested shelves and partitions only to the opened cabinet, then resizes the same geometry", async ({
  page,
}) => {
  await page.getByRole("button", { name: "Dodaj korpus", exact: true }).click();
  await page.evaluate(() =>
    window.gptmeble.execute({
      op: "set_transform",
      payload: { id: "corpus-2", position: [1000, 200, 75], rotationYDeg: 0 },
    }),
  );
  const first = (await project(page)).objects[0];
  await open(page, "corpus-2");
  await addPartition(page);
  await expect(page.locator("[data-space-id]")).toHaveCount(2);
  const actualPartition = page.locator(
    '[data-part-id="corpus-2/interior/m-1"]',
  );
  const hitPartition = page.locator(
    '[data-interior-module="m-1"] .studio-module-outline',
  );
  // Compare SVG geometry; the selected outline intentionally has a thicker stroke.
  for (const axis of ["x", "y"] as const)
    expect(Number(await hitPartition.getAttribute(axis))).toBeCloseTo(
      Number(await actualPartition.getAttribute(axis)),
      5,
    );
  const owner = (await page
    .locator('[data-cabinet-id="corpus-2"]')
    .boundingBox())!;
  const space = (await page
    .locator('[data-space-id="m-1.left"]')
    .boundingBox())!;
  expect(space.x).toBeGreaterThan(owner.x);
  expect(space.x + space.width).toBeLessThan(owner.x + owner.width);
  await page.locator('[data-space-id="m-1.left"]').click();
  await page.getByRole("button", { name: "Dodaj półkę", exact: true }).click();
  await expect(page.locator("[data-space-id]")).toHaveCount(3);
  await expect(host(page)).toHaveAttribute("data-part-count", "7");
  const before = await parts(page);
  expect(before.find((b) => b.id === "corpus-2/interior/m-2")).toMatchObject({
    position: [18, 891, 3],
    size: [373, 18, 547],
  });
  expect((await project(page)).objects[0]).toEqual(first);
  await page
    .locator(".studio-module-tree")
    .getByRole("button", { name: "Wymiary korpusu", exact: false })
    .click();
  const width = page.getByRole("spinbutton", {
    name: "Szerokość",
    exact: true,
  });
  await width.fill("1000");
  await width.press("Enter");
  const after = await parts(page);
  expect((await project(page)).objects[1].position).toEqual([1000, 200, 75]);
  expect(after.map((b) => b.id)).toEqual(before.map((b) => b.id));
  expect(after.find((b) => b.id === "corpus-2/interior/m-2")?.width).toBe(473);
  await expect(host(page)).toHaveAttribute(
    "data-model-size",
    JSON.stringify([1000, 1800, 550]),
  );
  await page.screenshot({
    path: test.info().outputPath("cabinet-workspace.png"),
    fullPage: true,
  });
});

test("module dragging previews, cancels and commits one undo step while invalid moves keep the layout", async ({
  page,
}) => {
  await open(page);
  await page.getByRole("button", { name: "Dodaj półkę", exact: true }).click();
  const before = await page.evaluate(() => window.gptmeble.serializeProject());
  const revision = await page.evaluate(
    () => window.gptmeble.getSnapshot().revision,
  );
  const drag = async (dy: number) => {
    const box = (await page
      .locator('[data-interior-module="m-1"]')
      .boundingBox())!;
    const scale = Number(await canvas(page).getAttribute("data-view-scale"));
    await page.keyboard.down("Alt");
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
    await page.mouse.down();
    await page.mouse.move(
      box.x + box.width / 2,
      box.y + box.height / 2 - dy * scale,
      { steps: 10 },
    );
  };
  await drag(100);
  await expect(
    page.getByRole("spinbutton", { name: "Od dołu przestrzeni", exact: true }),
  ).toHaveValue("973");
  expect(await page.evaluate(() => window.gptmeble.serializeProject())).toBe(
    before,
  );
  await page.keyboard.press("Escape");
  await page.mouse.up();
  await page.keyboard.up("Alt");
  await expect(
    page.getByRole("spinbutton", { name: "Od dołu przestrzeni", exact: true }),
  ).toHaveValue("873");
  await drag(100);
  await page.mouse.up();
  await page.keyboard.up("Alt");
  expect(
    await page.evaluate(() => window.gptmeble.getSnapshot().revision),
  ).toBe(revision + 1);
  expect((await parts(page)).find((p) => p.role === "shelf")?.position[1]).toBe(
    991,
  );
  await page.getByRole("button", { name: "Cofnij", exact: true }).click();
  expect(await page.evaluate(() => window.gptmeble.serializeProject())).toBe(
    before,
  );
  await drag(2000);
  await page.mouse.up();
  await page.keyboard.up("Alt");
  await expect(page.getByRole("alert")).toBeVisible();
  expect(await page.evaluate(() => window.gptmeble.serializeProject())).toBe(
    before,
  );
});

test("module numeric editing, material inheritance, keyboard and safe removal use the command history", async ({
  page,
}) => {
  await open(page);
  await addPartition(page);
  const offset = page.getByRole("spinbutton", {
    name: "Od lewej przestrzeni",
    exact: true,
  });
  await offset.fill("300");
  await offset.press("Enter");
  expect(
    (await parts(page)).find((p) => p.role === "partition")?.position[0],
  ).toBe(318);
  await page.locator('[data-interior-module="m-1"]').focus();
  await page.keyboard.press("Shift+ArrowRight");
  expect(
    (await parts(page)).find((p) => p.role === "partition")?.position[0],
  ).toBe(328);
  await page.getByText("Materiał modułu", { exact: true }).first().click();
  await page
    .getByRole("combobox", { name: "Materiał modułu", exact: true })
    .selectOption("oak");
  expect(
    (await parts(page)).find((p) => p.role === "partition")?.materialId,
  ).toBe("oak");
  await page.locator('[data-space-id="m-1.left"]').click();
  await page.getByRole("button", { name: "Dodaj półkę", exact: true }).click();
  await page
    .locator(".studio-module-tree")
    .getByRole("button", { name: "Przegroda 1", exact: false })
    .click();
  await expect(
    page.getByRole("button", { name: "Usuń moduł", exact: true }),
  ).toBeDisabled();
  await page
    .locator(".studio-module-tree")
    .getByRole("button", { name: "Półka 2", exact: false })
    .click();
  await page.getByRole("button", { name: "Usuń moduł", exact: true }).click();
  await expect(page.locator("[data-interior-module]")).toHaveCount(1);
  await page.getByRole("button", { name: "Cofnij", exact: true }).click();
  await expect(page.locator('[data-interior-module="m-2"]')).toBeVisible();
});

test("download and reload preserve the full project while editing one cabinet", async ({
  page,
}) => {
  await page.getByRole("button", { name: "Dodaj korpus", exact: true }).click();
  await open(page, "corpus-2");
  await addPartition(page);
  const download = page.waitForEvent("download");
  await page
    .getByRole("button", { name: "Pobierz projekt", exact: true })
    .click();
  const saved = JSON.parse(
    await readFile((await (await download).path())!, "utf8"),
  );
  expect(saved.schemaVersion).toBe(3);
  expect(saved.objects).toHaveLength(2);
  expect(saved.layouts[0].cabinetId).toBe("corpus-2");
  await page.reload();
  await expect(page.locator("[data-cabinet-id]")).toHaveCount(2);
  await open(page, "corpus-2");
  await expect(page.locator('[data-interior-module="m-1"]')).toBeVisible();
  await expect(host(page)).toHaveAttribute("data-part-count", "6");
});

test("owner removal and undo cannot leave a detached cabinet workspace", async ({
  page,
}) => {
  await page.getByRole("button", { name: "Dodaj korpus", exact: true }).click();
  await open(page, "corpus-2");
  await addPartition(page);
  await page.evaluate(() =>
    window.gptmeble.execute({
      op: "remove_object",
      payload: { id: "corpus-2" },
    }),
  );
  await expect(
    page.getByRole("button", { name: "Dodaj korpus", exact: true }),
  ).toBeVisible();
  await expect(page.locator("[data-cabinet-id]")).toHaveCount(1);
  await page.getByRole("button", { name: "Cofnij", exact: true }).click();
  await expect(page.locator('[data-interior-module="m-1"]')).toBeVisible();
});

test("phone opens a cabinet, adds modules and returns to the complete project", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.getByRole("button", { name: "Dodaj korpus", exact: true }).click();
  await open(page, "corpus-2");
  await addPartition(page);
  await page.locator('[data-space-id="m-1.left"]').click();
  await page.getByRole("button", { name: "Dodaj półkę", exact: true }).click();
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
  await page.screenshot({
    path: test.info().outputPath("cabinet-mobile.png"),
    fullPage: true,
  });
  await page
    .locator(".studio-breadcrumb")
    .getByRole("button", { name: "Cały projekt", exact: false })
    .click();
  await expect(page.locator("[data-cabinet-id]")).toHaveCount(2);
});

test("an equipped legacy cabinet opens without inventing compatible module fittings", async ({
  page,
}) => {
  await page.evaluate(
    (p) => window.gptmeble.importText(JSON.stringify(p)),
    equipped,
  );
  const before = await page.evaluate(() => window.gptmeble.serializeProject());
  await open(page, "cabinet");
  await expect(
    page.getByRole("button", { name: "Dodaj półkę", exact: true }),
  ).toBeDisabled();
  await expect(
    page.getByRole("button", { name: "Dodaj przegrodę", exact: true }),
  ).toBeDisabled();
  await expect(page.locator(".studio-module-hint").first()).toContainText(
    "wyposażenie montażowe",
  );
  expect(await page.evaluate(() => window.gptmeble.serializeProject())).toBe(
    before,
  );
  expect(
    await page.evaluate(() => window.gptmeble.resolveLayout("cabinet").ok),
  ).toBe(false);
});
