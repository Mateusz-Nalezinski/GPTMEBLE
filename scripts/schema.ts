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
} from "../src/ai/equipment-contract";
import { projectV2Schema } from "../src/domain/schema";
import { getCommandSchemaV2 } from "../src/api/commands";
mkdirSync("public/schema", { recursive: true });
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
writeFileSync(
  "examples/cabinet-equipment.v2.json",
  JSON.stringify(equipmentProjectExample, null, 2) + "\n",
);
