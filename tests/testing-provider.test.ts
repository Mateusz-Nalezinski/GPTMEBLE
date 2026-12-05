import { afterEach, describe, it, expect, vi } from "vitest";
import { mkdtempSync, readFileSync, rmSync, existsSync } from "node:fs";
import { join, resolve, dirname, basename } from "node:path";
import { tmpdir } from "node:os";
import {
  createOpenAiProvider,
  reserveCost,
  type ApiConfig,
} from "../scripts/providers/openai";
const dirs: string[] = [];
afterEach(() => {
  for (const d of dirs.splice(0)) {
    const target = resolve(d);
    if (
      dirname(target) !== resolve(tmpdir()) ||
      !basename(target).startsWith("gptmeble-provider-")
    )
      throw new Error("Nieoczekiwany katalog tymczasowy.");
    rmSync(target, { recursive: true, force: true });
  }
});
function config(): ApiConfig {
  return {
    enabled: true,
    pricingVerified: true,
    pricingVerifiedAt: new Date().toISOString(),
    model: "fake-test-only-2026-01-01",
    maxCostMicroUsd: 10000,
    maxRequests: 10,
    maxInputTokens: 1000,
    maxOutputTokens: 100,
    worstInputMicroUsdPerMillion: 1000000,
    outputMicroUsdPerMillion: 10000000,
  };
}
function setup(
  c = config(),
  responses: unknown[] = [
    { input_tokens: 100 },
    {
      model: c.model,
      status: "completed",
      usage: { input_tokens: 100, output_tokens: 20 },
      output: [
        {
          type: "message",
          content: [
            {
              type: "output_text",
              text: '{"status":"rejected","reason":"test"}',
            },
          ],
        },
      ],
    },
  ],
) {
  const dir = mkdtempSync(join(tmpdir(), "gptmeble-provider-"));
  dirs.push(dir);
  const ledger = join(dir, "budget.json");
  const fetcher = vi.fn<typeof fetch>().mockImplementation(async () => {
    const r = responses.shift();
    if (r instanceof Error) throw r;
    if (r instanceof Response) return r;
    return new Response(JSON.stringify(r), { status: 200 });
  });
  return {
    c,
    ledger,
    fetcher,
    provider: createOpenAiProvider({
      config: c,
      key: "TEST-KEY-NEVER-PERSIST",
      allowPaid: true,
      ledger,
      fetcher,
    }),
  };
}
describe("optional official API adapter (mock transport, zero paid calls)", () => {
  it("requires explicit opt-in, a key, recent verified prices, a pinned model and a positive budget", () => {
    const base = {
      config: config(),
      key: "x",
      ledger: "unused",
      allowPaid: false,
    };
    expect(() => createOpenAiProvider(base)).toThrow("--allow-paid");
    expect(() =>
      createOpenAiProvider({ ...base, allowPaid: true, key: "" }),
    ).toThrow();
    for (const patch of [
      { enabled: false },
      { pricingVerified: false },
      { maxCostMicroUsd: 0 },
      { model: "floating-alias" },
      { pricingVerifiedAt: "2000-01-01T00:00:00Z" },
    ])
      expect(() =>
        createOpenAiProvider({
          ...base,
          allowPaid: true,
          config: { ...config(), ...patch },
        }),
      ).toThrow();
  });
  it("counts exact input first, reserves a worst-case cap durably and never writes credentials", async () => {
    const s = setup();
    const r = await s.provider.answer([
      { role: "user", content: "ONLY PUBLIC PROMPT" },
    ]);
    expect(r.usage.reservedMicroUsd).toBe(1100);
    expect(s.fetcher.mock.calls.map((c) => c[0])).toEqual([
      "https://api.openai.com/v1/responses/input_tokens",
      "https://api.openai.com/v1/responses",
    ]);
    const body = JSON.parse(s.fetcher.mock.calls[1][1]!.body as string);
    expect(body).toMatchObject({
      store: false,
      service_tier: "default",
      max_output_tokens: 100,
      input: [{ role: "user", content: "ONLY PUBLIC PROMPT" }],
    });
    expect(readFileSync(s.ledger, "utf8")).not.toContain("TEST-KEY");
    expect(
      JSON.parse(readFileSync(s.ledger, "utf8")).reservations,
    ).toHaveLength(1);
  });
  it("uses integer ceiling to avoid under-reservation", () => {
    expect(
      reserveCost(
        {
          ...config(),
          worstInputMicroUsdPerMillion: 1,
          outputMicroUsdPerMillion: 1,
          maxOutputTokens: 1,
        },
        1,
      ),
    ).toBe(1);
  });
  it("stops at input cap without a generation or reservation", async () => {
    const s = setup({ ...config(), maxInputTokens: 99 });
    await expect(
      s.provider.answer([{ role: "user", content: "x" }]),
    ).rejects.toThrow("wejścia");
    expect(s.fetcher).toHaveBeenCalledTimes(1);
    expect(existsSync(s.ledger)).toBe(false);
  });
  it("stops before generation when cost exceeds the remaining budget", async () => {
    const s = setup({ ...config(), maxCostMicroUsd: 1099 });
    await expect(
      s.provider.answer([{ role: "user", content: "x" }]),
    ).rejects.toThrow("limit");
    expect(s.fetcher).toHaveBeenCalledTimes(1);
  });
  it("enforces a persistent request cap across provider instances", async () => {
    const s = setup({ ...config(), maxRequests: 1 });
    await s.provider.answer([{ role: "user", content: "x" }]);
    const fetcher = vi
      .fn<typeof fetch>()
      .mockResolvedValue(new Response('{"input_tokens":100}'));
    const again = createOpenAiProvider({
      config: s.c,
      key: "key",
      allowPaid: true,
      ledger: s.ledger,
      fetcher,
    });
    await expect(
      again.answer([{ role: "user", content: "x" }]),
    ).rejects.toThrow("limit");
    expect(fetcher).toHaveBeenCalledTimes(1);
  });
  it.each([401, 429, 500])(
    "does not retry HTTP %i or expose the response body",
    async (status) => {
      const s = setup(config(), [
        { input_tokens: 100 },
        new Response("SECRET-ERROR-CONTENT", { status }),
      ]);
      await expect(
        s.provider.answer([{ role: "user", content: "x" }]),
      ).rejects.toThrow("HTTP " + status);
      expect(s.fetcher).toHaveBeenCalledTimes(2);
      expect(
        JSON.parse(readFileSync(s.ledger, "utf8")).reservations,
      ).toHaveLength(1);
    },
  );
  it("keeps reservation after timeout; a retry would require a new explicit run", async () => {
    const s = setup(config(), [
      { input_tokens: 100 },
      new Error("SECRET-TRANSPORT"),
    ]);
    await expect(
      s.provider.answer([{ role: "user", content: "x" }]),
    ).rejects.toThrow("timeout");
    expect(s.fetcher).toHaveBeenCalledTimes(2);
    expect(
      JSON.parse(readFileSync(s.ledger, "utf8")).reservations,
    ).toHaveLength(1);
  });
  it.each(["incomplete", "different-model", "token-overrun"])(
    "halts uncertain responses: %s",
    async (failure) => {
      const c = config(),
        response = {
          model: failure === "different-model" ? "other" : c.model,
          status: failure === "incomplete" ? "incomplete" : "completed",
          usage: {
            input_tokens: 100,
            output_tokens: failure === "token-overrun" ? 101 : 20,
          },
          output: [
            { type: "message", content: [{ type: "output_text", text: "{}" }] },
          ],
        };
      const s = setup(c, [{ input_tokens: 100 }, response]);
      await expect(
        s.provider.answer([{ role: "user", content: "x" }]),
      ).rejects.toThrow();
      expect(
        JSON.parse(readFileSync(s.ledger, "utf8")).reservations,
      ).toHaveLength(1);
    },
  );
  it("passes images and actual conversation history to the count and generation calls, without adding grading data", async () => {
    const s = setup(),
      history = [
        {
          role: "user" as const,
          content: [
            { type: "input_text" as const, text: "PUBLIC CONTRACT + TASK" },
            {
              type: "input_image" as const,
              image_url: "data:image/png;base64,TEST",
              detail: "high" as const,
            },
          ],
        },
        { role: "assistant" as const, content: "ACTUAL PREVIOUS ANSWER" },
        { role: "user" as const, content: "CHANGE WIDTH" },
      ];
    await s.provider.answer(history);
    for (const call of s.fetcher.mock.calls) {
      const body = JSON.parse(call[1]!.body as string);
      expect(body.input).toEqual(history);
      expect(call[1]!.body).not.toContain("expected");
    }
  });
});
