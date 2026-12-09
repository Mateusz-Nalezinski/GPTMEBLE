import type { EquipmentChoice } from "../../domain/equipment";
import {
  collectFacts,
  productKey,
  type HardwareCatalogue,
} from "../../hardware/catalogue/library";
import type { CatalogueProduct } from "../../hardware/catalogue/schema";
export type CatalogueEntry = ReturnType<HardwareCatalogue["get"]>;
export interface SelectionTrace {
  id: string;
  rule: "requirements-rank@1";
  mode: EquipmentChoice["mode"];
  selected?: string;
  candidates: Array<{
    key: string;
    score: number;
    eligible: boolean;
    reason: string;
  }>;
}
/** Compatibility is a gate, then preferences, conflicts, complete data, stable key. Never array order. */
export function selectEquipment(
  library: HardwareCatalogue,
  choice: EquipmentChoice,
  family: CatalogueProduct["family"],
  fit: (entry: CatalogueEntry) => void,
  id: string,
  traces: SelectionTrace[],
): CatalogueEntry | undefined {
  const trace: SelectionTrace = {
    id,
    rule: "requirements-rank@1",
    mode: choice.mode,
    candidates: [],
  };
  traces.push(trace);
  if (choice.mode === "none" || choice.mode === "generic") return;
  const products =
    choice.mode === "manual"
      ? [library.get(choice.product).product]
      : library.data.products.filter((p) => p.family === family);
  for (const product of products) {
    const entry = library.get(product),
      key = productKey(product);
    let reason = "Zgodna rodzina i geometria; ranking kompletności danych.";
    let eligible = true;
    try {
      if (product.family !== family)
        throw new Error("Niezgodna rodzina produktu.");
      fit(entry);
    } catch (e) {
      eligible = false;
      reason = e instanceof Error ? e.message : "Niezgodność.";
    }
    const preferred =
      choice.mode === "auto"
        ? (choice.preferred?.findIndex((p) => productKey(p) === key) ?? -1)
        : -1;
    const facts = collectFacts(product);
    const confirmed = facts.filter(
      (f) => f.fact.state === "known" && f.fact.verification !== "approximate",
    ).length;
    const score =
      (preferred < 0 ? 0 : (10 - preferred) * 100000) -
      product.conflicts.length * 10000 +
      Object.values(entry.readiness).filter(Boolean).length * 100 +
      confirmed;
    trace.candidates.push({ key, score, eligible, reason });
  }
  trace.candidates.sort(
    (a, b) =>
      Number(b.eligible) - Number(a.eligible) ||
      b.score - a.score ||
      (a.key < b.key ? -1 : a.key > b.key ? 1 : 0),
  );
  const winner = trace.candidates.find((c) => c.eligible);
  if (!winner)
    throw new Error(
      (choice.mode === "manual"
        ? "Ręczny wybór zachowany: "
        : "Brak zgodnego doboru: ") +
        (trace.candidates[0]?.reason ?? "brak profilu rodziny."),
    );
  trace.selected = winner.key;
  return library.get(products.find((p) => productKey(p) === winner.key)!);
}
