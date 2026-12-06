import { expect, test } from "@playwright/test";

test("edits thickness, front counts, materials, panel edges and canvas selection", async ({
  page,
}) => {
  await page.goto("/?legacy=1");
  await page
    .getByRole("spinbutton", { name: "Grubość płyty", exact: true })
    .fill("20");
  await page
    .getByRole("spinbutton", { name: "Grubość płyty", exact: true })
    .press("Tab");
  const parts = await page.evaluate(() => {
    const r = window.gptmeble.query({ op: "get_parts" });
    return r.ok ? r.data : [];
  });
  expect(parts.find((p) => p.role === "side-left")?.size).toEqual([
    20, 2100, 377,
  ]);
  await page
    .getByRole("combobox", { name: "Materiał frontów" })
    .selectOption("white");
  expect(
    await page.evaluate(() => {
      const r = window.gptmeble.query({ op: "get_parts" });
      return r.ok
        ? r.data.filter((p) => p.role === "door").map((p) => p.materialId)
        : [];
    }),
  ).toEqual(["white", "white"]);
  for (const [fronts, count] of [
    ["0", "10"],
    ["1", "11"],
    ["2", "12"],
  ]) {
    await page.getByRole("spinbutton", { name: "Liczba frontów" }).fill(fronts);
    await page.getByRole("spinbutton", { name: "Liczba frontów" }).press("Tab");
    await expect(page.getByTestId("part-count")).toHaveText(count);
    if (fronts === "0")
      await expect(
        page.getByRole("button", { name: "Otwórz fronty" }),
      ).toBeDisabled();
  }
  await page.getByRole("spinbutton", { name: "Grubość pleców" }).fill("0");
  await page.getByRole("spinbutton", { name: "Grubość pleców" }).press("Tab");
  await expect(page.getByTestId("part-count")).toHaveText("11");
  await page.getByRole("button", { name: "Dodaj panel" }).click();
  await page.getByText("Okleiny czterech krawędzi", { exact: true }).click();
  await page.getByRole("textbox", { name: "Okleina górna" }).fill("ABS 2 mm");
  await page.getByRole("textbox", { name: "Okleina górna" }).press("Tab");
  expect(
    await page.evaluate(() => {
      const r = window.gptmeble.query({ op: "generate_cutlist" });
      return r.ok ? r.data.at(-1)?.edges.top : "";
    }),
  ).toBe("ABS 2 mm");
  // Fit both objects, then click the cabinet in the scene to verify raycasting selects data IDs.
  await page.getByRole("button", { name: "Przód", exact: true }).click();
  const canvas = page.locator("canvas");
  const rect = (await canvas.boundingBox())!;
  await canvas.click({
    position: { x: rect.width * 0.39, y: rect.height * 0.4 },
  });
  await expect(
    page.getByRole("spinbutton", { name: "Liczba półek" }),
  ).toBeVisible();
});
