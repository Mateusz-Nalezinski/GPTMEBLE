import { expect, test } from "@playwright/test";
import { enter, details } from "./product-ui-helpers";

test("the drawer tile chooses a pair, follows depth and keeps the selected opening", async ({
  page,
}, info) => {
  await enter(page);
  await page.locator('[data-action="drawer"]').click();
  const panel = page.getByRole("region", { name: "Dobór prowadnic" });
  const runner = panel.locator("[data-quick-runner]");
  await expect(runner).toHaveAttribute("data-quick-runner", "560F5000B");
  await expect(runner).toContainText("500 mm");
  await panel.getByLabel("Sposób otwierania").selectOption("push");
  await expect(runner).toHaveAttribute("data-quick-runner", "560F5000T");
  const resize = (depth: number) =>
    page.evaluate(
      (depth) =>
        window.gptmeble.execute({ op: "update_params", payload: { id: "corpus-1", params: { depth } } }).ok,
      depth,
    );
  expect(await resize(490)).toBe(true);
  await expect(runner).toHaveAttribute("data-quick-runner", "560F4500T");
  await panel.getByLabel("Rodzaj skrzynki").selectOption("gtv-soft-move");
  await expect(runner).toHaveAttribute("data-quick-runner", "PB-2IN1-3D0SHX18-450-PRO");
  await panel.getByLabel("Rodzaj skrzynki").selectOption("blum-legrabox@1");
  await expect(runner).toHaveAttribute("data-quick-runner", "770M4502S");
  expect(await resize(550)).toBe(true);
  await expect(runner).toHaveAttribute("data-quick-runner", "770M5002S");
  await page.screenshot({ path: info.outputPath("quick-drawer.png") });
  await details(page, "dimensions");
  await expect(page.getByLabel("Długość nominalna zestawu")).toHaveValue("auto");
  await page.getByLabel("Długość nominalna zestawu").selectOption("450");
  await page.locator(".product-back").click();
  await panel.getByLabel("Wariant Blum LEGRABOX").selectOption("K");
  await expect(runner).toContainText("450 mm");
});

test("the door tile chooses the hardware, fits both sides and follows overlay changes", async ({
  page,
}, info) => {
  await enter(page);
  await details(page, "doors");
  await page.locator('[data-action="door-single"]').click();
  const quick = page.getByRole("region", { name: "Dobór okuć frontu" });
  const hinges = quick.locator("[data-quick-hardware]");
  await expect(hinges).toHaveAttribute("data-quick-hardware", "ZM-FCHC090BEO");
  expect(
    await page.evaluate(
      () =>
        window.gptmeble.execute({ op: "update_params", payload: { id: "corpus-1", params: { width: 600 } } })
          .ok,
    ),
  ).toBe(true);
  const weight = quick.getByRole("spinbutton", { name: /Masa całego frontu/ });
  await weight.fill("14");
  await weight.press("Enter");
  await expect(hinges).toContainText("Zawiasy łącznie · 4");
  const quantities = await page.evaluate(async () => {
    const data = await window.gptmeble.resolveSectionDoors("corpus-1");
    if (!data.ok) throw Error("Missing door");
    return [
      data.data.technology.operations.filter((op) => op.kind === "cup").length,
      ...data.data.billOfMaterials.frontSystems[0].components.map((part) => part.quantity),
    ];
  });
  expect(quantities).toEqual([4, 4, 8, 8]);
  await quick.getByLabel("Kierunek otwierania").selectOption("right");
  await quick.getByLabel("Osadzenie frontu").selectOption("inset");
  await expect(hinges).toHaveAttribute("data-quick-hardware", "71B3750");
  await page.locator('[data-action="toggle"]').click();
  await expect
    .poll(() =>
      page.evaluate(() => Object.values(window.gptmeble.getSnapshot().doorAngles).some((n) => n > 0)),
    )
    .toBe(true);
  await expect
    .poll(async () => {
      const data = await page.locator(".studio-live-host .canvas-host").getAttribute("data-door-bounds");
      const [bounds] = Object.values(JSON.parse(data ?? "{}")) as { max: number[] }[];
      return bounds?.max[2] ?? 0;
    })
    .toBeGreaterThan(1);
  await page.screenshot({ path: info.outputPath("quick-hinge.png") });
  await page.getByRole("button", { name: "Cofnij", exact: true }).click();
  await expect(hinges).toHaveAttribute("data-quick-hardware", "ZM-FCHC090BEO");
});

test("HK top uses the two entered masses and only shows a resolved lift SKU", async ({ page }) => {
  await enter(page);
  expect(
    await page.evaluate(
      () =>
        window.gptmeble.execute({
          op: "update_params",
          payload: { id: "corpus-1", params: { width: 600, height: 400, depth: 350 } },
        }).ok,
    ),
  ).toBe(true);
  await details(page, "doors");
  await page.locator('[data-front-variant="lift-up"]').click();
  const panel = page.getByRole("region", { name: "Dobór okuć frontu" });
  await expect(panel).toBeVisible();
  await expect(panel.locator("[data-quick-hardware]")).toHaveCount(0);
  const kg = panel.getByLabel(/Masa całego frontu/);
  await kg.fill("3");
  await kg.press("Enter");
  const handle = panel.getByLabel(/Masa samego uchwytu/);
  await handle.fill("0,2");
  await handle.press("Enter");
  await expect(panel.locator('[data-quick-hardware="22K2500"]')).toContainText("Blum AVENTOS HK");
});
