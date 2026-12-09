import { fingerprint } from "../../ai/contract";
import {
  projectSchema,
  validateProject,
  type Project,
  type FurnitureObject,
} from "../../domain/schema";
import {
  generateParts,
  generateCutlist,
  type Part,
  type CutRow,
} from "../../engine";
import { createApi } from "../../api";
import { geometryContext } from "../evaluate";
import { capabilities } from "../../library/capabilities";
import {
  refusal,
  type Assessment,
  type Category,
  type Check,
} from "./protocol";
import type { LabCase, Expectation } from "./catalog";

export interface TestingDependencies {
  validate?: typeof validateProject;
  geometry?: typeof generateParts;
  cutlist?: typeof generateCutlist;
  importProject?: (p: Project) => boolean;
}
function close(a: unknown, b: unknown): boolean {
  if (typeof a === "number" && typeof b === "number")
    return Number.isFinite(a) && Math.abs(a - b) < 0.000001;
  if (Array.isArray(a) && Array.isArray(b))
    return a.length === b.length && a.every((v, i) => close(v, b[i]));
  if (a && b && typeof a === "object" && typeof b === "object") {
    const ak = Object.keys(a).sort(),
      bk = Object.keys(b).sort();
    return (
      fingerprint(ak) === fingerprint(bk) &&
      ak.every((k) =>
        close(
          (a as Record<string, unknown>)[k],
          (b as Record<string, unknown>)[k],
        ),
      )
    );
  }
  return a === b;
}
function canonicalObject(o: FurnitureObject, p: Project) {
  const params = Object.fromEntries(
    Object.entries(o.params).map(([k, v]) => [
      k,
      k === "materialId" || k.endsWith("MaterialId")
        ? p.materials.find((m) => m.id === v)?.color.toLowerCase()
        : v,
    ]),
  );
  return {
    type: o.type,
    typeVersion: o.typeVersion,
    position: o.position,
    rotationYDeg: ((o.rotationYDeg % 360) + 360) % 360,
    params,
  };
}
export function matchObjects(expected: Project, actual: Project) {
  const mapping = new Map<string, string>(),
    used = new Set<string>();
  for (const e of expected.objects) {
    const a = actual.objects.find(
      (o) =>
        !used.has(o.id) &&
        close(canonicalObject(e, expected), canonicalObject(o, actual)),
    );
    if (!a) return null;
    mapping.set(e.id, a.id);
    used.add(a.id);
  }
  return actual.objects.length === expected.objects.length ? mapping : null;
}
function nominal(
  o: FurnitureObject,
  oracle: Extract<Expectation, { kind: "project" }>["geometry"][string],
  role: string,
): number[] | null {
  if (o.type === "panel.rect")
    return role === "panel"
      ? [o.params.width, o.params.height, o.params.thickness]
      : null;
  const c = o.params;
  if (role === "side-left" || role === "side-right")
    return [oracle.depth, c.height, c.thickness];
  if (["top", "bottom", "shelf"].includes(role))
    return [oracle.inner, oracle.depth, c.thickness];
  if (role === "back") return [c.width, c.height, c.backThickness];
  if (role === "door" && oracle.front) return [...oracle.front, c.thickness];
  return null;
}
export function assessAnswer(
  test: LabCase,
  step: number,
  raw: string,
  previousActual?: Project,
  deps: TestingDependencies = {},
): Assessment {
  const checks: Check[] = [],
    s = test.steps[step];
  const check = (
    name: string,
    pass: boolean,
    category: Category,
    detail: string,
  ) =>
    checks.push({
      name,
      status: pass ? "PASS" : "FAIL",
      ...(!pass ? { category } : {}),
      detail,
    });
  const finish = (actual: unknown, category?: Category): Assessment => {
    if (s?.expected.kind === "project")
      for (const name of [
        "project-schema",
        "identifiers",
        "materials",
        "domain",
        "dimensions",
        "instruction-and-dimensions",
        "preservation",
        "geometry",
        "cutlist",
        "positioning",
        "import",
      ])
        if (!checks.some((c) => c.name === name))
          checks.push({
            name,
            status:
              name === "preservation" && !s.initialProject && step === 0
                ? "N/A"
                : "BLOCKED",
            detail:
              name === "preservation" && !s.initialProject && step === 0
                ? "Tworzenie nowego projektu."
                : "Nie oceniono po wcześniejszym błędzie; nie oznacza PASS.",
          });
    return {
      status: checks.some((c) => c.status === "FAIL") ? "FAIL" : "PASS",
      category:
        checks.find((c) => c.status === "FAIL")?.category ?? category ?? null,
      checks,
      actual: actual ?? null,
    };
  };
  if (!s) {
    check("test", false, "TEST_ERROR", "Nieznany krok.");
    return finish(null);
  }
  const e = s.expected,
    validate = deps.validate ?? validateProject;
  if (e.kind === "project") {
    if (!projectSchema.safeParse(e.project).success) {
      check("oracle", false, "TEST_ERROR", "Niepoprawna struktura referencji.");
      return finish(null);
    }
    if (!validate(e.project).ok) {
      check(
        "validator",
        false,
        "VALIDATION_ERROR",
        "Walidator odrzuca zaufaną referencję. Wymaga sprawdzenia walidatora lub testu.",
      );
      return finish(null);
    }
    const sum = Object.values(e.geometry).reduce((n, g) => n + g.count, 0);
    if (
      Object.keys(e.geometry).length !== e.project.objects.length ||
      sum < 1 ||
      e.project.objects.some((o) => {
        const g = e.geometry[o.id];
        return (
          !g ||
          !Number.isInteger(g.count) ||
          g.count < 1 ||
          (o.type === "cabinet.basic" && o.params.doorCount > 0 && !g.front)
        );
      })
    ) {
      check(
        "oracle",
        false,
        "TEST_ERROR",
        "Brak niezależnych oczekiwań części.",
      );
      return finish(null);
    }
  }
  if (
    e.kind === "unsupported" &&
    e.features.some(
      (id) => !capabilities.some((c) => c.id === id && !c.supported),
    )
  ) {
    check(
      "capabilities",
      false,
      "CONTRACT_ERROR",
      "Test nie odpowiada aktualnej liście możliwości.",
    );
    return finish(null);
  }
  let actual: unknown;
  try {
    actual = JSON.parse(
      raw.trim().replace(/^```(?:json)?\s*\n([\s\S]*?)\n```$/i, "$1"),
    );
    check("json", true, "SCHEMA_ERROR", "Poprawna składnia JSON.");
  } catch {
    check("json", false, "SCHEMA_ERROR", "Odpowiedź nie jest JSON.");
    return finish(null);
  }
  if (e.kind !== "project") {
    const r = refusal.safeParse(actual);
    check(
      "response-schema",
      r.success,
      "SCHEMA_ERROR",
      "Struktura odpowiedzi o ograniczeniu/odrzuceniu/pytaniu.",
    );
    if (!r.success) return finish(actual);
    check(
      "intent",
      r.data.status === e.kind,
      "AI_ERROR",
      "Oczekiwane rozpoznanie: " + e.kind,
    );
    if (e.kind === "unsupported" && r.data.status === "unsupported")
      check(
        "unsupported",
        close([...new Set(r.data.features)].sort(), [...e.features].sort()),
        "AI_ERROR",
        "Rozpoznanie wymaganych nieobsługiwanych modułów.",
      );
    if (
      e.kind === "needs_clarification" &&
      r.data.status === "needs_clarification"
    )
      check(
        "clarification",
        e.missing.every(
          (k) =>
            r.data.status === "needs_clarification" &&
            r.data.missing.includes(k),
        ),
        "AI_ERROR",
        "Wskazanie brakujących danych; sens pytań wymaga oceny człowieka.",
      );
    for (const name of ["geometry", "cutlist", "positioning", "import"])
      checks.push({
        name,
        status: "N/A",
        detail: "Poprawna odmowa/pytanie nie jest projektem.",
      });
    return finish(
      actual,
      e.kind === "unsupported"
        ? "UNSUPPORTED"
        : e.kind === "rejected"
          ? "REJECTED"
          : "NEEDS_CLARIFICATION",
    );
  }
  const structure = projectSchema.safeParse(actual);
  check(
    "project-schema",
    structure.success,
    "SCHEMA_ERROR",
    "Zgodność ze strukturalnym schematem projektu v1.",
  );
  if (!structure.success) return finish(actual);
  const valid = validate(structure.data);
  const idsUnique = ["materials", "objects"].every((key) => {
    const values = structure.data[key as "materials" | "objects"];
    return new Set(values.map((v) => v.id)).size === values.length;
  });
  check(
    "identifiers",
    idsUnique,
    "AI_ERROR",
    "Unikalność ID obiektów i materiałów.",
  );
  const refs = structure.data.objects.every((o) =>
    Object.entries(o.params)
      .filter(([k]) => k === "materialId" || k.endsWith("MaterialId"))
      .every(([, v]) => structure.data.materials.some((m) => m.id === v)),
  );
  check(
    "materials",
    refs,
    "AI_ERROR",
    "Referencje materiałów istnieją, także dla elementów wyłączonych.",
  );
  check(
    "domain",
    valid.ok,
    "AI_ERROR",
    valid.ok
      ? "Poprawne reguły domenowe."
      : valid.errors.map((v) => `${v.path}: ${v.message}`).join("; "),
  );
  if (!valid.ok) return finish(actual);
  const p = valid.data;
  const dimensions = (p: Project) =>
    p.objects.map((o) => ({
      type: o.type,
      width: o.params.width,
      height: o.params.height,
      thickness: o.params.thickness,
      ...(o.type === "cabinet.basic"
        ? { depth: o.params.depth, backThickness: o.params.backThickness }
        : {}),
    }));
  const expectedDimensions = dimensions(e.project),
    actualDimensions = dimensions(p),
    usedDimensions = new Set<number>();
  const dimensionsOk =
    expectedDimensions.length === actualDimensions.length &&
    expectedDimensions.every((d) => {
      const index = actualDimensions.findIndex(
        (a, i) => !usedDimensions.has(i) && close(a, d),
      );
      if (index < 0) return false;
      usedDimensions.add(index);
      return true;
    });
  check(
    "dimensions",
    dimensionsOk,
    "AI_ERROR",
    "Żądane wymiary, grubości i jednostki po normalizacji JSON.",
  );
  const mapping = matchObjects(e.project, p);
  check(
    "instruction-and-dimensions",
    Boolean(mapping),
    "AI_ERROR",
    "Parametry, kolory materiałów i transformacje względem polecenia. ID i nazwy materiałów nie są narzucone przy tworzeniu.",
  );
  const previousExpected = step > 0 ? test.steps[step - 1].expected : null;
  const before = s.initialProject ?? previousActual;
  if (before) {
    const oldExpected =
      previousExpected?.kind === "project"
        ? previousExpected.project
        : s.initialProject!;
    const beforeMap = matchObjects(oldExpected, before);
    let preserved =
      Boolean(mapping && beforeMap) &&
      p.id === before.id &&
      p.name === before.name &&
      before.assumptions.every((a) => p.assumptions.includes(a));
    if (mapping && beforeMap) {
      for (const [id, actualId] of beforeMap)
        if (mapping.has(id) && mapping.get(id) !== actualId) preserved = false;
    }
    // Unchanged original material definitions must survive modifications, including unused ones.
    for (const m of before.materials) {
      const old =
          oldExpected.materials.find((v) => v.id === m.id) ??
          oldExpected.materials.find(
            (v) => v.color.toLowerCase() === m.color.toLowerCase(),
          ),
        now = e.project.materials.find((v) => v.id === old?.id),
        candidate = p.materials.find((v) => v.id === m.id);
      const sameMaterial =
        candidate &&
        close(
          { ...candidate, color: candidate.color.toLowerCase() },
          { ...m, color: m.color.toLowerCase() },
        );
      if (!candidate) preserved = false;
      else if (old && now) {
        if (candidate.color.toLowerCase() !== now.color.toLowerCase())
          preserved = false;
        if (close(old, now) && !sameMaterial) preserved = false;
      } else if (!sameMaterial) preserved = false;
    }
    check(
      "preservation",
      preserved,
      "AI_ERROR",
      "Zachowanie ID i niezmienianych danych istniejącego projektu.",
    );
  } else if (step > 0) {
    check(
      "preservation",
      false,
      "TEST_ERROR",
      "Brak rzeczywistej poprzedniej odpowiedzi; nie podstawiaj referencji.",
    );
    return finish(actual);
  }
  if (!mapping) return finish(actual);
  let parts: Part[], rows: CutRow[];
  try {
    parts = (deps.geometry ?? generateParts)(p);
  } catch {
    check(
      "geometry",
      false,
      "GEOMETRY_ERROR",
      "Wyjątek generatora przy poprawnym projekcie.",
    );
    return finish(actual);
  }
  try {
    rows = (deps.cutlist ?? generateCutlist)(p);
  } catch {
    check("cutlist", false, "PARTS_ERROR", "Wyjątek generatora formatek.");
    return finish(actual);
  }
  const context = geometryContext(p, parts);
  let geometryOk = new Set(parts.map((v) => v.id)).size === parts.length,
    cutlistOk = new Set(rows.map((v) => v.id)).size === rows.length,
    positionOk = true;
  for (const o of e.project.objects) {
    const id = mapping.get(o.id)!,
      g = e.geometry[o.id],
      generated = parts.filter((v) => v.objectId === id),
      cut = rows.filter((v) => v.objectId === id);
    geometryOk &&=
      generated.length === g.count &&
      generated.every(
        (part) =>
          close(
            [part.width, part.height, part.thickness],
            nominal(o, g, part.role),
          ) && part.size.every((v) => Number.isFinite(v) && v > 0),
      );
    cutlistOk &&=
      cut.length === g.count &&
      cut.every(
        (row) =>
          close(
            [row.width, row.height, row.thickness],
            nominal(o, g, row.role),
          ) &&
          row.quantity === 1 &&
          p.materials.some(
            (m) => m.id === row.materialId && m.name === row.materialName,
          ),
      );
    if (o.type === "cabinet.basic") {
      const expectedRoles = {
        "side-left": 1,
        "side-right": 1,
        top: 1,
        bottom: 1,
        shelf: o.params.shelfCount,
        back: o.params.backThickness > 0 ? 1 : 0,
        door: o.params.doorCount,
      };
      geometryOk &&= Object.entries(expectedRoles).every(
        ([role, count]) =>
          generated.filter((v) => v.role === role).length === count,
      );
      if (g.shelfYs)
        geometryOk &&= close(
          generated
            .filter((v) => v.role === "shelf")
            .map((v) => v.position[1])
            .sort((a, b) => a - b),
          g.shelfYs,
        );
    }
    const actualObject = p.objects.find((v) => v.id === id)!;
    // Independent spatial/production oracle from the public construction rules.
    // In particular, equal total bounds cannot hide an incorrectly placed shelf or hinge.
    for (const role of [...new Set(generated.map((v) => v.role))]) {
      const roleParts = generated.filter((v) => v.role === role);
      roleParts.forEach((part, index) => {
        geometryOk &&= part.id === `${id}/${role}/${index}`;
        const c = o.params,
          t = c.thickness,
          back = o.type === "cabinet.basic" ? o.params.backThickness : 0;
        let plane: Part["plane"] = "xy",
          position = [0, 0, 0],
          hinge: Part["hinge"];
        if (o.type === "cabinet.basic") {
          if (role.startsWith("side-")) {
            plane = "yz";
            position = [role === "side-right" ? c.width - t : 0, 0, back];
          }
          if (["top", "bottom", "shelf"].includes(role)) {
            plane = "xz";
            position = [
              t,
              role === "top"
                ? c.height - t
                : role === "bottom"
                  ? 0
                  : ((c.height - t) * (index + 1)) / (o.params.shelfCount + 1),
              back,
            ];
          }
          if (role === "door") {
            const x = o.params.gap + index * (g.front![0] + o.params.gap),
              z = o.params.depth - t;
            position = [x, o.params.gap, z];
            hinge = {
              pivot: [
                index === 0 ? x : x + g.front![0],
                o.params.gap,
                o.params.depth,
              ],
              direction: index === 0 ? -1 : 1,
              maxAngleDeg: 110,
            };
          }
        }
        const dims = nominal(o, g, role);
        if (!dims) {
          geometryOk = false;
          return;
        }
        const size =
          plane === "xy"
            ? dims
            : plane === "yz"
              ? [dims[2], dims[1], dims[0]]
              : [dims[0], dims[2], dims[1]];
        geometryOk &&=
          part.plane === plane &&
          close(part.position, position) &&
          close(part.size, size) &&
          close(part.hinge, hinge);
        const materialId =
          actualObject.type === "panel.rect"
            ? actualObject.params.materialId
            : role === "door"
              ? actualObject.params.frontMaterialId
              : role === "back"
                ? actualObject.params.backMaterialId
                : actualObject.params.materialId;
        const grain =
          actualObject.type === "panel.rect"
            ? actualObject.params.grainAxis
            : role === "back"
              ? "none"
              : ["top", "bottom", "shelf"].includes(role)
                ? "width"
                : "height";
        const edges =
          actualObject.type === "panel.rect"
            ? actualObject.params.edges
            : role === "back"
              ? {}
              : role.startsWith("side-")
                ? { right: "ABS 1 mm" }
                : role === "door"
                  ? {
                      top: "ABS 1 mm",
                      bottom: "ABS 1 mm",
                      left: "ABS 1 mm",
                      right: "ABS 1 mm",
                    }
                  : { top: "ABS 1 mm" };
        const row = cut.find((v) => v.id === part.id);
        cutlistOk &&=
          part.materialId === materialId &&
          part.grainAxis === grain &&
          close(part.edges, edges) &&
          Boolean(
            row &&
            row.materialId === materialId &&
            row.grainAxis === grain &&
            close(row.edges, edges),
          );
      });
    }
    const w = o.params.width,
      h = o.params.height,
      d = o.type === "cabinet.basic" ? o.params.depth : o.params.thickness,
      [x, y, z] = o.position,
      r = ((o.rotationYDeg % 360) + 360) % 360;
    const bounds =
      r === 0
        ? { min: [x, y, z], max: [x + w, y + h, z + d] }
        : r === 90
          ? { min: [x, y, z - w], max: [x + d, y + h, z] }
          : r === 180
            ? { min: [x - w, y, z - d], max: [x, y + h, z] }
            : { min: [x - d, y, z], max: [x, y + h, z + w] };
    positionOk &&= close(context.bounds[id], bounds);
    for (const part of generated) {
      const row = cut.find((v) => v.id === part.id);
      cutlistOk &&= Boolean(
        row &&
        row.materialId === part.materialId &&
        row.grainAxis === part.grainAxis &&
        close(row.edges, part.edges),
      );
    }
  }
  check(
    "geometry",
    geometryOk,
    "GEOMETRY_ERROR",
    "Niezależne wymiary, liczby ról/części i wybrane pozycje półek.",
  );
  check(
    "cutlist",
    cutlistOk,
    "PARTS_ERROR",
    "Niezależne wymiary i liczby formatek, dane produkcyjne oraz zgodność ID z częściami.",
  );
  check(
    "positioning",
    positionOk,
    "GEOMETRY_ERROR",
    "Gabaryty sceny dla niezależnych wzorców obrotów osiowych.",
  );
  try {
    const imported = deps.importProject
      ? deps.importProject(p)
      : (() => {
          const api = createApi();
          const out = api.importText(JSON.stringify(p));
          return out.ok && close(api.getSnapshot().project, p);
        })();
    check(
      "import",
      imported,
      "IMPORT_ERROR",
      "Rzeczywisty import projektu przez wspólne API.",
    );
  } catch {
    check("import", false, "IMPORT_ERROR", "Wyjątek importera.");
  }
  return finish(actual);
}
