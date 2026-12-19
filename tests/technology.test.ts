import { describe, it, expect } from "vitest";
import { hardwareExample } from "../src/hardware/examples";
import { valueOf, known, unknown, type Vec } from "../src/hardware/schema";
import {
  cross,
  dot,
  identityFrame,
  rotateY,
  point,
} from "../src/hardware/math";
import { operationSpace } from "../src/hardware/operations";
import {
  sheetFrame,
  faceSpace,
  localPoint,
} from "../src/hardware/technology/frames";
import { migrateOperationV1 } from "../src/hardware/technology/migrate";
import {
  deriveEntry,
  FRAME_SOURCE,
} from "../src/hardware/technology/templates";
import {
  inspectTechnology,
  inspectTechnologyCollisions,
} from "../src/hardware/technology/validate";
import {
  buildSheetDrawing,
  renderSheetSvg,
  drawingViewPoint,
  drawingSchema,
} from "../src/hardware/technology/drawing";
import {
  operationV2Schema,
  type OperationV2,
} from "../src/hardware/technology/schema";
const k = (value: number) => known(value, "test-fixture");
const door = () =>
  hardwareExample().assembly.parts.find((p) => p.role === "door")!;
function operation(patch: Partial<OperationV2> = {}): OperationV2 {
  const p = door(),
    o: OperationV2 = {
      schemaVersion: 2,
      id: "op",
      partId: p.id,
      hardwareId: "fixture",
      templateKey: "hole",
      kind: "blind",
      face: "A",
      uv: known([50, 80] as [number, number], "test-fixture"),
      entry: unknown(),
      direction: unknown(),
      diameter: k(5),
      depth: k(12),
      length: unknown(),
      width: unknown(),
      angle: unknown(),
      axis: "u",
      through: false,
      tolerance: k(0.1),
      constraints: { edgeMargin: k(2), remainingMaterial: k(3) },
      fastening: unknown(),
      authority: "workshop",
      sources: ["test-fixture", FRAME_SOURCE],
      ...patch,
    };
  return deriveEntry(p, o);
}
describe("physical production frames and explicit v1 migration", () => {
  it("uses a RH UVN basis for all three plate planes and invertible local transforms", () => {
    const a = hardwareExample().assembly;
    for (const plane of ["xy", "yz", "xz"]) {
      const p = a.parts.find((p) => p.plane === plane)!,
        f = sheetFrame(p);
      expect(dot(cross(f.x, f.y), f.z)).toBeCloseTo(1);
      const uvn: Vec = [30, 40, 5];
      expect(localPoint(f, point(f, uvn))).toEqual(uvn);
    }
  });
  it("preserves physical tool entries/directions on all 18 combinations of plane and face", () => {
    const a = hardwareExample().assembly;
    for (const plane of ["xy", "yz", "xz"])
      for (const face of [
        "front",
        "back",
        "left",
        "right",
        "top",
        "bottom",
      ] as const) {
        const p = a.parts.find((p) => p.plane === plane)!,
          old = {
            ...a.operations[0],
            id: "legacy",
            partId: p.id,
            face,
            at: known([20, 8] as [number, number], "test-fixture"),
          };
        const before = operationSpace(p, old)!,
          converted = migrateOperationV1(p, old),
          after = faceSpace(p, converted.face, valueOf(converted.uv));
        expect(after.entry, `${plane}/${face}`).toEqual(before.entry);
        expect(after.inward).toEqual(before.inward);
      }
  });
  it("keeps XY A/B physical coordinates stable while mirroring only the B view", () => {
    const p = door(),
      a = operation(),
      b = operation({ id: "back", face: "B" }),
      drawing = buildSheetDrawing(p, [a, b]);
    expect(valueOf(a.uv)).toEqual(valueOf(b.uv));
    expect(valueOf(a.entry)![2] - valueOf(b.entry)![2]).toBe(18);
    expect(drawingViewPoint(drawing, "A", [50, 80])).toEqual([50, 80]);
    expect(drawingViewPoint(drawing, "B", [50, 80])).toEqual([
      p.width - 50,
      80,
    ]);
  });
  it("keeps board data and tool coordinates independent of cabinet world rotation", () => {
    const p = door(),
      op = operation(),
      plain = buildSheetDrawing(p, [op]),
      rotated = buildSheetDrawing(p, [op], rotateY([1000, 200, 300], 90));
    expect(rotated.operations).toEqual(plain.operations);
    expect(rotated.frame).toEqual(plain.frame);
    expect(rotated.worldFrame).not.toEqual(plain.worldFrame);
  });
});
describe("technology validation and drawing foundation", () => {
  it("validates a specified synthetic process without claiming furniture production approval", () => {
    const r = inspectTechnology([door()], [operation()]);
    expect(r.machiningReady).toBe(true);
    expect(r.productionReady).toBe(false);
  });
  it("rejects spoofed tool entry and drilling direction independently of known UV", () => {
    const o = operation();
    o.entry = known([0, 0, 0] as Vec, "test-fixture");
    o.direction = known([1, 0, 0] as Vec, "test-fixture");
    expect(
      inspectTechnology([door()], [o]).diagnostics.map((d) => d.code),
    ).toEqual(expect.arrayContaining(["ENTRY_MISMATCH", "DIRECTION_MISMATCH"]));
  });
  it("checks remaining material, edge margin and a deliberate breakthrough", () => {
    expect(
      inspectTechnology(
        [door()],
        [operation({ depth: k(17) })],
      ).diagnostics.some((d) => d.code === "REMAINING_MATERIAL"),
    ).toBe(true);
    expect(
      inspectTechnology(
        [door()],
        [operation({ depth: k(18) })],
      ).diagnostics.some((d) => d.code === "BREAKTHROUGH"),
    ).toBe(true);
    expect(
      inspectTechnology(
        [door()],
        [operation({ uv: known([3, 50] as [number, number], "test-fixture") })],
      ).diagnostics.some((d) => d.code === "EDGE_MARGIN"),
    ).toBe(true);
  });
  it.each(["cam", "dowel", "confirmat", "pocket", "cutout"] as const)(
    "supports %s as a declarative, closed technology operation",
    (kind) => {
      const o = operation({
        kind,
        ...(["pocket", "cutout"].includes(kind)
          ? { length: k(30), width: k(20) }
          : {}),
      });
      expect(operationV2Schema.safeParse(o).success).toBe(true);
      expect(
        operationV2Schema.safeParse({ ...o, code: "subtract()" }).success,
      ).toBe(false);
    },
  );
  it("retains unresolved data instead of placing unknown holes at zero", () => {
    const o = operation({
        uv: unknown("Missing source datum."),
        diameter: unknown(),
        depth: unknown(),
        tolerance: unknown(),
      }),
      r = inspectTechnology([door()], [o]);
    expect(r.operations[0].entry.state).toBe("unknown");
    expect(r.machiningReady).toBe(false);
    const svg = renderSheetSvg(buildSheetDrawing(door(), [o]));
    expect(svg).not.toContain("<circle");
    expect(svg).toContain("?, ?");
  });
  it("detects deliberate intersecting holes and preserves unknown-operation diagnostics", () => {
    const a = operation(),
      b = operation({
        id: "second",
        uv: known([51, 80] as [number, number], "test-fixture"),
      });
    const r = inspectTechnologyCollisions([door()], [a, b]);
    expect(r.collision.collisions).toHaveLength(1);
    expect(r.collision.collisions[0].status).toBe("potential");
  });
  it("builds a standalone SVG with both surfaces, edge views, material, grain and escaped labels", () => {
    const p = { ...door(), name: '<script>alert("x")</script>' },
      a = operation(),
      b = operation({ id: "b", face: "B" }),
      edge = operation({
        id: "edge",
        kind: "edge",
        face: "U0",
        uv: known([80, 9] as [number, number], "test-fixture"),
      });
    const drawing = buildSheetDrawing(p, [a, b, edge], identityFrame),
      svg = renderSheetSvg(drawing);
    expect(svg).toContain("Powierzchnia A");
    expect(svg).toContain("Powierzchnia B");
    expect(svg).toContain("Powierzchnia U0");
    expect(svg).toContain("NIE ZATWIERDZONO");
    expect(svg).toContain("okleiny");
    expect(svg).toContain("&lt;script&gt;");
    expect(svg).not.toContain("<script>");
    expect(drawing.operations).toHaveLength(3);
  });
  it("loads and renders legacy drawing v1 data without the optional mountingMarks field", () => {
    const legacy={...buildSheetDrawing(door(),[])} as Record<string,unknown>;
    delete legacy.mountingMarks;
    const parsed=drawingSchema.parse(legacy);
    expect(parsed.mountingMarks).toBeUndefined();
    expect(renderSheetSvg(parsed)).toContain("<svg");
  });
});
