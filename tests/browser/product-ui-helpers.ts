import { expect, type Page } from "@playwright/test";
export async function details(page: Page, action: string) {
  const context = page.locator(".product-context");
  if ((await context.getAttribute("data-context-page")) === action) return;
  const back = page.locator(".product-back");
  if (await back.isVisible()) await back.click();
  await page.locator(`.product-tile[data-action="${action}"]`).click();
}
export async function selectSpace(page: Page, id: string) {
  const back = page.locator(".product-back");
  if (await back.isVisible()) await back.click();
  const alternative = page.locator(".product-selection-alternative");
  await alternative.evaluate((e: HTMLDetailsElement) => {
    e.open = true;
  });
  await alternative.locator("select").selectOption(`space:${id}`);
  await expect(page.locator(".product-context")).toHaveAttribute(
    "data-context",
    "space",
  );
}
export async function projectBackground(page: Page) {
  const canvas = page.locator(".studio-canvas > svg");
  await canvas.click({ position: { x: 12, y: 65 } });
  await expect(page.locator(".product-context")).toHaveAttribute(
    "data-context",
    "project",
  );
}
export async function confirmRemoval(page: Page) {
  await page
    .getByRole("button", { name: "Usuń zaznaczony element", exact: true })
    .click();
}

export async function enter(page: Page) {
  await page.goto("/");
  await expect(page.locator(".studio-canvas > svg")).toHaveAttribute(
    "data-view-ready",
    "true",
  );
  await page.locator('[data-action="interior"]').click();
  await expect(page.locator(".product-context")).toHaveAttribute(
    "data-context",
    "space",
  );
}
export async function tileDrag(page: Page, action: string, target: string) {
  const tile = (await page.locator(`[data-action="${action}"]`).boundingBox())!;
  const box = (await page.locator(target).boundingBox())!;
  await page.mouse.move(tile.x + tile.width / 2, tile.y + tile.height / 2);
  await page.mouse.down();
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2, {
    steps: 10,
  });
}
