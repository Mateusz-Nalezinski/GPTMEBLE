import { expect, test } from "@playwright/test";
import { enter, tileDrag, details } from "./product-ui-helpers";
test.use({
  viewport: { width: 1920, height: 1080 },
  video: { mode: "on", size: { width: 1280, height: 720 } },
});
test("records real tile drag, dimensions, English switch and undo", async ({
  page,
}) => {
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
});
