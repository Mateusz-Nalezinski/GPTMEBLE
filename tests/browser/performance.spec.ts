import { expect, test } from "@playwright/test";

test("measures orbit interaction with 1000 visible production plates", async ({
  page,
}) => {
  test.setTimeout(120000);
  await page.goto("/?legacy=1");
  await expect(page.getByTestId("part-count")).toHaveText("12");
  await page.evaluate(() => {
    const api = window.gptmeble;
    const p = JSON.parse(api.serializeProject());
    const template = p.objects[0];
    p.objects = Array.from({ length: 200 }, (_, i) => ({
      ...structuredClone(template),
      id: `bench-${i}`,
      position: [(i % 20) * 1000, 0, Math.floor(i / 20) * 600],
      params: {
        ...template.params,
        shelfCount: 1,
        doorCount: 0,
        backThickness: 0,
      },
    }));
    const result = api.execute({ op: "import_project", payload: p });
    if (!result.ok) throw new Error(JSON.stringify(result));
  });
  await expect(page.getByTestId("part-count")).toHaveText("1000");
  await page.getByRole("button", { name: "Dopasuj", exact: true }).click();
  const canvas = page.locator("canvas");
  const rect = (await canvas.boundingBox())!;
  await page.mouse.move(rect.x + rect.width * 0.5, rect.y + rect.height * 0.5);
  await page.mouse.down();
  const result = await page.evaluate(async () => {
    const canvas = document.querySelector("canvas")!;
    const rect = canvas.getBoundingClientRect();
    const gl = canvas.getContext("webgl2")!;
    const extension = gl.getExtension("WEBGL_debug_renderer_info");
    const renderer = extension
      ? (gl.getParameter(extension.UNMASKED_RENDERER_WEBGL) as string)
      : (gl.getParameter(gl.RENDERER) as string);
    const deltas: number[] = [];
    let previous = 0,
      n = 0;
    await new Promise<void>((resolve) => {
      function frame(time: number) {
        if (previous) deltas.push(time - previous);
        previous = time;
        canvas.dispatchEvent(
          new PointerEvent("pointermove", {
            bubbles: true,
            clientX: rect.x + rect.width * 0.5 + n * 2,
            clientY: rect.y + rect.height * 0.5,
            pointerId: 1,
            pointerType: "mouse",
            buttons: 1,
          }),
        );
        if (++n < 60) requestAnimationFrame(frame);
        else resolve();
      }
      requestAnimationFrame(frame);
    });
    const sorted = [...deltas].sort((a, b) => a - b);
    const average = deltas.reduce((a, b) => a + b, 0) / deltas.length;
    return {
      parts: 1000,
      frames: n,
      viewport: [rect.width, rect.height],
      devicePixelRatio: devicePixelRatio,
      renderer,
      userAgent: navigator.userAgent,
      averageFps: +(1000 / average).toFixed(2),
      medianFrameMs: +sorted[Math.floor(sorted.length / 2)].toFixed(2),
      p95FrameMs: +sorted[Math.floor(sorted.length * 0.95)].toFixed(2),
      hardwareTargetFps: 30,
      note: "Measured in headless Chromium; software rasterization is not a typical hardware-accelerated PC.",
    };
  });
  await page.mouse.up();
  expect(result.frames).toBe(60);
  expect(result.averageFps).toBeGreaterThan(0);
  console.log("VIEWPORT_BENCHMARK " + JSON.stringify(result));
  await test.info().attach("viewport-performance.json", {
    body: JSON.stringify(result, null, 2),
    contentType: "application/json",
  });
  await page.screenshot({ path: test.info().outputPath("1000-plates.png") });
});
