import { test, expect } from "@playwright/test";
import { readFile } from "node:fs/promises";
test("attaches technology to the actual project cabinet with legacy IDs", async ({
  page,
}) => {
  await page.goto("/?hardwareLab=1");
  const source = await page.evaluate(() => {
    const p = window.gptmeble.getSnapshot().project,
      c = p.objects.find((o) => o.type === "cabinet.basic")!;
    if (c.type !== "cabinet.basic") throw Error();
    const parts = window.gptmeble.query({ op: "get_parts" });
    if (!parts.ok) throw Error();
    return {
      id: c.id,
      width: c.params.width,
      parts: parts.data.filter((p) => p.objectId === c.id).map((p) => p.id),
    };
  });
  await page
    .getByRole("button", { name: "Technologia i katalog (v2)" })
    .click();
  const lab = page.getByRole("region", { name: "Technologia montażu v2" });
  await lab.getByLabel("Szafka z projektu").selectOption(source.id);
  await lab.getByRole("button", { name: "Wczytaj szafkę z projektu" }).click();
  const ids = await lab
    .getByLabel("Formatka technologiczna")
    .locator("option")
    .evaluateAll((options) =>
      options.map((o) => (o as HTMLOptionElement).value),
    );
  expect(ids).toEqual(source.parts);
  await lab
    .getByLabel("Szerokość technologii")
    .fill(String(source.width + 100));
  await lab
    .getByRole("button", { name: "Przelicz montaż", exact: true })
    .click();
  expect(
    await lab
      .getByLabel("Formatka technologiczna")
      .locator("option")
      .evaluateAll((options) =>
        options.map((o) => (o as HTMLOptionElement).value),
      ),
  ).toEqual(source.parts);
  const unchanged = await page.evaluate(
    (id) =>
      window.gptmeble.getSnapshot().project.objects.find((o) => o.id === id)!
        .params.width,
    source.id,
  );
  expect(unchanged).toBe(source.width);
  await lab.getByText("Katalog i dobór produktu", { exact: false }).click();
  await lab.getByLabel("Rodzina okucia").selectOption("handle.bar");
  const promptDownload = page.waitForEvent("download");
  await lab
    .getByRole("button", { name: "Pobierz instrukcję bieżącej szafki" })
    .click();
  const prompt = await readFile((await (await promptDownload).path())!, "utf8");
  expect(prompt).toContain(source.id);
  expect(prompt).toContain(source.parts[0]);
});
test("technology shares cabinet commands, checks AI JSON and downloads a real SVG", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto("/?hardwareLab=1");
  await page
    .getByRole("button", { name: "Technologia i katalog (v2)" })
    .click();
  const lab = page.getByRole("region", { name: "Technologia montażu v2" });
  await expect(lab.getByTestId("technology-summary")).toContainText(
    "Operacje: 12",
  );
  await lab.getByLabel("Przykład montażu").selectOption("resize");
  await expect(lab.getByTestId("technology-summary")).toContainText(
    "Operacje: 2",
  );
  await lab.getByText("Plan JSON i import AI", { exact: true }).click();
  const input = lab.getByRole("textbox", { name: "Plan technologii JSON" }),
    original = await input.inputValue();
  await input.fill('{"hardwareSchemaVersion":2}');
  await lab.getByRole("button", { name: "Sprawdź plan technologii" }).click();
  await expect(lab.getByRole("alert")).toBeVisible();
  await expect(lab.getByTestId("technology-summary")).toContainText(
    "Operacje: 2",
  );
  await input.fill(original);
  await lab.getByRole("button", { name: "Sprawdź plan technologii" }).click();
  await expect(lab.getByRole("alert")).toHaveCount(0);
  await lab
    .getByRole("spinbutton", { name: "Szerokość technologii" })
    .fill("650");
  await lab
    .getByRole("button", { name: "Przelicz montaż", exact: true })
    .click();
  const d = page.waitForEvent("download");
  await lab.getByRole("button", { name: "Pobierz dane rysunku" }).click();
  const drawing = JSON.parse(await readFile((await (await d).path())!, "utf8"));
  expect(drawing.width).toBe(648);
  expect(
    drawing.dimensions.some(
      (x: { kind: string; distance: number }) =>
        x.kind === "pitch" && x.distance === 128,
    ),
  ).toBe(true);
  await lab.getByRole("button", { name: "Cofnij montaż" }).click();
  const svgDownload = page.waitForEvent("download");
  await lab.getByRole("button", { name: "Pobierz SVG", exact: true }).click();
  const file = await svgDownload,
    svg = await readFile((await file.path())!, "utf8");
  expect(file.suggestedFilename()).toBe("door.svg");
  expect(svg).toContain("448×718×18");
  expect(svg).toContain("Rozstawy:");
  expect(errors).toEqual([]);
});
test("catalogue filters, family guide and mounting to an existing plate", async ({
  page,
}) => {
  await page.goto("/?hardwareLab=1");
  await page
    .getByRole("button", { name: "Technologia i katalog (v2)" })
    .click();
  const lab = page.getByRole("region", { name: "Technologia montażu v2" });
  await lab.getByText("Katalog i dobór produktu", { exact: false }).click();
  await lab.getByLabel("Rodzina okucia").selectOption("knob");
  await expect(lab.getByTestId("catalogue-count")).toContainText("Wyniki: 5");
  await lab.getByLabel("Szukaj SKU").fill("CRPB40");
  await expect(lab.getByTestId("catalogue-count")).toContainText("Wyniki: 1");
  const guide = page.waitForEvent("download");
  await lab.getByRole("link", { name: "Instrukcja AI dla rodziny" }).click();
  expect((await guide).suggestedFilename()).toBe("knob.md");
  await lab.getByRole("button", { name: "Dodaj do wybranej formatki" }).click();
  await expect(lab.getByTestId("technology-summary")).toContainText(
    "Operacje: 13",
  );
  await expect(lab.getByTestId("technology-readiness")).toContainText(
    "Wiercenia: braki",
  );
});
test("SVG renders both physical faces and edge operations without active content", async ({
  page,
}) => {
  await page.goto("/?hardwareLab=1");
  await page
    .getByRole("button", { name: "Technologia i katalog (v2)" })
    .click();
  const lab = page.getByRole("region", { name: "Technologia montażu v2" });
  await lab.getByLabel("Przykład montażu").selectOption("both-faces");
  const image = lab.getByRole("img", { name: /Rysunek technologiczny/ });
  await expect(image).toBeVisible();
  const result = await image.evaluate(async (el) => {
    const text = await (await fetch((el as HTMLImageElement).src)).text();
    const doc = new DOMParser().parseFromString(text, "image/svg+xml");
    return {
      parsed: doc.querySelectorAll("parsererror").length,
      active: doc.querySelectorAll("script,foreignObject").length,
      labels: doc.documentElement.textContent,
      circles: doc.querySelectorAll("circle").length,
    };
  });
  expect(result.parsed).toBe(0);
  expect(result.active).toBe(0);
  expect(result.circles).toBe(2);
  expect(result.labels).toContain("Powierzchnia B");
  expect(result.labels).toContain("Powierzchnia U0");
  await image.screenshot({ path: "test-results/technology-both-faces.png" });
  await lab.getByLabel("Przykład montażu").selectOption("breakthrough");
  await expect(lab.getByText("BREAKTHROUGH", { exact: true })).toBeVisible();
  await lab.getByLabel("Przykład montażu").selectOption("collision");
  await expect(
    lab.getByText("POTENTIAL_MACHINING_COLLISION", { exact: true }),
  ).toBeVisible();
  await lab.getByLabel("Przykład montażu").selectOption("edge-drill");
  await expect(lab.getByTestId("technology-summary")).toContainText(
    "Operacje: 4",
  );
});
