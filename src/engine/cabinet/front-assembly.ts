import type { ResolvedSectionFront } from "../../domain/section-fronts";
import type { Part } from "../parts";
/** Source-free intent facts. User mass/density are explicit inputs, never OEM load approval. */
export function describeFrontAssembly(
  front: ResolvedSectionFront,
  parts: Part[],
) {
  const f = front.definition;
  const panels = front.panels.map((p, i) => {
    const density =
      f.panelOverrides?.[i === 0 ? "a" : "b"]?.densityKgM3 ?? f.densityKgM3;
    return {
      id: p.id,
      volumeM3: (p.width * p.height * p.thickness) / 1e9,
      densityKgM3: density ?? null,
      massKg:
        density === undefined
          ? null
          : (p.width * p.height * p.thickness * density) / 1e9,
    };
  });
  const boardMass = panels.every((p) => p.massKg !== null)
    ? panels.reduce((s, p) => s + p.massKg!, 0)
    : null;
  const mass =
    f.massKg ??
    (boardMass !== null && f.accessoryMassKg !== undefined
      ? boardMass + f.accessoryMassKg
      : null);
  const supports = (["left", "right", "top", "bottom"] as const).map((edge) => {
    const vertical = edge === "left" || edge === "right",
      low = edge === "left" || edge === "bottom",
      coordinate = vertical
        ? low
          ? front.space.x
          : front.space.x + front.space.width
        : low
          ? front.space.y
          : front.space.y + front.space.height;
    const candidates = parts.filter(
      (p) =>
        p.role !== "door" &&
        p.plane === (vertical ? "yz" : "xz") &&
        Math.abs(
          (vertical
            ? low
              ? p.position[0] + p.size[0]
              : p.position[0]
            : low
              ? p.position[1] + p.size[1]
              : p.position[1]) - coordinate,
        ) < 1e-6,
    );
    const support = candidates.find((p) =>
      vertical
        ? p.position[1] <= front.space.y + 1e-6 &&
          p.position[1] + p.size[1] >= front.space.y + front.space.height - 1e-6
        : p.position[0] <= front.space.x + 1e-6 &&
          p.position[0] + p.size[0] >= front.space.x + front.space.width - 1e-6,
    );
    const b = front.bounds;
    const overlay =
      front.definition.fit === "inset"
        ? 0
        : vertical
          ? low
            ? coordinate - b.x
            : b.x + b.width - coordinate
          : low
            ? coordinate - b.y
            : b.y + b.height - coordinate;
    return {
      edge,
      partId: support?.id ?? null,
      thickness: support?.thickness ?? null,
      overlayMm: overlay,
      fit:
        front.definition.fit === "inset"
          ? "inset"
          : support && overlay < support.thickness - front.definition.gap - 1e-6
            ? "partial"
            : "full",
    };
  });
  const missing: string[] = [];
  if (mass === null) missing.push("FRONT_MASS_UNKNOWN");
  if (front.mechanism !== "swing")
    missing.push(
      front.mechanism === "fixed"
        ? "FIXED_MOUNTS_REQUIRED"
        : "LIFT_SET_REQUIRED",
    );
  if (f.opening === "push") missing.push("PUSH_SET_REQUIRED");
  if (supports.some((s) => !s.partId)) missing.push("SUPPORT_PLATE_MISSING");
  missing.push(
    "MANUFACTURER_LOAD_RULE_REQUIRED",
    "FASTENING_QUALIFICATION_REQUIRED",
  );
  return {
    id: front.panels[0].id.slice(0, -2),
    mechanism: front.mechanism,
    partIds: panels.map((p) => p.id),
    panels,
    mass: {
      kg: mass,
      status:
        f.massKg !== undefined
          ? "user-input"
          : mass !== null
            ? "calculated-user-density"
            : "unknown",
    },
    supports,
    missing,
    readiness: {
      design: true,
      mechanics: false,
      ordering: false,
      production: false,
    },
    motion: front.mechanism === "fixed" ? "none" : "conceptual",
  };
}
