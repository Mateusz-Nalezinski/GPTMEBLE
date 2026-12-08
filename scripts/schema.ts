import { generateFrontArtifacts } from "./front-artifacts";
import { generateAuthoringArtifacts } from "./authoring-artifacts";
import { mkdirSync, writeFileSync } from "node:fs";
import { getProjectSchema, presetSchema } from "../src/domain/schema";
import { z } from "zod";
import { createGptInstructions } from "../src/api/prompt";
import { getCommandSchema } from "../src/api/commands";
import { createAiDocumentation } from "../src/ai/contract";
import { generateBenchmarkArtifacts } from "./benchmark-artifacts";
import { generateTestingArtifacts } from "./testing-artifacts";
import { generateHardwareArtifacts } from "./hardware-artifacts";
import {
  createEquipmentInstructions,
  equipmentProjectExample,
  createQuickStart,
  coreEquipmentProjectExamples,
} from "../src/ai/equipment-contract";
import { gtvCoreCatalogueInput } from "../src/hardware/catalogue/gtv-core";
import { coreEquipmentCatalogue } from "../src/engine/cabinet/equipment";
import { projectV2Schema, projectV3Schema } from "../src/domain/schema";
import { getCommandSchemaV2, getCommandSchemaV3 } from "../src/api/commands";
mkdirSync("public/schema", { recursive: true });
writeFileSync(
  "public/schema/project.v3.json",
  JSON.stringify(z.toJSONSchema(projectV3Schema, { io: "input" }), null, 2) +
    "\n",
);
writeFileSync(
  "public/schema/command.v3.json",
  JSON.stringify(getCommandSchemaV3(), null, 2) + "\n",
);
writeFileSync(
  "public/schema/project.v1.json",
  JSON.stringify(getProjectSchema(), null, 2) + "\n",
);
writeFileSync(
  "public/schema/command.v1.json",
  JSON.stringify(getCommandSchema(), null, 2) + "\n",
);
writeFileSync(
  "public/schema/preset.v1.json",
  JSON.stringify(z.toJSONSchema(presetSchema), null, 2) + "\n",
);
writeFileSync("docs/CHATGPT_PROMPT.txt", createGptInstructions());
writeFileSync("docs/AI_CONTRACT.md", createAiDocumentation());
generateBenchmarkArtifacts();
generateTestingArtifacts();
generateHardwareArtifacts();
writeFileSync(
  "public/schema/project.v2.json",
  JSON.stringify(z.toJSONSchema(projectV2Schema, { io: "input" }), null, 2) +
    "\n",
);
writeFileSync(
  "public/schema/command.v2.json",
  JSON.stringify(getCommandSchemaV2(), null, 2) + "\n",
);
writeFileSync("docs/AI_CONTRACT_V2.md", createEquipmentInstructions());
writeFileSync("docs/CHATGPT_QUICK_START.md", createQuickStart());
writeFileSync(
  "public/hardware/gtv.2.1.0.json",
  JSON.stringify(gtvCoreCatalogueInput(), null, 2) + "\n",
);
writeFileSync(
  "docs/hardware/CORE_COMPLETENESS.md",
  "# Katalog2.1.0 — uzupełnienia E1\n\nWygenerowano z rzeczywistych definicji. Bazowe95 wpisów pozostaje bez zmian. 97 definicji / 96 SKU; zero zatwierdzonych do produkcji.\n\n" +
    coreEquipmentCatalogue()
      .data.products.filter((p) => p.version === 2 || p.sku === "ZM-FCHC090BEO")
      .map((p) => {
        const entry = coreEquipmentCatalogue().get(p);
        return (
          `## ${p.sku}@${p.version}\n\nGotowość: ${JSON.stringify(entry.readiness)}\n\n` +
          entry.missing.map((path) => `- ${path}`).join("\n") +
          "\n"
        );
      })
      .join("\n"),
);
coreEquipmentProjectExamples.forEach((example, i) =>
  writeFileSync(
    `examples/cabinet-${i === 0 ? "adjustable" : "fixed"}.v2.json`,
    JSON.stringify(example, null, 2) + "\n",
  ),
);
writeFileSync(
  "examples/cabinet-equipment.v2.json",
  JSON.stringify(equipmentProjectExample, null, 2) + "\n",
);

generateAuthoringArtifacts();

generateFrontArtifacts();
