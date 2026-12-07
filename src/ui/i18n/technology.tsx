import { getLocale, translate, useI18n, type Locale } from "./index";
import { localeDefinitions } from "./config";
import {
  renderSheetSvg,
  type SheetDrawing,
} from "../../hardware/technology/drawing";

const presentations = new Map(
  localeDefinitions.map((definition) => [
    definition.id,
    {
      copy: definition.technology.copy,
      replacements: Object.entries(definition.technology.copy).sort(
        (a, b) => b[0].length - a[0].length,
      ),
      patterns: definition.technology.patterns.map(([source, target]) => ({
        expression: new RegExp(
          "^" +
            source
              .split(/\{p\d+\}/)
              .map((part) => part.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"))
              .join("([^\\n]{0,400}?)") +
            "$",
        ),
        target,
      })),
    },
  ]),
);
/** Localized presentation; never written back into a project, error or production DTO. */
export function technicalText(
  raw: string,
  language: Locale = getLocale(),
): string {
  const presentation = presentations.get(language);
  if (!presentation) return raw;
  if (Object.hasOwn(presentation.copy, raw)) return presentation.copy[raw];
  for (const { expression, target } of presentation.patterns) {
    const match = raw.match(expression);
    if (match)
      return target.replace(/\{p(\d+)\}/g, (_, index: string) =>
        technicalText(match[Number(index) + 1], language),
      );
  }
  let text = raw;
  for (const [source, target] of presentation.replacements) {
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
  const untranslated = getLocale() !== "pl" && /[ąćęłńóśźż]/i.test(text);
  return (
    <>
      <span>{untranslated ? translate("error.generic") : text}</span>
      {getLocale() !== "pl" && (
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
