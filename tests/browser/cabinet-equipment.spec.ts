import { expect, test } from "@playwright/test";
import { readFile } from "node:fs/promises";
import { readFileSync } from "node:fs";
const equipmentProjectExample: {
  schemaVersion: number;
  objects: {
    id: string;
    type: string;
    params: {
      width: number;
      height: number;
      depth: number;
      shelfCount: number;
      doorCount: number;
      gap?: number;
    };
  }[];
  equipment: { cabinetId: string }[];
} = JSON.parse(
  readFileSync(
    new URL("../../examples/cabinet-equipment.v2.json", import.meta.url),
    "utf8",
  ),
);

test("opts in from the main editor, preserves v1 geometry and undoes migration atomically", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto("/?legacy=1");
  await expect(
    page.getByRole("button", { name: "Importuj JSON", exact: true }),
  ).toBeVisible();
  const before = await page.evaluate(() => ({
    json: window.gptmeble.serializeProject(),
    parts: window.gptmeble.query({ op: "get_parts" }),
  }));
  await page
    .getByRole("button", { name: "Wyposażenie i wiercenia", exact: true })
    .click();
  await expect(
    page.getByText("Projekt będzie zapisany jako v2.", { exact: false }),
  ).toBeVisible({ timeout: 15000 });
  await page
    .getByRole("button", { name: "Włącz wyposażenie (projekt v2)" })
    .click();
  await page
    .getByRole("button", { name: "Zastosuj wyposażenie", exact: true })
    .click();
  const panel = page.getByRole("region", { name: "Wyposażenie szafki" });
  await expect(panel).toBeVisible();
  await expect(panel).toContainText("ZM-FCHC090BEO@1");
  await expect(
    page.getByRole("button", { name: "Otwórz fronty" }),
  ).toBeEnabled();
  const parts = await page.evaluate(() =>
    window.gptmeble.query({ op: "get_parts" }),
  );
  expect(parts.ok && before.parts.ok && parts.data).toEqual(
    before.parts.ok && before.parts.data,
  );
  await page.getByRole("button", { name: "Cofnij", exact: true }).click();
  expect(await page.evaluate(() => window.gptmeble.serializeProject())).toBe(
    before.json,
  );
  await page.getByRole("button", { name: "Ponów", exact: true }).click();
  await expect(panel).toBeVisible();
  expect(errors).toEqual([]);
});

test("imports sparse ChatGPT JSON, resolves actual mounting and drawings, saves v2 and restores it", async ({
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
    .fill(JSON.stringify(equipmentProjectExample));
  await page.getByRole("button", { name: "Zastąp projekt" }).click();
  await page
    .getByRole("button", { name: "Wyposażenie i wiercenia", exact: true })
    .click();
  const panel = page.getByRole("region", { name: "Wyposażenie szafki" });
  await expect(panel).toContainText(
    "Brak potwierdzonego automatycznego doboru",
    { timeout: 20000 },
  );
  // Explicit test input for the documented NF17 profile; never an automatic gap change.
  const gap = page.getByRole("spinbutton", {
    name: "Szczelina frontów",
    exact: true,
  });
  await gap.fill("1");
  await gap.press("Tab");
  await expect(panel).toContainText("ZM-DCHCB09-3DBEO@1");
  expect(
    await page.evaluate(async () => {
      const r = await window.gptmeble.resolveEquipment("cabinet");
      if (!r.ok) throw Error();
      return {
        parts: r.data.parts.length,
        ops: r.data.technology.operations.length,
        ready: r.data.productionReady,
      };
    }),
  ).toEqual({ parts: 7, ops: 12, ready: false });
  await panel
    .getByText("Rysunek i operacje wybranej płyty", { exact: false })
    .click();
  const svgDownload = page.waitForEvent("download");
  await panel.getByRole("button", { name: "Pobierz rysunek SVG" }).click();
  const svg = await readFile((await (await svgDownload).path())!, "utf8");
  expect(svg).toContain("<svg");
  expect(svg).toContain("cabinet/door/0");
  const guideDownload = page.waitForEvent("download");
  await panel.getByRole("button", { name: "Pobierz instrukcję AI v2" }).click();
  const guide = await readFile((await (await guideDownload).path())!, "utf8");
  expect(guide).toContain('"schemaVersion": 2');
  expect(guide).toContain("NF15/K");
  await page.getByRole("button", { name: "Otwórz fronty" }).click();
  await expect(
    page.getByRole("button", { name: "Zamknij fronty" }),
  ).toBeVisible();
  await page.waitForTimeout(500);
  await page.screenshot({
    path: test.info().outputPath("main-equipment-open.png"),
    fullPage: true,
  });
  const before = await page.evaluate(() => window.gptmeble.serializeProject());
  await expect
    .poll(() =>
      page.evaluate(() => localStorage.getItem("gptmeble.project.v1")),
    )
    .toBe(JSON.stringify(JSON.parse(before)));
  await page.reload();
  await expect(
    page.getByRole("region", { name: "Wyposażenie szafki" }),
  ).toContainText("ZM-DCHCB09-3DBEO@1");
  expect(await page.evaluate(() => window.gptmeble.serializeProject())).toBe(
    before,
  );
  expect(errors).toEqual([]);
});

test("edits one door override with history and checks the same motion range", async ({
  page,
}) => {
  await page.goto("/?legacy=1");
  await expect(
    page.getByRole("button", { name: "Importuj JSON", exact: true }),
  ).toBeVisible();
  await page.evaluate((example) => {
    const p = structuredClone(example);
    Object.assign(p.objects[0].params, { gap: 1, doorCount: 2, width: 900 });
    const r = window.gptmeble.importText(JSON.stringify(p));
    if (!r.ok) throw Error();
  }, equipmentProjectExample);
  await page
    .getByRole("button", { name: "Wyposażenie i wiercenia", exact: true })
    .click();
  const panel = page.getByRole("region", { name: "Wyposażenie szafki" });
  await panel.getByRole("button", { name: "Drzwi 2", exact: true }).click();
  await panel
    .getByLabel("Uchwyt tych drzwi", { exact: true })
    .selectOption("none");
  await panel
    .getByRole("button", { name: "Zastosuj wyposażenie", exact: true })
    .click();
  expect(
    await page.evaluate(() => {
      const p = window.gptmeble.getSnapshot().project;
      return p.schemaVersion === 2 ? p.equipment[0].doorOverrides : [];
    }),
  ).toEqual([{ partId: "cabinet/door/1", handle: { mode: "none" } }]);
  await page.getByRole("button", { name: "Cofnij", exact: true }).click();
  await expect(
    panel.getByLabel("Uchwyt tych drzwi", { exact: true }),
  ).toHaveValue("inherit");
  await panel.getByText("Kontrola i ograniczenia", { exact: true }).click();
  await panel.getByRole("button", { name: "Sprawdź zakres ruchu" }).click();
  await expect(panel.getByRole("status")).toContainText("Ruch przybliżony");
});

test("exports equipped project v2 through JSON and GLB without losing intent or meter units", async ({
  page,
}) => {
  await page.goto("/?legacy=1");
  await expect(
    page.getByRole("button", { name: "Importuj JSON", exact: true }),
  ).toBeVisible();
  await page.evaluate((example) => {
    example.objects[0].params.gap = 1;
    const r = window.gptmeble.importText(JSON.stringify(example));
    if (!r.ok) throw Error();
  }, structuredClone(equipmentProjectExample));
  const before = await page.evaluate(() => window.gptmeble.serializeProject());
  await page.getByRole("button", { name: "Eksportuj", exact: true }).click();
  const jsonDownload = page.waitForEvent("download");
  await page.getByRole("button", { name: "Projekt JSON · edytowalny" }).click();
  const exported = await readFile((await (await jsonDownload).path())!, "utf8");
  expect(JSON.parse(exported)).toEqual(JSON.parse(before));
  expect(JSON.parse(exported).equipment[0]).toMatchObject({
    cabinetId: "cabinet",
    catalogueVersion: "2.0.0",
  });
  await page.getByRole("button", { name: "Eksportuj", exact: true }).click();
  const glbDownload = page.waitForEvent("download");
  await page.getByRole("button", { name: "Model GLB · metry" }).click();
  const bytes = await readFile((await (await glbDownload).path())!);
  expect(bytes.readUInt32LE(0)).toBe(0x46546c67);
  const gltf: {
    nodes: { name?: string; matrix?: number[]; scale?: number[] }[];
  } = JSON.parse(
    bytes.subarray(20, 20 + bytes.readUInt32LE(12)).toString("utf8"),
  );
  expect(gltf.nodes.some((n) => n.name === "cabinet/door/0")).toBe(true);
  expect(gltf.nodes.some((n) => n.name?.startsWith("cabinet/hardware/"))).toBe(
    true,
  );
  expect(
    gltf.nodes.some(
      (n) =>
        n.scale?.every((v) => v === 0.001) ||
        (n.matrix?.[0] === 0.001 &&
          n.matrix[5] === 0.001 &&
          n.matrix[10] === 0.001),
    ),
  ).toBe(true);
  expect(await page.evaluate(() => window.gptmeble.serializeProject())).toBe(
    before,
  );
});
