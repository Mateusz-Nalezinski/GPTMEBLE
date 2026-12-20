import { expect, test } from "@playwright/test";
import { enter, tileDrag, details } from "./product-ui-helpers";
test.use({
  viewport: { width: 1920, height: 1080 },
  video: { mode: "on", size: { width: 1280, height: 720 } },
});
test("records real tile drag, dimensions, English switch and undo", async ({
  page,
}) => {
  test.slow();
  await enter(page);
  await tileDrag(page, "shelf", '[data-space-id="root"]');
  await page.mouse.up();
  await details(page, "move");
  const offset = page.getByRole("spinbutton", {
    name: "Od dołu przestrzeni",
    exact: true,
  });
  await offset.fill("600");
  await offset.press("Enter");
  await page
    .getByRole("combobox", { name: "Język", exact: true })
    .selectOption("en");
  await page.getByRole("button", { name: "Undo", exact: true }).click();
  await expect(page.locator(".studio-live-host .canvas-host")).toHaveAttribute(
    "data-part-count",
    "6",
  );
  await page.screenshot({
    path: "docs/screenshots/product-ui/module-en.png",
    fullPage: true,
  });
  await page.getByRole("button", { name: "Undo", exact: true }).click();
  await expect(page.locator(".product-context")).toHaveAttribute(
    "data-context",
    "cabinet",
  );
  await expect(page.locator(".product-context")).toHaveAttribute(
    "data-context-page",
    "tiles",
  );
  await expect(page.locator(".product-context")).not.toContainText(
    "Element not found",
  );
  await page
    .locator(".product-layers")
    .getByRole("button", { name: "Interior", exact: true })
    .click();
  await details(page, "doors");
  await page.locator('[data-action="door-single"]').click();
  await details(page, "dimensions");
  for (const [label, value] of [
    ["Front set width", "694"],
    ["Front set height", "1694"],
  ]) {
    const field = page.getByRole("spinbutton", { name: label, exact: true });
    await field.fill(value);
    await field.press("Enter");
  }
  await page.getByText("Front offset and fit", { exact: true }).click();
  const offsetY = page.getByRole("spinbutton", {
    name: "Front Y offset",
    exact: true,
  });
  await offsetY.fill("100");
  await offsetY.press("Enter");
  const result = await page.evaluate(() =>
    window.gptmeble.resolveSectionDoors("corpus-1"),
  );
  expect(
    result.ok && result.data.parts.find((p) => p.role === "door"),
  ).toMatchObject({ width: 694, height: 1694, position: [3, 103, 532] });
  await page.locator(".product-back").click();
  await expect(page.locator(".studio-live-host .canvas-host")).toHaveAttribute(
    "data-door-bounds",
    /fronts/,
  );
  await page.screenshot({
    path: "docs/screenshots/product-ui/front-en.png",
    fullPage: true,
  });
  await page
    .getByRole("combobox", { name: "Language", exact: true })
    .selectOption("pl");
  await page.screenshot({
    path: "docs/screenshots/product-ui/front-pl.png",
    fullPage: true,
  });
});
