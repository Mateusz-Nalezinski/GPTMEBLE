import { z } from "zod";
import type { Part } from "../../engine";
import { frameSchema, valueOf, type Fact } from "../schema";
import { identityFrame, type Frame } from "../math";
import { sheetDescriptor, faceSpace } from "./frames";
import { inspectTechnology } from "./validate";
import {
  faces,
  operationV2Schema,
  limits,
  type Face,
  type OperationV2,
} from "./schema";
export const drawingSchema = z.strictObject({
  drawingVersion: z.literal(1),
  units: z.literal("mm"),
  partId: z.string(),
  name: z.string(),
  materialId: z.string(),
  width: z.number().positive(),
  length: z.number().positive(),
  thickness: z.number().positive(),
  grainAxis: z.enum(["width", "height", "none"]),
  edges: z.strictObject({
    top: z.string().nullable(),
    bottom: z.string().nullable(),
    left: z.string().nullable(),
    right: z.string().nullable(),
  }),
  frame: frameSchema,
  worldFrame: frameSchema,
  views: z
    .array(
      z.strictObject({
        face: z.enum(faces),
        span: z.tuple([z.number().positive(), z.number().positive()]),
        mirrorU: z.boolean(),
      }),
    )
    .length(6),
  operations: z.array(operationV2Schema).max(limits.operations),
  dimensions: z
    .array(
      z.strictObject({
        kind: z.enum(["coordinate", "pitch"]),
        face: z.enum(faces),
        axis: z.enum(["u", "v"]),
        operationIds: z.array(z.string()).min(1).max(2),
        distance: z.number().finite().nonnegative(),
      }),
    )
    .max(30000),
  legend: z
    .array(
      z.strictObject({
        hardwareId: z.string(),
        operationIds: z.array(z.string()),
        fastenings: z.array(z.string()),
      }),
    )
    .max(limits.operations),
  mountingMarks: z.array(z.strictObject({
    id: z.string().min(1).max(500),
    hardwareId: z.string().min(1).max(500),
    face: z.enum(faces),
    uv: z.tuple([z.number().finite(), z.number().finite()]),
    distanceFromFrontMm: z.number().finite().nonnegative().optional(),
    fastenerLabel: z.string().min(1).max(200),
    sourceId: z.string().min(1).max(500),
  })).max(500).optional(),
  diagnostics: z.array(
    z.strictObject({
      id: z.string(),
      code: z.string(),
      severity: z.enum(["error", "unknown", "warning"]),
      message: z.string(),
    }),
  ),
  machiningReady: z.boolean(),
  productionReady: z.literal(false),
});
export type SheetDrawing = z.infer<typeof drawingSchema>;
export type SheetMountingMark = NonNullable<SheetDrawing["mountingMarks"]>[number];
export function buildSheetDrawing(
  part: Part,
  input: OperationV2[],
  world: Frame = identityFrame,
  mountingMarks: SheetMountingMark[] = [],
): SheetDrawing {
  const check = inspectTechnology(
      [part],
      input.filter((o) => o.partId === part.id),
    ),
    sheet = sheetDescriptor(part, world);
  const operations = check.operations.sort((a, b) =>
    a.id.localeCompare(b.id, "en"),
  );
  const dimensions: SheetDrawing["dimensions"] = [];
  for (const face of faces)
    for (const axis of [0, 1] as const) {
      const groups = new Map<
        number,
        Array<{ id: string; uv: [number, number] }>
      >();
      for (const o of operations.filter((o) => o.face === face)) {
        const uv = valueOf(o.uv);
        if (!uv) continue;
        dimensions.push({
          kind: "coordinate",
          face,
          axis: axis === 0 ? "u" : "v",
          operationIds: [o.id],
          distance: Math.abs(uv[axis]),
        });
        const k = uv[1 - axis],
          group = groups.get(k) ?? [];
        group.push({ id: o.id, uv });
        groups.set(k, group);
      }
      for (const row of groups.values()) {
        row.sort(
          (a, b) => a.uv[axis] - b.uv[axis] || a.id.localeCompare(b.id, "en"),
        );
        for (let i = 1; i < row.length; i++)
          dimensions.push({
            kind: "pitch",
            face,
            axis: axis === 0 ? "u" : "v",
            operationIds: [row[i - 1].id, row[i].id],
            distance: row[i].uv[axis] - row[i - 1].uv[axis],
          });
      }
    }
  const hardware = [...new Set(operations.map((o) => o.hardwareId))].sort();
  return drawingSchema.parse({
    drawingVersion: 1,
    units: "mm",
    partId: part.id,
    name: part.name,
    materialId: part.materialId,
    width: part.width,
    length: part.height,
    thickness: part.thickness,
    grainAxis: part.grainAxis,
    edges: {
      top: part.edges.top ?? null,
      bottom: part.edges.bottom ?? null,
      left: part.edges.left ?? null,
      right: part.edges.right ?? null,
    },
    frame: sheet.frame,
    worldFrame: sheet.worldFrame,
    views: faces.map((face) => ({
      face,
      span: faceSpace(part, face).span,
      mirrorU: ["B", "U0", "V1"].includes(face),
    })),
    operations,
    dimensions,
    legend: hardware.map((hardwareId) => ({
      hardwareId,
      operationIds: operations
        .filter((o) => o.hardwareId === hardwareId)
        .map((o) => o.id),
      fastenings: [
        ...new Set(
          operations
            .filter((o) => o.hardwareId === hardwareId)
            .map((o) => {
              const f = valueOf(o.fastening);
              return f
                ? f.manufacturer + "/" + f.sku + "@" + f.version
                : "unknown";
            }),
        ),
      ],
    })),
    mountingMarks: mountingMarks.filter((mark) => mark.id && mark.hardwareId),
    diagnostics: check.diagnostics,
    machiningReady: check.machiningReady,
    productionReady: false,
  });
}
const escape = (s: string) =>
  s
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&apos;");
const fmt = (n: number) => String(Math.round(n * 1000) / 1000);
const factLabel = (f: Fact<number>) => {
  const n = valueOf(f);
  return n === undefined ? "?" : fmt(n);
};
export function drawingViewPoint(
  drawing: SheetDrawing,
  face: Face,
  uv: [number, number],
): [number, number] {
  const view = drawing.views.find((v) => v.face === face)!;
  return [view.mirrorU ? view.span[0] - uv[0] : uv[0], uv[1]];
}
/** Own code-generated SVG. Escapes every external string; never embeds HTML/assets/scripts. */
export function renderSheetSvg(
  input: SheetDrawing,
  options: { callouts?: boolean } = {},
): string {
  const parsed = drawingSchema.parse(input),
    // Keep v1 drawing payloads written before mounting marks renderable.
    d: SheetDrawing & { mountingMarks: NonNullable<SheetDrawing["mountingMarks"]> } = {
      ...parsed,
      mountingMarks: parsed.mountingMarks ?? [],
    };
  if (d.operations.length > limits.svgOperations)
    throw new Error(
      "Zbyt wiele operacji na jednym podglądzie SVG; wybierz mniejszy zakres.",
    );
  const out: string[] = [],
    text = (x: number, y: number, value: string, cls = "") =>
      out.push(
        `<text x="${fmt(x)}" y="${fmt(y)}" class="${cls}">${escape(value)}</text>`,
      );
  const line = (
    x1: number,
    y1: number,
    x2: number,
    y2: number,
    cls = "dimension",
  ) =>
    out.push(
      `<line class="${cls}" x1="${fmt(x1)}" y1="${fmt(y1)}" x2="${fmt(x2)}" y2="${fmt(y2)}"/>`,
    );
  const viewHeight = 380,
    top = 104;
  const totalHeight =
    top +
    viewHeight +
    (d.mountingMarks.length ? 265 : 220) +
    Math.max(1, d.operations.length) * 20 +
    Math.min(d.diagnostics.length, 20) * 17 +
    d.legend.length * 17 +
    d.mountingMarks.length * 19 +
    45;
  out.push(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1100 ${totalHeight}" role="img" aria-labelledby="title description"><title id="title">${escape(d.name)} — technologia</title><desc id="description">Lokalne współrzędne UVN w mm. Widok B jest lustrzanym widokiem fizycznej tylnej powierzchni. Dane produkcyjne nie są zatwierdzone.</desc><style>text{font-family:Arial,sans-serif;font-size:12px;fill:#173c35} .heading{font-size:20px;font-weight:bold}.small{font-size:10px}.dimension{stroke:#71857c;stroke-width:.7}.hole{stroke:#164e85;fill:none;stroke-width:1}.mount{stroke:#a8491b;fill:${d.operations.length && d.mountingMarks.length ? "none" : "#fff4e8"};stroke-width:1.6}.unknown{stroke:#b36d00;fill:none;stroke-dasharray:3 2}.board{stroke:#173c35;fill:#f4f3e8;stroke-width:1}.warn{fill:#934400}.grain{stroke:#557750;stroke-width:1}</style><rect width="100%" height="100%" fill="white"/>`,
  );
  text(28, 30, `${d.name} — ${d.partId}`, "heading");
  text(
    28,
    53,
    `W×L×T: ${d.width}×${d.length}×${d.thickness} mm | materiał: ${d.materialId} | słoje: ${d.grainAxis}`,
  );
  text(
    28,
    75,
    "PODGLĄD • NIE ZATWIERDZONO DO WYKONANIA • brakujące dane: ?",
    "warn",
  );
  for (const [index, view] of d.views.entries()) {
    const main = index < 2,
      col = main ? index : index - 2,
      x = main ? 60 + index * 540 : 36 + col * 270,
      y = main ? top : top + viewHeight + 62;
    const maxW = main ? (options.callouts ? 260 : 430) : 220,
      maxH = main ? viewHeight - 40 : 72,
      scale = Math.min(maxW / view.span[0], maxH / view.span[1]),
      w = view.span[0] * scale,
      h = view.span[1] * scale;
    text(
      x,
      y - 15,
      `Powierzchnia ${view.face}${view.mirrorU ? " — widok odwrócony" : ""}`,
    );
    out.push(
      `<rect class="board" x="${fmt(x)}" y="${fmt(y)}" width="${fmt(w)}" height="${fmt(h)}"/>`,
    );
    const pos = (uv: [number, number]) => {
      const q = drawingViewPoint(d, view.face, uv);
      return [x + q[0] * scale, y + h - q[1] * scale] as [number, number];
    };
    text(
      x,
      y + h + 16,
      `0 → ${view.span[0]} mm${view.mirrorU ? " (0 po prawej)" : ""}`,
      "small",
    );
    const pitches = d.dimensions.filter(
      (a) => a.kind === "pitch" && a.face === view.face,
    );
    if (pitches.length)
      text(
        x,
        y + h + 30,
        "Rozstawy: " +
          pitches
            .slice(0, 8)
            .map((a) => a.axis.toUpperCase() + "=" + fmt(a.distance))
            .join("; "),
        "small",
      );
    const callouts: {
      x: number;
      y: number;
      number: number;
      uv: [number, number];
      operation: SheetDrawing["operations"][number];
    }[] = [];
    for (const [i, o] of d.operations.entries()) {
      if (o.face !== view.face) continue;
      const uv = valueOf(o.uv);
      if (!uv) continue;
      const [px, py] = pos(uv),
        dia = valueOf(o.diameter),
        len = valueOf(o.length),
        width = valueOf(o.width);
      if (
        ["groove", "pocket", "cutout"].includes(o.kind) &&
        len !== undefined &&
        width !== undefined
      ) {
        const low: [number, number] = [...uv],
          high: [number, number] = [...uv],
          a = o.axis === "u" ? 0 : 1,
          b = 1 - a;
        high[a] += len;
        if (o.kind === "groove") {
          low[b] -= width / 2;
          high[b] += width / 2;
        } else high[b] += width;
        const p = pos(low),
          q = pos(high);
        out.push(
          `<rect class="hole" x="${fmt(Math.min(p[0], q[0]))}" y="${fmt(Math.min(p[1], q[1]))}" width="${fmt(Math.abs(p[0] - q[0]))}" height="${fmt(Math.abs(p[1] - q[1]))}"/>`,
        );
      } else if (dia !== undefined)
        out.push(
          `<circle class="hole" cx="${fmt(px)}" cy="${fmt(py)}" r="${fmt((dia * scale) / 2)}"/>`,
        );
      else {
        line(px - 4, py, px + 4, py, "unknown");
        line(px, py - 4, px, py + 4, "unknown");
      }
      if (main && options.callouts) {
        callouts.push({ x: px, y: py, number: i + 1, uv, operation: o });
      } else
        text(
          px + 6,
          py - 5,
          `${i + 1}: ${o.kind} Ø${factLabel(o.diameter)} /${o.through ? "przelot" : factLabel(o.depth)}`,
          "small",
        );
      if (main && !options.callouts) {
        const zero = pos([0, 0]);
        line(px, py, px, zero[1]);
        line(px, py, zero[0], py);
        text((px + zero[0]) / 2, zero[1] - 3, fmt(uv[0]), "small");
        text(zero[0] + 3, (py + zero[1]) / 2, fmt(uv[1]), "small");
      }
    }
    for (const [i, mark] of d.mountingMarks.entries()) {
      if (mark.face !== view.face) continue;
      const [px, py] = pos(mark.uv);
      out.push(`<circle class="mount" cx="${fmt(px)}" cy="${fmt(py)}" r="5"/><line class="mount" x1="${fmt(px - 3)}" y1="${fmt(py)}" x2="${fmt(px + 3)}" y2="${fmt(py)}"/><line class="mount" x1="${fmt(px)}" y1="${fmt(py - 3)}" x2="${fmt(px)}" y2="${fmt(py + 3)}"/>`);
      text(px + 7, py + 4, `M${i + 1}`, "small");
    }
    if (callouts.length) {
      const sorted = callouts.sort((a, b) => a.y - b.y || a.number - b.number);
      sorted.slice(0, 12).forEach((c, i) => {
        const labelX = x + maxW + 12,
          labelY = y + 10 + i * 26;
        line(c.x, c.y, labelX - 4, labelY - 4);
        text(
          labelX,
          labelY,
          `${c.number}: U=${fmt(c.uv[0])}; V=${fmt(c.uv[1])} mm`,
          "small",
        );
        text(
          labelX,
          labelY + 11,
          c.operation.kind === "pocket" ? `Wybranie ${factLabel(c.operation.width)} × ${factLabel(c.operation.length)}, gł. ${factLabel(c.operation.depth)}` : `${c.operation.kind} Ø${factLabel(c.operation.diameter)} /${c.operation.through ? "przelot" : factLabel(c.operation.depth)}`,
          "small",
        );
      });
      if (sorted.length > 12)
        text(
          x + maxW + 12,
          y + 330,
          "Dalsze oznaczenia: tabela operacji",
          "small",
        );
    }
    if (main && d.grainAxis !== "none") {
      const gx = x + w - 18,
        gy = y + 18;
      line(
        gx,
        gy,
        gx + (d.grainAxis === "width" ? -25 : 0),
        gy + (d.grainAxis === "height" ? 25 : 0),
        "grain",
      );
      text(gx - 40, gy - 5, "słoje", "small");
    }
  }
  const tableY = top + viewHeight + 180;
  text(
    28,
    tableY,
    `Operacje: ${d.operations.length} | okleiny: U0=${d.edges.left ?? "—"}, U1=${d.edges.right ?? "—"}, V0=${d.edges.bottom ?? "—"}, V1=${d.edges.top ?? "—"}`,
  );
  text(
    28,
    tableY + 20,
    "Nr | ID operacji / okucia | strona | U, V [mm] | średnica / głębokość | status",
  );
  for (const [i, o] of d.operations.entries()) {
    const uv = valueOf(o.uv),
      tool = o.kind === "pocket" ? "Wybranie " + factLabel(o.width) + " × " + factLabel(o.length) : "Ø"+factLabel(o.diameter),
      status = d.diagnostics.some((x) => x.id === o.id)
        ? "NIEKOMPLETNE / BŁĄD"
        : "zweryfikowana geometria";
    text(
      28,
      tableY + 42 + i * 20,
      `${i + 1} | ${o.id} | ${o.face} | ${uv ? uv.map(fmt).join(", ") : "?, ?"} | ${tool} / ${o.through ? "przelot" : factLabel(o.depth)} | ${status}`,
      "small",
    );
  }
  const marksY = tableY + 65 + Math.max(1, d.operations.length) * 20;
  if (d.mountingMarks.length) {
    text(28, marksY, d.operations.length ? "Oznaczenia montażowe • otwory podano w tabeli operacji" : "Oznaczenia montażowe — miejsca wkręcania, bez otworów pilotujących:");
    d.mountingMarks.forEach((mark, i) =>
      text(28, marksY + 20 + i * 19, `M${i + 1} | ${mark.hardwareId} | ${mark.face} | U=${fmt(mark.uv[0])}, V=${fmt(mark.uv[1])} mm | ${mark.distanceFromFrontMm === undefined ? "" : `${fmt(mark.distanceFromFrontMm)} mm od czoła | `}${mark.fastenerLabel} | źródło: ${mark.sourceId}`, "small"),
    );
  }
  const legendY = marksY + d.mountingMarks.length * 19 + (d.mountingMarks.length ? 28 : 0);
  for (const [i, l] of d.legend.entries())
    text(
      28,
      legendY + i * 17,
      "Okucie: " + l.hardwareId + " | mocowania: " + l.fastenings.join(", "),
      "small",
    );
  const after = legendY + d.legend.length * 17 + 20;
  for (const [i, e] of d.diagnostics.slice(0, 20).entries())
    text(28, after + i * 17, `${e.code}: ${e.message}`, "small");
  if (d.diagnostics.length > 20)
    text(
      28,
      after + 20 * 17,
      "Pozostałe uwagi: patrz model danych JSON.",
      "small",
    );
  out.push("</svg>");
  return out.join("\n");
}
