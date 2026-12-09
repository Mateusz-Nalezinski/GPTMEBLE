import { mkdirSync, writeFileSync } from "node:fs";
import { hardwareAiContract } from "../src/hardware/authoring/contract";
import {
  definitionSchema,
  compileDefinition,
} from "../src/hardware/authoring/compiler";
import {
  hingeDefinition,
  extendedDefinition,
  syntheticDefinition,
} from "../src/hardware/authoring/examples";
export function generateAuthoringArtifacts() {
  for (const path of [
    "public/hardware/authoring",
    "examples/hardware/authoring",
  ])
    mkdirSync(path, { recursive: true });
  const guide = hardwareAiContract();
  for (const path of [
    "docs/hardware/authoring/HARDWARE_AI_CONTRACT.md",
    "public/hardware/authoring/HARDWARE_AI_CONTRACT.md",
  ])
    writeFileSync(path, guide);
  writeFileSync(
    "public/hardware/authoring/definition.v1.schema.json",
    JSON.stringify(definitionSchema(), null, 2) + "\n",
  );
  const examples = {
    "gtv-fchc090": hingeDefinition(),
    "synthetic-extended": extendedDefinition(),
    "synthetic-slide": syntheticDefinition("slide.ball"),
    "synthetic-handle": syntheticDefinition("handle.bar"),
  };
  for (const [name, d] of Object.entries(examples)) {
    compileDefinition(d);
    const json = JSON.stringify(d, null, 2) + "\n";
    writeFileSync(`examples/hardware/authoring/${name}.json`, json);
    writeFileSync(`public/hardware/authoring/${name}.json`, json);
  }
  writeFileSync(
    "docs/hardware/authoring/PACKAGE_METRICS.json",
    JSON.stringify(
      {
        measurement: "UTF-8 bytes; not token estimate",
        contractBytes: Buffer.byteLength(guide),
        schemaBytes: Buffer.byteLength(
          JSON.stringify(definitionSchema(), null, 2) + "\n",
        ),
        exampleBytes: Object.fromEntries(
          Object.entries(examples).map(([k, v]) => [
            k,
            Buffer.byteLength(JSON.stringify(v, null, 2) + "\n"),
          ]),
        ),
        errorReportBytes: Buffer.byteLength(
          JSON.stringify({
            reportVersion: 1,
            issues: [
              {
                path: "parameters.cupDepth",
                code: "REF",
                expected: "existing parameter",
              },
            ],
          }),
        ),
        externalChatGptTest: "NOT_RUN",
      },
      null,
      2,
    ) + "\n",
  );
}
