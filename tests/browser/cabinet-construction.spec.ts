import { expect, test } from "@playwright/test";
import { readFileSync } from "node:fs";
const project = JSON.parse(
  readFileSync(
    new URL("../../examples/cabinet-adjustable.v2.json", import.meta.url),
    "utf8",
  ),
);

test("main editor previews shelf and connector consequences, cancellation and undo keep complete intent", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto("/?legacy=1");
  await expect(
    page.getByRole("button", { name: "Importuj JSON", exact: true }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Importuj JSON" }).click();
  await page
    .getByRole("textbox", { name: "JSON projektu" })
    .fill(JSON.stringify(project));
  await page.getByRole("button", { name: "Zastąp projekt" }).click();
  await page
    .getByRole("button", { name: "Wyposażenie i wiercenia", exact: true })
    .click();
  const panel = page.getByRole("region", { name: "Wyposażenie szafki" });
  await expect(panel).toContainText("ZM-FCHC090BEO@1");
  const before = await page.evaluate(() => window.gptmeble.serializeProject());
  await panel.getByLabel("Rodzaj półek", { exact: true }).selectOption("fixed");
  const preview = page.getByRole("region", { name: "Podgląd konsekwencji" });
  await expect(preview).toContainText("Formatki ze zmianą wymiarów: 1");
  expect(await page.evaluate(() => window.gptmeble.serializeProject())).toBe(
    before,
  );
  await preview
    .getByRole("button", { name: "Anuluj zmianę wyposażenia" })
    .click();
  expect(await page.evaluate(() => window.gptmeble.serializeProject())).toBe(
    before,
  );
  await panel.getByLabel("Rodzaj półek", { exact: true }).selectOption("fixed");
  await preview
    .getByRole("button", { name: "Zastosuj wyposażenie", exact: true })
    .click();
  const summary = await page.evaluate(async () => {
    const r = await window.gptmeble.resolveEquipment("cabinet");
    if (!r.ok) throw Error();
    return {
      width: r.data.parts.find((p) => p.role === "shelf")!.width,
      supports:
        r.data.billOfMaterials.hardware.find(
          (h) => h.product.sku === "MR-TDL011-01",
        )?.instances ?? 0,
      joints: r.data.technology.plan.mounts.filter((m) => m.kind === "joint")
        .length,
    };
  });
  expect(summary).toEqual({ width: 564, supports: 0, joints: 6 });
  await page.getByRole("button", { name: "Cofnij", exact: true }).click();
  expect(await page.evaluate(() => window.gptmeble.serializeProject())).toBe(
    before,
  );
  await panel.getByRole("button", { name: "Półka 1", exact: true }).click();
  await expect(panel).toContainText("4 × MR-TDL011-01@2");
  await panel.getByRole("button", { name: "Korpus", exact: true }).click();
  await panel
    .getByText("Rysunek i operacje wybranej płyty", { exact: false })
    .click();
  await expect(
    panel.getByRole("img", { name: "Rysunek wierceń:", exact: false }),
  ).toBeVisible();
  expect(errors).toEqual([]);
  await page.screenshot({
    path: test.info().outputPath("cabinet-core-drawing.png"),
    fullPage: true,
  });
});

test("stale preview cannot replace a more recent project edit", async ({
  page,
}) => {
  await page.goto("/?legacy=1");
  await expect(
    page.getByRole("button", { name: "Importuj JSON", exact: true }),
  ).toBeVisible();
  await page.evaluate((p) => {
    const r = window.gptmeble.importText(JSON.stringify(p));
    if (!r.ok) throw Error();
  }, project);
  await page
    .getByRole("button", { name: "Wyposażenie i wiercenia", exact: true })
    .click();
  await page.getByLabel("Rodzaj półek", { exact: true }).selectOption("fixed");
  const preview = page.getByRole("region", { name: "Podgląd konsekwencji" });
  await expect(preview).toBeVisible();
  await page.evaluate(() =>
    window.gptmeble.execute({
      op: "update_params",
      payload: { id: "cabinet", params: { width: 700 } },
    }),
  );
  await expect(
    preview.getByRole("button", { name: "Zastosuj wyposażenie", exact: true }),
  ).toBeDisabled();
  await expect(preview).toContainText("Projekt zmienił się");
});

test("manual unsupported support is retained with a reason; consumer guide downloads without backend", async ({
  page,
}) => {
  await page.goto("/?legacy=1");
  await expect(
    page.getByRole("button", { name: "Importuj JSON", exact: true }),
  ).toBeVisible();
  await page.evaluate((p) => {
    p.equipment[0].shelves.support = {
      mode: "manual",
      product: { manufacturer: "GTV", sku: "MR-TDL011-01", version: 1 },
    };
    const r = window.gptmeble.importText(JSON.stringify(p));
    if (!r.ok) throw Error();
  }, structuredClone(project));
  await page
    .getByRole("button", { name: "Wyposażenie i wiercenia", exact: true })
    .click();
  const panel = page.getByRole("region", { name: "Wyposażenie szafki" });
  await panel.getByRole("button", { name: "Półka 1", exact: true }).click();
  await expect(panel).toContainText("Nieznana wysokość styku");
  const download = page.waitForEvent("download");
  await panel
    .getByRole("button", { name: "Quick Start dla ChatGPT", exact: true })
    .click();
  expect((await download).suggestedFilename()).toBe("GPTMEBLE-Quick-Start.md");
  expect(
    await page.evaluate(
      () =>
        JSON.parse(window.gptmeble.serializeProject()).equipment[0].shelves
          .support.product.version,
    ),
  ).toBe(1);
});
