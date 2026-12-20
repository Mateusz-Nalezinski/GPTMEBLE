import { expect, test } from "@playwright/test";
import { readFile } from "node:fs/promises";
import { readFileSync } from "node:fs";
import { Box3, Vector3 } from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import type { Project } from "../../src/domain/schema";
const example = JSON.parse(
  readFileSync(new URL("../../examples/cabinet.json", import.meta.url), "utf8"),
) as Project;

test.beforeEach(async ({ page }) => {
  await page.goto("/?legacy=1");
  await expect(
    page.getByRole("spinbutton", { name: "Szerokość", exact: true }),
  ).toHaveValue("900");
});

test("edits real geometry, cutlist and history; doors preserve production data", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  const width = page.getByRole("spinbutton", {
    name: "Szerokość",
    exact: true,
  });
  await width.fill("1000");
  await width.press("Tab");
  expect(
    await page.evaluate(
      () => window.gptmeble.getSnapshot().project.objects[0].params.width,
    ),
  ).toBe(1000);
  await page.getByRole("button", { name: /Lista formatek/ }).click();
  await expect(
    page.getByRole("row").filter({ hasText: "Front 1" }),
  ).toContainText("495.5");
  await page.getByRole("button", { name: "Zamknij okno" }).click();
  const shelves = page.getByRole("spinbutton", { name: "Liczba półek" });
  await shelves.fill("3");
  await shelves.press("Tab");
  await expect(page.getByTestId("part-count")).toHaveText("10");
  await page.getByRole("button", { name: "Cofnij", exact: true }).click();
  await expect(shelves).toHaveValue("5");
  await page.getByRole("button", { name: "Ponów", exact: true }).click();
  await expect(shelves).toHaveValue("3");
  const before = await page.evaluate(() => window.gptmeble.serializeProject());
  await page.getByRole("button", { name: "Otwórz fronty" }).click();
  await expect(
    page.getByRole("button", { name: "Zamknij fronty" }),
  ).toBeVisible();
  expect(await page.evaluate(() => window.gptmeble.serializeProject())).toBe(
    before,
  );
  await page.waitForTimeout(800);
  await page.screenshot({
    path: test.info().outputPath("workspace-open.png"),
    fullPage: true,
  });
  expect(errors).toEqual([]);
});

test("previews invalid input without losing state and round-trips JSON through a file", async ({
  page,
}) => {
  const before = await page.evaluate(() => window.gptmeble.serializeProject());
  await page.getByRole("button", { name: "Importuj JSON" }).click();
  const input = page.getByRole("textbox", { name: "JSON projektu" });
  await input.fill('{"schemaVersion":2}');
  await expect(
    page.getByRole("button", { name: "Zastąp projekt" }),
  ).toBeDisabled();
  await expect(page.getByRole("dialog").getByRole("alert")).toBeVisible();
  expect(await page.evaluate(() => window.gptmeble.serializeProject())).toBe(
    before,
  );
  const changed = structuredClone(example);
  changed.objects[0].params.width = 1000;
  changed.assumptions = ["Szerokość potwierdzona przez użytkownika."];
  await input.fill("```json\n" + JSON.stringify(changed) + "\n```");
  await expect(page.getByRole("dialog")).toContainText(
    "Szerokość potwierdzona",
  );
  await page.getByRole("button", { name: "Zastąp projekt" }).click();
  await expect(
    page.getByRole("spinbutton", { name: "Szerokość", exact: true }),
  ).toHaveValue("1000");
  await page.getByRole("button", { name: "Eksportuj", exact: true }).click();
  const downloadWait = page.waitForEvent("download");
  await page.getByRole("button", { name: "Projekt JSON · edytowalny" }).click();
  const download = await downloadWait;
  const path = test.info().outputPath("roundtrip.json");
  await download.saveAs(path);
  expect(JSON.parse(await readFile(path, "utf8"))).toEqual(changed);
  await page.getByRole("button", { name: "Importuj JSON" }).click();
  await page
    .getByRole("dialog")
    .locator("input[type=file]")
    .setInputFiles(path);
  await expect(
    page.getByRole("button", { name: "Zastąp projekt" }),
  ).toBeEnabled();
  await page.getByRole("button", { name: "Zastąp projekt" }).click();
  expect(
    await page.evaluate(() => JSON.parse(window.gptmeble.serializeProject())),
  ).toEqual(changed);
});

test("persists custom presets, restores local projects and supports object operations", async ({
  page,
}) => {
  page.once("dialog", (dialog) => dialog.accept("Moja szafa"));
  await page
    .getByRole("button", { name: "+ Zapisz jako preset", exact: true })
    .click();
  await page
    .getByRole("spinbutton", { name: "Szerokość", exact: true })
    .fill("1100");
  await page
    .getByRole("spinbutton", { name: "Szerokość", exact: true })
    .press("Tab");
  await page.getByRole("button", { name: "Zapisz lokalnie" }).click();
  await page.reload();
  await expect(
    page.getByRole("spinbutton", { name: "Szerokość", exact: true }),
  ).toHaveValue("1100");
  await page.getByRole("button", { name: "+ Moja szafa", exact: true }).click();
  await expect(page.getByTestId("part-count")).toHaveText("24");
  await expect(
    page.getByRole("spinbutton", { name: "Szerokość", exact: true }),
  ).toHaveValue("900");
  await page.getByRole("button", { name: "Duplikuj", exact: true }).click();
  await expect(page.getByTestId("part-count")).toHaveText("36");
  await page.getByRole("button", { name: "Usuń", exact: true }).click();
  await expect(page.getByTestId("part-count")).toHaveText("24");
  await page.getByRole("button", { name: "Dodaj panel" }).click();
  await expect(page.getByTestId("part-count")).toHaveText("25");
  await page
    .getByRole("combobox", { name: "Kierunek słojów" })
    .selectOption("width");
  await page.getByText("Położenie i obrót", { exact: true }).click();
  await page
    .getByRole("spinbutton", { name: "Obrót Y", exact: true })
    .fill("90");
  await page
    .getByRole("spinbutton", { name: "Obrót Y", exact: true })
    .press("Tab");
  expect(
    await page.evaluate(
      () => window.gptmeble.getSnapshot().project.objects.at(-1)?.rotationYDeg,
    ),
  ).toBe(90);
});

test("exports GLB in meters with closed fronts and CSV nominal cutlist", async ({
  page,
}) => {
  await page.getByRole("button", { name: "Otwórz fronty" }).click();
  const result = await page.evaluate(async () => {
    const r = await window.gptmeble.query({
      op: "export_model",
      payload: { format: "glb" },
    });
    if (!r.ok) throw new Error(JSON.stringify(r));
    return [...new Uint8Array(await r.data.arrayBuffer())];
  });
  const gltf = await new GLTFLoader().parseAsync(
    new Uint8Array(result).buffer,
    "",
  );
  const size = new Box3().setFromObject(gltf.scene).getSize(new Vector3());
  expect(size.x).toBeCloseTo(0.9);
  expect(size.y).toBeCloseTo(2.1);
  expect(size.z).toBeCloseTo(0.4);
  await page.getByRole("button", { name: "Eksportuj", exact: true }).click();
  const downloadWait = page.waitForEvent("download");
  await page.getByRole("button", { name: "Formatki CSV · mm" }).click();
  const download = await downloadWait;
  const path = test.info().outputPath("formatki.csv");
  await download.saveAs(path);
  const csv = await readFile(path, "utf8");
  expect(csv).toContain("445.5");
  expect(csv.split("\r\n")).toHaveLength(13);
});

test("copies a complete AI instruction without network calls", async ({
  page,
  context,
}) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  const remote: string[] = [];
  const localOrigin = new URL(page.url()).origin;
  page.on("request", (request) => {
    if (
      !request.url().startsWith(`${localOrigin}/`) &&
      !request.url().startsWith("data:")
    )
      remote.push(request.url());
  });
  await page.reload();
  await expect(page.getByTestId("part-count")).toHaveText("12");
  await page.getByRole("button", { name: "Instrukcja dla ChatGPT" }).click();
  const prompt = await page.evaluate(() => navigator.clipboard.readText());
  expect(prompt).toContain("draft/2020-12");
  expect(prompt).toContain("cabinet.basic");
  expect(prompt).toContain("panel.rect");
  expect(prompt).toContain("POPRAWNY PRZYKŁAD");
  expect(remote).toEqual([]);
});

test("shows a WebGL fallback while data operations remain available", async ({
  page,
}) => {
  await page.addInitScript(() => {
    const original = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (
      this: HTMLCanvasElement,
      ...args: Parameters<typeof original>
    ) {
      if (String(args[0]).includes("webgl")) return null;
      return Reflect.apply(original, this, args);
    } as typeof original;
  });
  await page.reload();
  await expect(page.getByText("Widok 3D jest niedostępny")).toBeVisible();
  await page
    .getByRole("spinbutton", { name: "Szerokość", exact: true })
    .fill("1000");
  await page
    .getByRole("spinbutton", { name: "Szerokość", exact: true })
    .press("Tab");
  expect(
    await page.evaluate(
      () => window.gptmeble.getSnapshot().project.objects[0].params.width,
    ),
  ).toBe(1000);
});

test("supports a mobile viewport without horizontal overflow", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await expect(
    page.getByRole("button", { name: "Dodaj szafkę" }),
  ).toBeVisible();
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth,
    ),
  ).toBe(true);
  await page.screenshot({
    path: test.info().outputPath("mobile.png"),
    fullPage: true,
  });
});
