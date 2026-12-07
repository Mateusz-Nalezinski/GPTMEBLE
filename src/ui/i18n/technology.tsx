import { getLocale, translate, useI18n, type Locale } from "./index";
import { technologyCopy } from "./technology-copy";
import { technologyPatterns } from "./technology-patterns";
import {
  renderSheetSvg,
  type SheetDrawing,
} from "../../hardware/technology/drawing";

const drawingWords: Readonly<Record<string, string>> = {
  "Lokalne współrzędne UVN w mm. Widok B jest lustrzanym widokiem fizycznej tylnej powierzchni. Dane produkcyjne nie są zatwierdzone.":
    "Local UVN coordinates in mm. View B mirrors the physical back face. Production data is not approved.",
  "Dalsze oznaczenia: tabela operacji": "Further callouts: operation table",
  "NIEKOMPLETNE / BŁĄD": "INCOMPLETE / ERROR",
  "zweryfikowana geometria": "verified geometry",
  "Nie istnieje wskazana formatka.": "The specified panel does not exist.",
  "Operacja poza obrysem formatki.": "Operation outside the panel boundary.",
  "Powierzchnia ": "Face ",
  "Operacje: ": "Operations: ",
  "Okucie: ": "Hardware: ",
  " | mocowania: ": " | fastenings: ",
  " | okleiny: ": " | edge bands: ",
  " | materiał: ": " | material: ",
  " | słoje: ": " | grain: ",
  " — technologia": " — technology",
  przelot: "through",
  "Lewy bok": "Left side",
  "Prawy bok": "Right side",
  "Wieniec górny": "Top panel",
  "Wieniec dolny": "Bottom panel",
  Plecy: "Back panel",
  Półka: "Shelf",
  Przegroda: "Divider",
  Drzwi: "Doors",
  Front: "Front",
};
const replacements = Object.entries({
  ...technologyCopy,
  ...drawingWords,
}).sort((a, b) => b[0].length - a[0].length);
const patterns = technologyPatterns.map(([source, target]) => ({
  expression: new RegExp(
    "^" +
      source
        .split(/\{p\d+\}/)
        .map((part) => part.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"))
        .join("([^\\n]{0,400}?)") +
      "$",
  ),
  target,
}));
/** Localized presentation; never written back into a project, error or production DTO. */
export function technicalText(
  raw: string,
  language: Locale = getLocale(),
): string {
  if (language !== "en") return raw;
  if (technologyCopy[raw]) return technologyCopy[raw];
  for (const { expression, target } of patterns) {
    const match = raw.match(expression);
    if (match)
      return target.replace(/\{p(\d+)\}/g, (_, index: string) =>
        technicalText(match[Number(index) + 1], language),
      );
  }
  let text = raw;
  for (const [source, target] of replacements) {
    if (text.includes(source)) text = text.split(source).join(target);
  }
  return text;
}
export function TechnicalMessage({
  diagnostic,
}: {
  diagnostic: { message: string; code?: string };
}) {
  useI18n();
  const text = technicalText(diagnostic.message);
  const untranslated = getLocale() === "en" && /[ąćęłńóśźż]/i.test(text);
  return (
    <>
      <span>{untranslated ? translate("error.generic") : text}</span>
      {getLocale() === "en" && (
        <details className="product-raw-diagnostic">
          <summary>
            {translate("error.raw")}
            {diagnostic.code ? ` · ${diagnostic.code}` : ""}
          </summary>
          <p lang="pl">{diagnostic.message}</p>
        </details>
      )}
    </>
  );
}
/** Translate only SVG text nodes after the safe renderer, never attributes, IDs or numbers. */
export function localizedDrawing(drawing: SheetDrawing) {
  const svg = renderSheetSvg(drawing, { callouts: true });
  if (getLocale() === "pl") return svg;
  const doc = new DOMParser().parseFromString(svg, "image/svg+xml");
  const walker = doc.createTreeWalker(doc, NodeFilter.SHOW_TEXT);
  while (walker.nextNode()) {
    const node = walker.currentNode;
    if (node.parentElement?.tagName !== "style")
      node.textContent = technicalText(node.textContent ?? "");
  }
  return new XMLSerializer().serializeToString(doc);
}
