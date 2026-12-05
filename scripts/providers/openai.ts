import { z } from "zod";
import {
  closeSync,
  existsSync,
  mkdirSync,
  openSync,
  readFileSync,
  renameSync,
  unlinkSync,
  writeFileSync,
} from "node:fs";
import { dirname } from "node:path";

// Node-only adapter. No SDK, browser credentials, server, retry, or user-supplied endpoint.
export const apiConfigSchema = z.strictObject({
  enabled: z.literal(true),
  pricingVerified: z.literal(true),
  pricingVerifiedAt: z.iso.datetime(),
  model: z.string().regex(/^[a-zA-Z0-9._-]+-\d{4}-\d{2}-\d{2}$/),
  maxCostMicroUsd: z.number().int().positive().safe(),
  maxRequests: z.number().int().positive().max(1000),
  maxInputTokens: z.number().int().positive().max(2000000),
  maxOutputTokens: z.number().int().positive().max(100000),
  worstInputMicroUsdPerMillion: z.number().int().positive().safe(),
  outputMicroUsdPerMillion: z.number().int().positive().safe(),
});
export type ApiConfig = z.infer<typeof apiConfigSchema>;
export type InputMessage = {
  role: "user" | "assistant";
  content:
    | string
    | (
        | { type: "input_text"; text: string }
        | { type: "input_image"; image_url: string; detail: "high" }
      )[];
};
const ledgerSchema = z.strictObject({
  version: z.literal(1),
  reservations: z.array(
    z.strictObject({
      id: z.string(),
      date: z.string(),
      model: z.string(),
      microUsd: z.number().int().nonnegative().safe(),
    }),
  ),
});
export class ProviderError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "ProviderError";
  }
}
export function reserveCost(config: ApiConfig, inputTokens: number) {
  const cost =
    (BigInt(inputTokens) * BigInt(config.worstInputMicroUsdPerMillion) +
      BigInt(config.maxOutputTokens) * BigInt(config.outputMicroUsdPerMillion) +
      999999n) /
    1000000n;
  if (cost > BigInt(Number.MAX_SAFE_INTEGER))
    throw new ProviderError("Koszt poza zakresem.");
  return Number(cost);
}
function reserve(path: string, c: ApiConfig, cost: number) {
  mkdirSync(dirname(path), { recursive: true });
  let lock: number;
  try {
    lock = openSync(path + ".lock", "wx");
  } catch {
    throw new ProviderError(
      "Ledger zajęty lub blokada po przerwanym procesie. Sprawdź ją ręcznie; nie uruchomiono żądania.",
    );
  }
  try {
    const ledger = ledgerSchema.parse(
      existsSync(path)
        ? JSON.parse(readFileSync(path, "utf8"))
        : { version: 1, reservations: [] },
    );
    const spent = ledger.reservations.reduce(
      (sum, r) => sum + BigInt(r.microUsd),
      0n,
    );
    if (
      ledger.reservations.length >= c.maxRequests ||
      spent + BigInt(cost) > BigInt(c.maxCostMicroUsd)
    )
      throw new ProviderError(
        "Przekroczony lokalny limit żądań lub rezerwacji kosztu.",
      );
    ledger.reservations.push({
      id: crypto.randomUUID(),
      date: new Date().toISOString(),
      model: c.model,
      microUsd: cost,
    });
    // Reservation is durable before generation and never released on ambiguous failures.
    const tmp = path + ".tmp";
    writeFileSync(tmp, JSON.stringify(ledger, null, 2), { mode: 0o600 });
    renameSync(tmp, path);
  } finally {
    closeSync(lock);
    unlinkSync(path + ".lock");
  }
}
const usageSchema = z
  .strictObject({
    input_tokens: z.number().int().nonnegative(),
    output_tokens: z.number().int().nonnegative(),
  })
  .loose();
export function createOpenAiProvider(options: {
  config: unknown;
  key: string;
  allowPaid: boolean;
  ledger: string;
  fetcher?: typeof fetch;
}) {
  const c = apiConfigSchema.parse(options.config);
  if (!options.allowPaid || !options.key.trim())
    throw new ProviderError(
      "Wymagane --allow-paid, świadoma konfiguracja cen i OPENAI_API_KEY.",
    );
  const age = Date.now() - Date.parse(c.pricingVerifiedAt);
  if (age < 0 || age > 7 * 24 * 3600000)
    throw new ProviderError(
      "Zweryfikuj aktualny cennik i datę weryfikacji (maks. 7 dni).",
    );
  const fetcher = options.fetcher ?? fetch;
  async function post(route: string, body: unknown) {
    let response: Response;
    try {
      response = await fetcher("https://api.openai.com/v1/responses" + route, {
        method: "POST",
        headers: {
          Authorization: "Bearer " + options.key,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(body),
        signal: AbortSignal.timeout(60000),
      });
    } catch {
      throw new ProviderError(
        "Sieć/timeout API. Brak automatycznej ponownej próby; rezerwacja generacji pozostaje.",
      );
    }
    if (!response.ok)
      throw new ProviderError(
        "API HTTP " +
          response.status +
          ". Sprawdź konto/model/limity; brak automatycznych powtórek.",
      );
    try {
      return (await response.json()) as unknown;
    } catch {
      throw new ProviderError("API zwróciło niepoprawne dane.");
    }
  }
  return {
    model: c.model,
    async answer(input: InputMessage[]) {
      const counted = z
        .object({ input_tokens: z.number().int().nonnegative() })
        .parse(await post("/input_tokens", { model: c.model, input }));
      if (counted.input_tokens > c.maxInputTokens)
        throw new ProviderError("Przekroczono limit wejścia przed generacją.");
      const reservedMicroUsd = reserveCost(c, counted.input_tokens);
      reserve(options.ledger, c, reservedMicroUsd);
      const data = z
        .object({
          model: z.string(),
          status: z.string(),
          usage: usageSchema.nullable(),
          output: z.array(
            z
              .object({
                type: z.string(),
                content: z
                  .array(
                    z
                      .object({
                        type: z.string(),
                        text: z.string().optional(),
                        refusal: z.string().optional(),
                      })
                      .loose(),
                  )
                  .optional(),
              })
              .loose(),
          ),
        })
        .loose()
        .parse(
          await post("", {
            model: c.model,
            input,
            max_output_tokens: c.maxOutputTokens,
            service_tier: "default",
            store: false,
          }),
        );
      if (data.status !== "completed" || data.model !== c.model || !data.usage)
        throw new ProviderError(
          "Generacja niekompletna, inny model lub brak danych użycia. Rezerwacja pozostaje.",
        );
      if (
        data.usage.input_tokens > counted.input_tokens ||
        data.usage.output_tokens > c.maxOutputTokens
      )
        throw new ProviderError(
          "Użycie przekracza zadeklarowaną granicę. Zatrzymano serię.",
        );
      const raw = data.output
        .filter((o) => o.type === "message")
        .flatMap((o) => o.content ?? [])
        .filter((v) => v.type === "output_text" || v.type === "refusal")
        .map((v) =>
          v.type === "refusal"
            ? (v.refusal ?? "API model refused the request.")
            : (v.text ?? ""),
        )
        .join("");
      if (!raw) throw new ProviderError("Brak tekstowej odpowiedzi API.");
      return {
        raw,
        usage: {
          inputTokens: data.usage.input_tokens,
          outputTokens: data.usage.output_tokens,
          reservedMicroUsd,
        },
      };
    },
  };
}
