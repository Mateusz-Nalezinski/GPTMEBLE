import { mkdirSync, writeFileSync, readFileSync, existsSync } from "node:fs";
import { createHash } from "node:crypto";
import { z } from "zod";
import { testingCatalog, groups } from "../src/benchmarks/testing/catalog";
import {
  archiveSchema,
  contractHash,
  testingHash,
  caseHash,
} from "../src/benchmarks/testing/protocol";
const json = (p: string, v: unknown) =>
  writeFileSync(p, JSON.stringify(v, null, 2) + "\n");
export function generateTestingArtifacts() {
  mkdirSync("benchmarks/testing", { recursive: true });
  mkdirSync("public/testing-assets", { recursive: true });
  json("benchmarks/testing/cases.v1.json", {
    formatVersion: 1,
    cases: testingCatalog,
  });
  json("benchmarks/testing/manifest.json", {
    formatVersion: 1,
    contractHash: contractHash(),
    suiteHash: testingHash(),
    cases: Object.fromEntries(testingCatalog.map((c) => [c.id, caseHash(c)])),
  });
  json("benchmarks/testing/history.schema.json", z.toJSONSchema(archiveSchema));
  writeFileSync(
    "docs/TEST_CASES.md",
    "# AI Testing Lab — katalog przypadków\n\nGenerowane z src/benchmarks/testing/catalog.ts. 70 scenariuszy, 79 kroków. Oczekiwania służą wyłącznie ocenie i nigdy nie są częścią publicPrompt.\n\n| ID | Grupa | Tytuł | Kroki | Zestawy | Oczekiwanie |\n|---|---|---|---|---|---|\n" +
      testingCatalog
        .map(
          (c) =>
            `| ${c.id} | ${groups[c.group]} | ${c.title} | ${c.steps.length} | ${c.suites.join(", ")} | ${c.steps.map((s) => s.expected.kind).join(" → ")} |`,
        )
        .join("\n") +
      "\n\nH03 wymaga fotografii użytkownika o potwierdzonych parametrach. Dołączony render nie zastępuje zdjęcia; bez fotografii próba jest SKIPPED. Każdy niezależny scenariusz i każde powtórzenie używają nowej rozmowy; kroki I01–I03 pozostają w tej samej rozmowie.\n",
  );
  const front = (x = 80, y = 70, w = 180, h = 350, drawers = false) =>
    `<g transform="translate(${x} ${y})"><polygon points="0,0 40,-25 ${w + 40},-25 ${w},0" fill="#e6dfcc"/><polygon points="${w},0 ${w + 40},-25 ${w + 40},${h - 25} ${w},${h}" fill="#cfc6b2"/><rect width="${w}" height="${h}" fill="#f2eadc"/>${drawers ? [1, 2].map((n) => `<path d="M0 ${(h * n) / 3}h${w}"/><path d="M70 ${(h * n) / 3 - 35}h40"/>`).join("") : `<path d="M${w / 2} 0v${h}"/><path d="M${w / 2 - 9} 150v35 M${w / 2 + 9} 150v35"/>`}</g>`;
  const dims =
    '<text x="115" y="465">900 mm</text><text x="325" y="250">2100 mm</text><text x="250" y="32">400 mm</text><text x="40" y="505">Płyta 18 mm · plecy 3 mm · 5 półek · 2 drzwi · szczeliny 3 mm</text>';
  const base = (content: string, title: string) =>
    `<svg xmlns="http://www.w3.org/2000/svg" width="900" height="560" viewBox="0 0 900 560"><rect width="900" height="560" fill="#faf8f2"/><g stroke="#243f35" stroke-width="2" stroke-linejoin="round" font-family="sans-serif" font-size="18"><text x="30" y="28" stroke="none" fill="#243f35">${title}</text>${content}</g><text x="30" y="545" font-family="sans-serif" font-size="13" fill="#46574b">GPTMEBLE — syntetyczny materiał testowy; nie fotografia rzeczywistego mebla.</text></svg>\n`;
  const content: Record<string, string> = {
    sketch: base(
      front() +
        [1, 2, 3, 4, 5]
          .map(
            (i) =>
              `<path d="M80 ${70 + (i * 350) / 6}h180" stroke-dasharray="6 7"/>`,
          )
          .join("") +
        dims,
      "Szkic odręczny z wymiarami",
    ),
    technical: base(
      front() +
        dims +
        '<rect x="510" y="70" width="80" height="350" fill="none"/><text x="505" y="465">BOK 400</text>',
      "Rysunek techniczny",
    ),
    reference: base(
      front(),
      "Obraz referencyjny — render ilustracyjny bez skali",
    ),
    row: base(
      front(40, 100) +
        front(310, 100) +
        front(580, 100) +
        '<text x="300" y="505">Łącznie 2700 × 2100 × 400 mm</text>',
      "Wizualizacja trzech szafek",
    ),
    drawers: base(front(80, 70, 180, 350, true), "Elementy wysuwane"),
    ambiguous: base(
      '<path d="M100 120h500v240H100z M280 120v240 M100 240h500" fill="#e8e0cd"/>',
      "Fragment bez skali i granic poszczególnych obiektów",
    ),
  };
  for (const [name, svg] of Object.entries(content))
    writeFileSync(`public/testing-assets/${name}.svg`, svg);
  json("public/testing-assets/manifest.json", {
    formatVersion: 1,
    assets: Object.keys(content).map((name) => {
      const path = `public/testing-assets/${name}.png`;
      return {
        file: `${name}.png`,
        kind: "synthetic",
        sha256: existsSync(path)
          ? createHash("sha256").update(readFileSync(path)).digest("hex")
          : null,
      };
    }),
  });
}
