import { expect, test } from "@playwright/test";
import { readFileSync } from "node:fs";
import { readFile } from "node:fs/promises";
const projectText = readFileSync(
  new URL("../../examples/cabinet.json", import.meta.url),
  "utf8",
).replace(/\r\n/g, "\n"); // HTML textareas normalize Windows line endings to LF.
const referenceFile = JSON.parse(
  readFileSync(
    new URL("../../benchmarks/responses/reference.v1.json", import.meta.url),
    "utf8",
  ),
);

test("opens a natural-language benchmark answer through v1 and can undo the import", async ({
  page,
}) => {
  await page.goto("/?aiLab=1");
  const original = await page.evaluate(() =>
    window.gptmeble.serializeProject(),
  );
  await page.getByRole("button", { name: "AI Lab", exact: true }).click();
  await page
    .getByRole("combobox", { name: "Przypadek benchmarku" })
    .selectOption("user-books");
  await expect(page.locator(".lab-task")).toContainText("zwykły otwarty regał");
  await page
    .getByRole("combobox", { name: "Źródło odpowiedzi" })
    .selectOption("synthetic");
  await page
    .getByRole("textbox", { name: "Odpowiedź modelu" })
    .fill(
      referenceFile.responses.find(
        (r: { caseId: string }) => r.caseId === "user-books",
      ).rawResponse,
    );
  await page.getByRole("button", { name: "Oceń i zapisz próbę" }).click();
  await expect(page.locator(".lab-result")).toContainText("Poprawnie");
  expect(await page.evaluate(() => window.gptmeble.serializeProject())).toBe(
    original,
  );
  await page
    .getByRole("button", { name: "Otwórz oceniony JSON w pracowni" })
    .click();
  const result = await page.evaluate(() =>
    window.gptmeble.query({ op: "get_parts" }),
  );
  expect(result.ok).toBe(true);
  if (result.ok) {
    expect(result.data).toHaveLength(10);
    expect(result.data.map((part) => part.id)).toContain("cabinet-1/shelf/4");
    expect(result.data.some((part) => part.role === "door")).toBe(false);
  }
  await page.evaluate(() =>
    window.gptmeble.execute({ op: "undo", payload: {} }),
  );
  expect(await page.evaluate(() => window.gptmeble.serializeProject())).toBe(
    original,
  );
});

test("downloads one generated Markdown contract and loads AI Lab only on request", async ({
  page,
}) => {
  const requests: string[] = [];
  page.on("request", (r) => requests.push(r.url()));
  await page.goto("/?legacy=1");
  await expect(
    page.getByRole("button", { name: "AI Lab", exact: true }),
  ).toHaveCount(0);
  const downloadWait = page.waitForEvent("download");
  await page.getByRole("button", { name: "Pobierz dokumentację AI" }).click();
  const download = await downloadWait;
  const path = test.info().outputPath("GPTMEBLE-AI.md");
  await download.saveAs(path);
  const doc = await readFile(path, "utf8");
  expect(doc).toBe(
    readFileSync(new URL("../../docs/AI_CONTRACT.md", import.meta.url), "utf8"),
  );
  expect(requests.some((r) => /AiLab-/.test(r))).toBe(false);
  await page.goto("/?aiLab=1");
  await expect(
    page.getByRole("button", { name: "AI Lab", exact: true }),
  ).toBeVisible();
  expect(requests.some((r) => /AiLab-/.test(r))).toBe(false);
  await page.getByRole("button", { name: "AI Lab", exact: true }).click();
  await expect(
    page.getByRole("region", { name: "AI Lab", exact: true }),
  ).toBeVisible();
  expect(requests.some((r) => /AiLab-/.test(r))).toBe(true);
});

test("copies a real benchmark prompt, grades manually pasted responses and persists raw attempts", async ({
  page,
  context,
}) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.goto("/?aiLab=1");
  await page.getByRole("button", { name: "AI Lab", exact: true }).click();
  const before = await page.evaluate(() => window.gptmeble.serializeProject());
  await page
    .getByRole("combobox", { name: "Źródło odpowiedzi" })
    .selectOption("synthetic");
  await page
    .getByRole("textbox", { name: "Nazwa modelu" })
    .fill("Browser fixture — not AI");
  await page.getByRole("textbox", { name: "Wersja modelu" }).fill("test-1");
  await page
    .getByRole("button", { name: "Kopiuj polecenie dla modelu" })
    .click();
  const prompt = await page.evaluate(() => navigator.clipboard.readText());
  expect(prompt).toContain("simple-reference");
  expect(prompt).toContain("Pełny schemat projektu");
  const response = page.getByRole("textbox", {
    name: "Odpowiedź modelu",
    exact: true,
  });
  await response.fill("{}");
  await page.getByRole("button", { name: "Oceń i zapisz próbę" }).click();
  await expect(page.locator(".lab-result")).toContainText("Błąd AI");
  await response.fill(projectText);
  await page.getByRole("button", { name: "Oceń i zapisz próbę" }).click();
  await expect(page.locator(".lab-result")).toContainText("Poprawnie");
  await expect(page.locator(".lab-report table")).toContainText("50%");
  expect(await page.evaluate(() => window.gptmeble.serializeProject())).toBe(
    before,
  );
  const downloadWait = page.waitForEvent("download");
  await page.getByRole("button", { name: "Pobierz odpowiedzi JSON" }).click();
  const download = await downloadWait;
  const path = test.info().outputPath("synthetic-responses.json");
  await download.saveAs(path);
  const file = JSON.parse(await readFile(path, "utf8"));
  expect(file.responses).toHaveLength(2);
  expect(file.responses[1].rawResponse).toBe(projectText);
  expect(file.responses[1].source).toBe("synthetic");
  await response.fill("{}");
  await expect(
    page.getByRole("button", { name: "Otwórz oceniony JSON w pracowni" }),
  ).toHaveCount(0);
  await page.reload();
  await page.getByRole("button", { name: "AI Lab", exact: true }).click();
  // Reload creates a cold lazy import; wait for its actual completion before checking stored rows.
  await expect(page.getByText("Ładowanie AI Lab…", { exact: true })).toBeHidden(
    { timeout: 15000 },
  );
  await expect(page.locator(".lab-report table")).toContainText(
    "Browser fixture",
  );
  await expect(page.locator(".lab-report table")).toContainText("50%");
  await page.getByRole("button", { name: "Zamknij AI Lab" }).click();
  await expect(page.getByTestId("part-count")).toHaveText("12");
});

test("recognizes unsupported and invalid requirements without importing them into the project", async ({
  page,
}) => {
  await page.goto("/?aiLab=1");
  await page.getByRole("button", { name: "AI Lab", exact: true }).click();
  await page
    .getByRole("combobox", { name: "Źródło odpowiedzi" })
    .selectOption("synthetic");
  await page
    .getByRole("combobox", { name: "Przypadek benchmarku" })
    .selectOption("unsupported-drawers");
  await page
    .getByRole("textbox", { name: "Odpowiedź modelu", exact: true })
    .fill(
      JSON.stringify({
        status: "unsupported",
        features: ["drawers"],
        reason: "Brak modułu szuflad w kontrakcie alfa.",
      }),
    );
  await page.getByRole("button", { name: "Oceń i zapisz próbę" }).click();
  await expect(page.locator(".lab-result")).toContainText(
    "Rozpoznano ograniczenie",
  );
  await expect(
    page.getByRole("button", { name: "Otwórz oceniony JSON w pracowni" }),
  ).toHaveCount(0);
  await page
    .getByRole("combobox", { name: "Przypadek benchmarku" })
    .selectOption("invalid-negative-width");
  await page
    .getByRole("textbox", { name: "Odpowiedź modelu", exact: true })
    .fill(
      JSON.stringify({
        status: "rejected",
        reason: "Szerokość musi być dodatnia.",
      }),
    );
  await page.getByRole("button", { name: "Oceń i zapisz próbę" }).click();
  await expect(page.locator(".lab-result")).toContainText("Poprawnie");
  expect(
    await page.evaluate(() => window.gptmeble.getSnapshot().revision),
  ).toBe(0);
});

test("imports saved model results atomically and replays stale records without changing provenance", async ({
  page,
}) => {
  await page.goto("/?aiLab=1");
  await page.getByRole("button", { name: "AI Lab", exact: true }).click();
  const stale = structuredClone(referenceFile);
  stale.responses = [stale.responses[0]];
  stale.responses[0].contractFingerprint = "old-contract";
  await page
    .getByLabel("Import odpowiedzi benchmarku", { exact: true })
    .setInputFiles({
      name: "old.json",
      mimeType: "application/json",
      buffer: Buffer.from(JSON.stringify(stale)),
    });
  await expect(page.locator(".lab-report table")).toContainText("reference");
  await page
    .getByText("Diagnostyka wszystkich prób (1)", { exact: true })
    .click();
  await expect(page.locator(".lab-report details")).toContainText(
    "Nieaktualny kontrakt",
  );
  await page.getByRole("checkbox", { name: /Przelicz archiwum/ }).check();
  await expect(page.locator(".lab-report details")).toContainText("Poprawnie");
  const downloadWait = page.waitForEvent("download");
  await page.getByRole("button", { name: "Pobierz odpowiedzi JSON" }).click();
  const download = await downloadWait;
  const path = test.info().outputPath("original-provenance.json");
  await download.saveAs(path);
  expect(
    JSON.parse(await readFile(path, "utf8")).responses[0].contractFingerprint,
  ).toBe("old-contract");
  await page
    .getByLabel("Import odpowiedzi benchmarku", { exact: true })
    .setInputFiles({
      name: "invalid.json",
      mimeType: "application/json",
      buffer: Buffer.from('{"formatVersion":1,"responses":[{}]}'),
    });
  await expect(page.getByRole("status")).toContainText(
    "Dotychczasowe próby pozostają bez zmian",
  );
  await expect(page.locator(".lab-report details summary")).toContainText(
    "(1)",
  );
  await page.screenshot({
    path: test.info().outputPath("ai-lab.png"),
    fullPage: true,
  });
});
