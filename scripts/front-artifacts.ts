import { frontSystemSchema } from "../src/hardware/authoring/front-system-schema";
import { rigidHingeGuide } from "../src/hardware/authoring/rigid-hinge-guide";
import { frontReferences } from "../src/hardware/authoring/front-references";
import { mkdirSync, writeFileSync } from "node:fs";
import { z } from "zod";
import { sectionFrontSchema } from "../src/domain/section-fronts";
import {
  projectV3Schema,
  validateSupportedProject,
} from "../src/domain/schema";
export const frontExamples = [
  "fold-up",
  "up-over",
  "parallel-up",
  "fixed",
  "swing",
].map((mechanism, i) => ({
  schemaVersion: 3,
  objects: [
    {
      id: "cabinet",
      type: "cabinet.basic",
      params: {
        width: 600,
        height: 700,
        depth: 350,
        shelfCount: 0,
        doorCount: 0,
      },
    },
  ],
  layouts: [
    {
      layoutVersion: 3,
      cabinetId: "cabinet",
      modules: [],
      fronts: [
        {
          id: "front",
          frontVersion: 3,
          mechanism,
          hardwareSystem: { mode: "auto" },
          kind: mechanism === "swing" ? "double" : "single",
          target: "root",
          ...(i === 0 ? { division: 0.6 } : {}),
        },
      ],
    },
  ],
}));
export function generateFrontArtifacts() {
  mkdirSync("public/fronts", { recursive: true });
  for (const [i, p] of frontExamples.entries()) {
    const checked = validateSupportedProject(p);
    if (!checked.ok) throw Error(JSON.stringify(checked.errors));
    writeFileSync(
      `examples/front-${p.layouts[0].fronts[0].mechanism}.v3.json`,
      JSON.stringify(p, null, 2) + "\n",
    );
    if (i === 0)
      writeFileSync(
        "public/fronts/folding.v3.json",
        JSON.stringify(p, null, 2) + "\n",
      );
  }
  const quick = `# GPTMEBLE — fronty: Quick Start dla ChatGPT\n\nZwróć sam JSON projektu. Zachowuj istniejące ID i nie przeliczaj płyt, wkrętów ani otworów. Projekt schemaVersion3, layoutVersion3, frontVersion3. Wybierz mechanism: swing, lift-up, drop-down, fold-up, up-over, parallel-up, fixed. Fold-up: single, dwie rzeczywiste formatki a (górna) i b (dolna), jeden zespół. Double jest pionowym podziałem drzwi swing.\n\nPomiń niepotrzebne pola: gap domyślnie3 mm; thickness dziedziczy korpus; division0.5. Gaps pozwala nadpisać left/right/top/bottom/between. PanelOverrides.a/b: materiał, grubość, słoje i okleiny. Fit overlay/inset. Depth obejmuje najgrubszy front nakładany. Jednostki mm, X szerokość, Y wysokość, Z głębokość, front +Z.\n\nhardwareSystem.mode auto/manual/generic/none. Nie zamieniaj ręcznego SKU. Manual zawiera dokładną definicję authoringVersion2, nie samą nazwę. Nie podawaj zgadywanej masy: massKg zawiera akcesoria, albo jawne densityKgM3 + accessoryMassKg. Dla reguły HK wymagającej podwójnego uchwytu dodatkowo handleMassKg. Unknown nie oznacza0. Ruch nowych klap jest koncepcyjny, dopóki rzeczywisty zestaw nie zostanie udokumentowany i zweryfikowany; nie deklaruj produkcji. Push wymaga zgodnego zestawu i luzu.\n\nPrzykład krótkiej intencji:\n\n\`\`\`json\n${JSON.stringify(frontExamples[0], null, 2)}\n\`\`\`\n\nRozszerzony kontrakt: FRONT_AI_CONTRACT.md. Tworzenie okuć z PDF: HARDWARE_AI_CONTRACT.md. Oba generowane z bieżącego kodu.\n`;
  writeFileSync("docs/FRONT_QUICK_START.md", quick);
  writeFileSync("public/fronts/QUICK_START.md", quick);
  const hardwareText = `# Hardware Authoring v2 — Front system\n\nRead the complete contract. Return one closed JSON definition, authoringVersion:2, template front.system@1. No scripts, URLs that load code or meshes. Source every technical fact with exact SKU, PDF page, revision and hash if available. Missing or contradictory data: unknown/conflict. Never infer screws from pilot diameter. Visual dimensions do not qualify manufacturing. This package is generated from code.\n\nUnits mm / deg / count / scalar / kg / kg/m3 / kg-mm. Context read-only parameters: width,height,depth,frontThickness,massKg,powerFactor,pAWidth,pAHeight,pAThickness,pBWidth,pBHeight,pBThickness. Context means actual resolved furniture dimensions, not manufacturer evidence. Define compatibility with explicit min/max fact references; omitted limit is not an invented zero. HF total mass includes handle; unequal upper panel must obey the actual product documentation.\n\nRoles: panel.a/b, support.left/right/top/bottom. Anchors use actual sheet A/B/U0/U1/V0/V1 and physical UVN (see front contract), N offset along inward face normal. Geometry offset is a low corner in cabinet XYZ; it is visual only, separate from control flag and operations. OpeningModes defaults to handle/edge; push must be explicitly confirmed, with minimumGap fact if required. Revolute joints use X/Y and degrees, prismatic joints use Z and mm travel (angle field names the travel reference). Joints form a bounded acyclic graph (max12); parent pivots are stored in the CLOSED cabinet frame. All joints share assembly opening 0–1. Optional panel binds a real board, omitted panel is a rigid hardware member. A geometry motion references a joint ID. No telescoping rigid arms. Unknown axes: mechanics.mode unknown, no invented joints; conceptual furniture preview remains labelled. Approximate is not verified OEM motion or clearance certification. Unknown or incomplete joint graphs cannot partially replace the front graph.\n\nOperations are references to technical parameters; untrusted coordinates remain unknown and generate no fictional bore. Round operations only in this template revision (no JSON Boolean geometry). Fasteners use actual anchor, inward axis, stack thickness, length convention and separately documented head/shaft dimensions; unknown values produce no specified screw. Depth and margins remain subject to the shared technology validator. Do not copy a synthetic example as OEM evidence.\n\nImport from the front property panel (or existing Hardware Lab), validate and assign. Exact definition is embedded in frontVersion3.hardwareSystem; export/import/undo require no local library. A changed definition needs a new product version. Manual incompatibility is reported and never silently replaced. Automatic selection ranks compatibility, complete component references and known facts deterministically; a partial set is not ordering-ready.\n\n${rigidHingeGuide}\n\n## Schema generated from current definitions\n\n\`\`\`json\n${JSON.stringify(z.toJSONSchema(frontSystemSchema, { io: "input" }), null, 2)}\n\`\`\`\n\n## Source-backed partial references (not production-qualified)\n\n${frontReferences()
    .map((d) => "```json\n" + JSON.stringify(d, null, 2) + "\n```")
    .join("\n\n")}\n`;
  writeFileSync(
    "docs/hardware/authoring/FRONT_SYSTEM_AI_CONTRACT.md",
    hardwareText,
  );
  writeFileSync("public/fronts/HARDWARE_AI_CONTRACT.md", hardwareText);
  writeFileSync(
    "public/schema/hardware-front-system.v2.json",
    JSON.stringify(
      z.toJSONSchema(frontSystemSchema, { io: "input" }),
      null,
      2,
    ) + "\n",
  );
  for (const d of frontReferences())
    writeFileSync(
      `public/fronts/${d.product.sku}.v${d.product.version}.json`,
      JSON.stringify(d, null, 2) + "\n",
    );
  const text = `# GPTMEBLE — FrontAssembly v3 / FRONT COMPLETE\n\nTo instrukcja nowego kontraktu frontVersion:3 w projekcie schemaVersion:3/layoutVersion:3. Stare projekty i frontVersion2 zachowują znaczenie. Nie dodawaj mechanizmów do starego v1/v2. Nie obliczaj współrzędnych okuć, wkrętów ani wierceń.\n\nWybierz mechanism: swing, lift-up (HK-type), drop-down, fold-up (HF-type), up-over (HS-type), parallel-up (HL-type), fixed. Są to typy zachowania, nie deklaracja zgodności z produktem Blum. Fold-up jest jednym zespołem single z dwiema formatkami a/b. Double ma dwie pionowe płyty otwierane niezależnie. Division oznacza udział pierwszej płyty w świetle po odjęciu szczeliny środkowej; w fold-up pierwsza płyta jest górna.\n\nJednostki mm, X szerokość, Y do góry, Z głębokość, front +Z. Gabaryt depth obejmuje najgrubszy front nakładany; wnętrze cofa się lokalnie za wpustem. Thickness frontu jest niezależne od korpusu; panelOverrides.a/b pozwala nadpisać grubość i materiał. Gaps: left/right/top/bottom/between; pominięte dziedziczą gap (domyślnie3). Płyty obramowania dochodzą do czoła, płyty za wpustem pozostają cofnięte.\n\nNie zgaduj gęstości ani masy. MassKg jest jawnym wejściem użytkownika obejmującym akcesoria. Alternatywa: densityKgM3 + accessoryMassKg, również jawne dane użytkownika. Sam dobór geometryczny nie dowodzi nośności. Mechanika nowych klap jest koncepcyjna, nie OEM. Brak danych mocowań = unknown, brak fikcyjnych otworów. Push wymaga osobnego zweryfikowanego zestawu; sama zmiana opening nie zatwierdza mechaniki.\n\nZmiana istniejącego projektu: zachowaj ID korpusów, modułów i frontów, wersje i definicje okuć z opakowania hardwareProjectVersion. Edytuj intencję w layouts[].fronts[], nie generuj Part ani meshów. Nie zastępuj ręcznie wybranego SKU. Eksport/import/undo używają tego samego resolvera.\n\n## Minimalny poprawny przykład\n\n\`\`\`json\n${JSON.stringify(frontExamples[0], null, 2)}\n\`\`\`\n\n## Rzeczywisty schemat frontu z kodu\n\n\`\`\`json\n${JSON.stringify(z.toJSONSchema(sectionFrontSchema, { io: "input" }), null, 2)}\n\`\`\`\n\n## Schemat projektu z kodu\n\n\`\`\`json\n${JSON.stringify(z.toJSONSchema(projectV3Schema, { io: "input" }), null, 2)}\n\`\`\`\n`;
  writeFileSync("docs/FRONT_AI_CONTRACT.md", text);
  writeFileSync("public/fronts/AI_CONTRACT.md", text);
}
