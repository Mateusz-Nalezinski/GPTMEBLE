import { test, expect } from "@playwright/test";
test("hardware sidecar: motion, rejected import, machining data and download without touching project v1", async ({
  page,
}) => {
  await page.goto("/?hardwareLab=1");
  await expect(
    page.getByRole("heading", { name: "Laboratorium okuć" }),
  ).toBeVisible();
  await expect(page.locator(".hardware-canvas canvas")).toBeVisible();
  await expect(page.getByTestId("hardware-pose")).toContainText("Operacje: 12");
  await page.getByRole("slider", { name: "Postęp ruchu" }).fill("100");
  await expect(page.locator("output")).toHaveText("100%");
  await page.getByRole("button", { name: "Sprawdź cały zakres ruchu" }).click();
  await expect(
    page.getByRole("status").filter({ hasText: "Próbek:" }),
  ).toContainText("Próbek: 25");
  const plan = page.getByRole("textbox", { name: "Plan montażu JSON" }),
    original = await plan.inputValue();
  await plan.fill('{"hardwareSchemaVersion":1,"cabinetId":"bad","intents":[]}');
  await page.getByRole("button", { name: "Sprawdź plan okuć" }).click();
  await expect(page.getByRole("alert")).toContainText("inną szafkę");
  await plan.fill(original);
  await page.getByRole("button", { name: "Sprawdź plan okuć" }).click();
  await expect(page.getByRole("alert")).toHaveCount(0);
  const download = page.waitForEvent("download");
  await page.getByRole("button", { name: "Pobierz wynik JSON" }).click();
  expect((await download).suggestedFilename()).toBe("hardware-result.v1.json");
  const guide = page.waitForEvent("download");
  await page.getByRole("link", { name: "Dokumentacja AI (Markdown)" }).click();
  expect((await guide).suggestedFilename()).toBe("AI_GUIDE.md");
  await page.getByRole("button", { name: "Prowadnica i szuflada" }).click();
  await expect(page.getByTestId("drawer-fit")).toContainText("388.6");
  await expect(page.getByTestId("hardware-pose")).toContainText("Operacje: 6");
  await page.getByRole("slider", { name: "Postęp ruchu" }).fill("50");
  await expect(page.locator("output")).toHaveText("50%");
  await page.getByRole("link", { name: "Wróć do projektu" }).click();
  await expect(
    page.getByRole("heading", { name: "Laboratorium okuć" }),
  ).toHaveCount(0);
});
