import { enter, details } from "./product-ui-helpers";
import { test, expect } from "@playwright/test";
import { readFile, mkdir } from "node:fs/promises";
import { join } from "node:path";
import {
  hingeDefinition,
  syntheticDefinition,
} from "../../src/hardware/authoring/examples";
const url = "/?hardwareLab=1&authoring=1";
const out = "docs/screenshots/hardware-authoring";
test.beforeAll(async () => {
  await mkdir(out, { recursive: true });
});
test("runtime new SKU import is atomic, local versions conflict, errors and standalone contract download", async ({
  page,
}) => {
  await page.goto(url);
  await expect(page.locator(".authoring-canvas canvas")).toBeVisible({ timeout: 20000 });
  const d = syntheticDefinition("handle.bar");
  d.product.manufacturer = "USER";
  d.product.sku = "RUNTIME-HANDLE-TEST";
  const input = page.getByRole("textbox", { name: "Definicja okucia JSON" });
  await input.fill(JSON.stringify(d));
  await page.getByRole("button", { name: "Sprawdź JSON", exact: true }).click();
  await expect(
    page.getByRole("status").filter({ hasText: "Poprawna definicja" }),
  ).toContainText(d.product.sku);
  const count = await page
    .locator(".authoring-canvas")
    .getAttribute("data-hardware-solids");
  await page
    .getByRole("button", { name: "Zatwierdź do lokalnej biblioteki" })
    .click();
  await expect(
    page.getByRole("status").filter({ hasText: "Definicja zapisana" }),
  ).toBeVisible();
  d.notes.push("changed same version");
  await input.fill(JSON.stringify(d));
  await page.getByRole("button", { name: "Sprawdź JSON", exact: true }).click();
  await page
    .getByRole("button", { name: "Zatwierdź do lokalnej biblioteki" })
    .click();
  await expect(page.getByRole("alert")).toContainText("CONFLICT");
  await input.fill('{"authoringVersion":99}');
  await page.getByRole("button", { name: "Sprawdź JSON", exact: true }).click();
  await expect(page.getByRole("alert")).toContainText("authoringVersion");
  expect(
    await page
      .locator(".authoring-canvas")
      .getAttribute("data-hardware-solids"),
  ).toBe(count);
  const report = page.waitForEvent("download");
  await page.getByRole("button", { name: "Pobierz raport błędów" }).click();
  const reportFile = await report;
  const errors = JSON.parse(await readFile((await reportFile.path())!, "utf8"));
  expect(
    errors.issues.some((i: { path: string }) => i.path === "authoringVersion"),
  ).toBe(true);
  expect(reportFile.suggestedFilename()).toBe("hardware-errors.json");
  const download = page.waitForEvent("download");
  await page
    .getByRole("button", { name: "Pobierz instrukcję dla ChatGPT" })
    .click();
  const file = await download;
  const content = await readFile((await file.path())!, "utf8");
  expect(content).toContain('"authoringVersion"');
  expect(content).toContain("Rzeczywisty JSON Schema");
  expect(file.suggestedFilename()).toBe("HARDWARE_AI_CONTRACT.md");
  await page.getByLabel("Język", { exact: true }).selectOption("en");
  await expect(
    page.getByRole("heading", { name: "Hardware authoring" }),
  ).toBeVisible();
  await expect(
    page.getByRole("button", { name: "Validate JSON" }),
  ).toBeVisible();
  await page.screenshot({
    path: join(out, "runtime-import-en.png"),
    fullPage: true,
  });
});
test("hinge closed/open, proxies, orthographic views, exploded presentation and real drawings", async ({
  page,
}) => {
  await page.goto(url);
  await expect(page.locator(".authoring-canvas")).toHaveAttribute(
    "data-hardware-solids",
    /^[1-9]/,
    { timeout: 20000 },
  );
  await page
    .getByRole("checkbox", { name: "Przed adapterem authoring" })
    .check();
  await page.getByRole("button", { name: "Zbliżenie okucia" }).click();
  await page.screenshot({
    path: join(out, "hinge-before.png"),
    fullPage: true,
  });
  await page
    .getByRole("checkbox", { name: "Przed adapterem authoring" })
    .uncheck();
  await page.getByRole("button", { name: "Zbliżenie okucia" }).click();
  const closed = JSON.parse(
    (await page
      .locator(".authoring-canvas")
      .getAttribute("data-hardware-pose"))!,
  );
  expect(
    closed.filter((v: { id: string }) => v.id.includes("/fastener/head")),
  ).toHaveLength(4);
  await page.screenshot({
    path: join(out, "hinge-closed.png"),
    fullPage: true,
  });
  await page
    .locator(".authoring-canvas")
    .screenshot({ path: join(out, "hinge-closed-detail.png") });
  await page.getByRole("slider", { name: "Postęp ruchu" }).fill("100");
  await expect(page.locator("output")).toHaveText("100%");
  const opened = JSON.parse(
    (await page
      .locator(".authoring-canvas")
      .getAttribute("data-hardware-pose"))!,
  );
  expect(
    opened.find((v: { id: string }) => v.id.endsWith("/cup-shell")).origin,
  ).not.toEqual(
    closed.find((v: { id: string }) => v.id.endsWith("/cup-shell")).origin,
  );
  expect(
    opened.find((v: { id: string }) => v.id.endsWith("/mounting-plate")).origin,
  ).toEqual(
    closed.find((v: { id: string }) => v.id.endsWith("/mounting-plate")).origin,
  );
  await page.screenshot({ path: join(out, "hinge-open.png"), fullPage: true });
  await page
    .locator(".authoring-canvas")
    .screenshot({ path: join(out, "hinge-open-detail.png") });
  await page
    .getByRole("checkbox", { name: "Widok rozstrzelony (poglądowy)" })
    .check();
  await page.getByRole("button", { name: "Dopasuj", exact: true }).click();
  await page.screenshot({
    path: join(out, "hinge-exploded.png"),
    fullPage: true,
  });
  await page
    .getByRole("checkbox", { name: "Widok rozstrzelony (poglądowy)" })
    .uncheck();
  for (const name of ["Front", "Bok", "Góra"])
    await page.getByRole("button", { name, exact: true }).click();
  const drawing = page.getByTestId("authoring-drawing");
  await expect(drawing.locator("svg")).toBeVisible();
  const select = page.locator(".authoring-drawings select");
  const options = await select
    .locator("option")
    .evaluateAll((es) => es.map((e) => (e as HTMLOptionElement).value));
  expect(options).toHaveLength(2);
  for (let i = 0; i < options.length; i++) {
    await select.selectOption(options[i]);
    await drawing.screenshot({ path: join(out, "drawing-" + i + ".png") });
    const download = page.waitForEvent("download");
    await page.getByRole("button", { name: "Pobierz Drawing JSON" }).click();
    const data = JSON.parse(
      await readFile((await (await download).path())!, "utf8"),
    );
    expect(data.partId).toBe(options[i]);
    expect(data.views).toHaveLength(6);
  }
  await page.getByRole("button", { name: "Prowadnica — syntetyczna" }).click();
  await page.getByRole("slider", { name: "Postęp ruchu" }).fill("100");
  await page.screenshot({ path: join(out, "slide-open.png"), fullPage: true });
  await page.getByRole("button", { name: "Uchwyt — syntetyczny" }).click();
  await page.getByRole("button", { name: "Zbliżenie okucia" }).click();
  await page.screenshot({ path: join(out, "handle.png"), fullPage: true });
});
test("Lab -> exact project binding -> Studio motion -> export -> clean browser restore without local catalogue", async ({
  page,
  browser,
}) => {
  await enter(page);
  await details(page, "doors");
  await page.locator('[data-action="door-single"]').click();
  await expect
    .poll(() =>
      page.evaluate(() => localStorage.getItem("gptmeble.project.v1") ?? ""),
    )
    .toContain('"fronts":[{');
  await page.goto(url);
  await expect(page.locator(".authoring-canvas canvas")).toBeVisible({ timeout: 20000 });
  const definition = hingeDefinition();
  definition.product.sku = "RUNTIME-FCHC-CLONE";
  definition.product.manufacturer = "TEST";
  definition.notes.push(
    "Synthetic identity, source-backed dimensions; not a sale SKU",
  );
  await page
    .getByRole("textbox", { name: "Definicja okucia JSON" })
    .fill(JSON.stringify(definition));
  await page.getByRole("button", { name: "Sprawdź JSON", exact: true }).click();
  await page
    .getByRole("button", { name: "Zatwierdź do lokalnej biblioteki" })
    .click();
  await page
    .getByRole("button", { name: "Sprawdź montaż w projekcie" })
    .click();
  await expect(
    page.getByRole("button", { name: "Zastosuj do projektu" }),
  ).toBeEnabled();
  await page.getByRole("button", { name: "Zastosuj do projektu" }).click();
  const saved = await page.evaluate(() => window.gptmeble.serializeProject());
  const envelope = JSON.parse(saved);
  expect(envelope.hardware.definitions[0].product.sku).toBe(
    definition.product.sku,
  );
  await page.getByRole("link", { name: "Wróć do projektu" }).click();
  await expect(page.locator(".canvas-host")).toHaveAttribute(
    "data-authored-hardware-count",
    "1",
    { timeout: 20000 },
  );
  await page.evaluate(() => {
    const api = window.gptmeble;
    api.execute({
      op: "set_door_angle",
      payload: { id: api.getSnapshot().project.objects[0].id, angle: 80 },
    });
  });
  const download = page.waitForEvent("download");
  await page
    .getByRole("button", { name: "Pobierz projekt", exact: true })
    .click();
  expect(
    JSON.parse(await readFile((await (await download).path())!, "utf8"))
      .hardware,
  ).toEqual(envelope.hardware);
  await page.screenshot({
    path: join(out, "studio-mounted.png"),
    fullPage: true,
  });
  const fresh = await browser.newContext({ locale: "en-GB" }),
    restored = await fresh.newPage();
  await restored.goto("/");
  expect(
    await restored.evaluate(() =>
      localStorage.getItem("gptmeble.hardware-authoring.v1"),
    ),
  ).toBeNull();
  await restored
    .getByLabel("Project file", { exact: true })
    .setInputFiles({
      name: "hardware-project.json",
      mimeType: "application/json",
      buffer: Buffer.from(saved),
    });
  await restored
    .getByRole("button", { name: "Open this project", exact: true })
    .click();
  await expect(restored.locator(".canvas-host")).toHaveAttribute(
    "data-authored-hardware-count",
    "1",
    { timeout: 20000 },
  );
  expect(
    JSON.parse(
      await restored.evaluate(() => window.gptmeble.serializeProject()),
    ).hardware,
  ).toEqual(envelope.hardware);
  await expect
    .poll(() =>
      restored.evaluate(() => localStorage.getItem("gptmeble.project.v1")),
    )
    .toContain("hardwareProjectVersion");
  await restored.reload();
  await expect(restored.locator(".canvas-host")).toHaveAttribute(
    "data-authored-hardware-count",
    "1",
    { timeout: 20000 },
  );
  await fresh.close();
});
