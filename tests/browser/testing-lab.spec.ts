import { expect, test } from "@playwright/test";
import { readFileSync } from "node:fs";
const cases = JSON.parse(
  readFileSync("benchmarks/testing/cases.v1.json", "utf8"),
).cases;
const answer = (id: string) =>
  JSON.stringify(
    cases.find((c: { id: string }) => c.id === id).steps[0].expected.project,
  );
async function open(page: import("@playwright/test").Page) {
  await page.goto("/?aiLab=1");
  await page.getByRole("button", { name: "AI Lab", exact: true }).click();
  await page
    .getByRole("button", { name: "AI Testing Lab", exact: true })
    .click();
  await expect(
    page.getByRole("region", { name: "AI Testing Lab" }),
  ).toBeVisible();
}
test("prepares an isolated prompt with no oracle, leaves manual grading gated, opens only an explicit ChatGPT link", async ({
  page,
}) => {
  await open(page);
  await page
    .getByRole("button", { name: "Przygotuj jeden test", exact: true })
    .click();
  const prompt = await page
    .getByRole("textbox", { name: "Prompt Testing Lab" })
    .inputValue();
  expect(prompt).toContain("Polecenie użytkownika:");
  expect(prompt).not.toContain("shelfYs");
  const link = page.getByRole("link", {
    name: "Otwórz ChatGPT w bieżącym profilu",
  });
  await expect(link).toHaveAttribute("href", "https://chatgpt.com/");
  await expect(link).toHaveAttribute("rel", "noopener noreferrer");
  await page
    .getByRole("textbox", { name: "Odpowiedź Testing Lab" })
    .fill(answer("A01"));
  await expect(
    page.getByRole("button", { name: "Oceń i zapisz odpowiedź", exact: true }),
  ).toBeDisabled();
  await page
    .getByRole("checkbox", { name: "Potwierdzenie izolacji rozmowy" })
    .check();
  await expect(
    page.getByRole("button", { name: "Oceń i zapisz odpowiedź", exact: true }),
  ).toBeEnabled();
});
test("grades a labelled simulation, previews both models, imports with undo and persists history across reload", async ({
  page,
}) => {
  await open(page);
  const before = await page.evaluate(() => window.gptmeble.serializeProject());
  await page
    .getByRole("combobox", { name: "Tryb Testing Lab" })
    .selectOption("synthetic");
  await page
    .getByRole("button", { name: "Przygotuj jeden test", exact: true })
    .click();
  await page
    .getByRole("textbox", { name: "Odpowiedź Testing Lab" })
    .fill(answer("A01"));
  await page
    .getByRole("button", { name: "Oceń i zapisz odpowiedź", exact: true })
    .click();
  await expect(page.locator(".lab-result")).toContainText("PASS");
  await expect(
    page.locator(".lab-notice").filter({ hasText: "Próba zapisana trwale" }),
  ).toBeVisible();
  expect(await page.evaluate(() => window.gptmeble.serializeProject())).toBe(
    before,
  );
  await page
    .getByRole("button", { name: "Podgląd oczekiwanego i uzyskanego 3D" })
    .click();
  await expect(page.locator(".testing-previews canvas")).toHaveCount(2);
  await page.screenshot({
    path: test.info().outputPath("testing-lab.png"),
    fullPage: true,
  });
  const saved = page.waitForEvent("download");
  await page.getByRole("button", { name: "Pobierz historię JSON" }).click();
  const download = await saved;
  const path = test.info().outputPath("history.json");
  await download.saveAs(path);
  const archive = JSON.parse(readFileSync(path, "utf8"));
  expect(archive.records[0].source).toBe("synthetic");
  expect(archive.records[0].build.commit).not.toBe("unknown");
  await page.getByRole("button", { name: "Otwórz wynik w pracowni" }).click();
  await page.evaluate(() =>
    window.gptmeble.execute({ op: "undo", payload: {} }),
  );
  expect(await page.evaluate(() => window.gptmeble.serializeProject())).toBe(
    before,
  );
  await page.reload();
  await page.getByRole("button", { name: "AI Lab", exact: true }).click();
  await page
    .getByRole("button", { name: "AI Testing Lab", exact: true })
    .click();
  await expect(page.locator(".lab-report tbody")).toContainText("synthetic");
});
test("filters categories, retries failures, distinguishes skip and exports an escaped report", async ({
  page,
}) => {
  await open(page);
  await page
    .getByRole("combobox", { name: "Tryb Testing Lab" })
    .selectOption("synthetic");
  await page
    .getByRole("combobox", { name: "Kategoria testowa" })
    .selectOption("B");
  await page
    .getByRole("button", { name: "Przygotuj kategorię", exact: true })
    .click();
  await expect(page.locator(".lab-case h3")).toContainText("B01");
  await expect(page.locator(".lab-case")).toContainText("kolejka 1/5");
  await page
    .getByRole("textbox", { name: "Odpowiedź Testing Lab" })
    .fill(answer("A01"));
  await page
    .getByRole("button", { name: "Oceń i zapisz odpowiedź", exact: true })
    .click();
  await expect(page.locator(".lab-result")).toContainText("FAIL");
  await page.getByRole("button", { name: "Powtórz błędne" }).click();
  await expect(page.locator(".lab-case h3")).toContainText("B01");
  await expect(page.locator(".lab-case")).toContainText("kolejka 1/1");
  await page
    .getByRole("button", { name: "Pomiń — problem środowiska" })
    .click();
  await expect(page.locator(".lab-result")).toContainText(
    "SKIPPED ENVIRONMENT_ERROR",
  );
  const wait = page.waitForEvent("download");
  await page.getByRole("button", { name: "Raport HTML", exact: true }).click();
  const d = await wait;
  const path = test.info().outputPath("report.html");
  await d.saveAs(path);
  expect(readFileSync(path, "utf8")).toContain("Content-Security-Policy");
});
test("rejects conflicting history imports atomically and preserves the original raw answer", async ({
  page,
}) => {
  await open(page);
  await page
    .getByRole("combobox", { name: "Tryb Testing Lab" })
    .selectOption("synthetic");
  await page
    .getByRole("button", { name: "Przygotuj jeden test", exact: true })
    .click();
  await page
    .getByRole("textbox", { name: "Odpowiedź Testing Lab" })
    .fill(answer("A01"));
  await page
    .getByRole("button", { name: "Oceń i zapisz odpowiedź", exact: true })
    .click();
  await expect(page.locator(".lab-result")).toContainText("PASS");
  const archive = await page.evaluate(async () => {
    return await new Promise<{
      formatVersion: number;
      records: Record<string, unknown>[];
    }>((resolve) => {
      const r = indexedDB.open("gptmeble.testing-lab");
      r.onsuccess = () => {
        const q = r.result
          .transaction("history")
          .objectStore("history")
          .getAll();
        q.onsuccess = () => {
          resolve({ formatVersion: 2, records: q.result });
          r.result.close();
        };
      };
    });
  });
  archive.records[0].model = "CONFLICT";
  await page
    .getByLabel("Import historii Testing Lab")
    .setInputFiles({
      name: "conflict.json",
      mimeType: "application/json",
      buffer: Buffer.from(JSON.stringify(archive)),
    });
  await expect(
    page.locator(".lab-notice").filter({ hasText: "Import odrzucony" }),
  ).toBeVisible();
  await expect(page.locator(".lab-report tbody")).not.toContainText("CONFLICT");
});
test("prepares three isolated repetitions for images and requires a real H03 photograph", async ({
  page,
}) => {
  await open(page);
  await page
    .getByRole("combobox", { name: "Zestaw testowy" })
    .selectOption("EXTENDED");
  await page
    .getByRole("combobox", { name: "Kategoria testowa" })
    .selectOption("H");
  await page
    .getByRole("combobox", { name: "Przypadek Testing Lab" })
    .selectOption("H03");
  await page
    .getByRole("button", { name: "Przygotuj jeden test", exact: true })
    .click();
  await expect(page.locator(".lab-case")).toContainText("kolejka 1/3");
  await page
    .getByRole("checkbox", { name: "Potwierdzenie izolacji rozmowy" })
    .check();
  await page
    .getByRole("textbox", { name: "Odpowiedź Testing Lab" })
    .fill(answer("A01"));
  await expect(
    page.getByRole("button", { name: "Oceń i zapisz odpowiedź", exact: true }),
  ).toBeDisabled();
  await expect(page.locator(".testing-image")).toHaveJSProperty(
    "naturalWidth",
    900,
  );
  await page
    .getByRole("button", { name: "Pomiń — problem środowiska" })
    .click();
  await page.getByRole("button", { name: "Następny krok" }).click();
  await expect(
    page.getByRole("checkbox", { name: "Potwierdzenie izolacji rozmowy" }),
  ).not.toBeChecked();
});
test("maintains one conversation across multi-step turns and exports a public API job", async ({
  page,
}) => {
  await open(page);
  await page
    .getByRole("combobox", { name: "Tryb Testing Lab" })
    .selectOption("synthetic");
  await page
    .getByRole("combobox", { name: "Przypadek Testing Lab" })
    .selectOption("I01");
  await page
    .getByRole("button", { name: "Przygotuj jeden test", exact: true })
    .click();
  for (let i = 0; i < 2; i++) {
    const c = cases.find((c: { id: string }) => c.id === "I01");
    await page
      .getByRole("textbox", { name: "Odpowiedź Testing Lab" })
      .fill(JSON.stringify(c.steps[i].expected.project));
    await page
      .getByRole("button", { name: "Oceń i zapisz odpowiedź", exact: true })
      .click();
    await expect(page.locator(".lab-result")).toContainText("PASS");
    await page.getByRole("button", { name: "Następny krok" }).click();
  }
  await expect(page.locator(".lab-case")).toContainText("TĘ SAMĄ rozmowę");
  const wait = page.waitForEvent("download");
  await page.getByRole("button", { name: "Pobierz zadanie API" }).click();
  const d = await wait;
  const path = test.info().outputPath("job.json");
  await d.saveAs(path);
  const job = JSON.parse(readFileSync(path, "utf8"));
  expect(job.tasks).toHaveLength(6);
  expect(
    new Set(job.tasks.map((t: { conversationId: string }) => t.conversationId))
      .size,
  ).toBe(1);
  expect(JSON.stringify(job)).not.toContain('"expected"');
  expect(job.paid).toBe(false);
});
