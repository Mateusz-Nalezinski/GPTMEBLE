import { gtvCatalogueInput } from "./gtv";
import { known as k, unknown as u } from "../schema";
import { catalogueSchema } from "./schema";

/** New snapshot: never mutate the archived 95 configurations in 2.0.0. */
export function gtvCoreCatalogueInput() {
  const data = catalogueSchema.parse(gtvCatalogueInput());
  data.version = "2.1.0";
  const source = "fchc090-tech";
  data.sources.push({
    id: source,
    kind: "technical-sheet",
    title: "GTV FCHC090 — montaż, PDF2",
    url: "https://assets.gtv.com.pl/assets/attachments/karta_techniczna/ZM-FCHC_zawias_puszkowy_instrukcja_5.pdf",
    pdfPage: 2,
    checkedAt: "2026-12-05",
    sha256: "b90fd2f5276cf8aebefdfbd8db443c374362cafad83c7866e1b801a4ff23485f",
  });
  const prototype = data.products.find((p) => p.sku === "ZM-DCHCB09-3DBEO")!;
  if (prototype.family !== "hinge.cup")
    throw new Error("Brak profilu zawiasu.");
  const hinge = structuredClone(prototype);
  hinge.sku = "ZM-FCHC090BEO";
  hinge.label = "FCHC090 H0 — nakładany, cichy domyk";
  hinge.variant.finish = k("nikiel", source);
  hinge.variant.handedness = k("universal", source);
  hinge.boardThickness = k({ min: 16, max: 18 }, source);
  hinge.profile = {
    cupDiameter: k(35, source),
    cupDepth: k(12, source),
    cupPitch: k(45, source),
    cupScrewOffset: k(9.5, source),
    plateHeight: k(0, source),
    plateSetback: k(37, source),
    platePitch: k(32, source),
    plateLayout: "cross",
    cupPilotDiameter: k(2, source),
    platePilotDiameter: k(2, source),
    overlayTable: k(
      [14, 15, 16].map((overlay, i) => ({ overlay, k: k(3 + i, source) })),
      source,
      "Wyłącznie wypełnione komórki H0; NF12/13 pozostają puste.",
    ),
    maxAngle: k(96, source),
    linkage: u("Brak osi ogniw; ruch przybliżony.", [source]),
  };
  hinge.features = k(["soft-close", "clip-on", "3d-adjustment"], source);
  hinge.minimumGap = u("Karta nie kwalifikuje prześwitu w całym ruchu.", [
    source,
  ]);
  hinge.mounting.mode = "overlay";
  hinge.mounting.adjustment = k(
    {
      x: { min: -2, max: 2 },
      y: { min: -1.5, max: 1.5 },
      z: { min: -1.5, max: 1.5 },
    },
    source,
  );
  hinge.fastenings = hinge.fastenings.map((f) => ({
    ...f,
    quantity: k(2, source),
    included: k(false, source),
    diameter: u("Ø2 na rysunku jest pilotem, nie średnicą wkrętu.", [source]),
    length: u("Brak długości wkrętu.", [source]),
    pilotDiameter: k(2, source),
    pilotDepth: u("Brak jednoznacznego wymiaru pilota do wkrętu.", [source]),
  }));
  hinge.notes = [
    "Osobny SKU FCHC090BEO; nie alias FCHC09BEO.",
    "H0 / NF15 / K4, front16–18. Prowadnik krzyżowy: 37 od frontu, Y±16.",
    "Ruch i bryły przybliżone; brak kwalifikacji obciążenia i mocowań.",
  ];
  data.products.push(hinge);
  const support = structuredClone(
    data.products.find((p) => p.sku === "MR-TDL011-01")!,
  );
  if (support.family !== "support.shelf") throw new Error("Brak podpórki.");
  support.version = 2;
  support.profile.contactHeight = k(
    3.75,
    "catalog-256",
    "Połowa Ø7,5 walcowego podparcia bez nakładki; nominalna płaszczyzna styczna, bez tolerancji i nośności.",
    "derived",
  );
  support.notes.push(
    "@2: nominalna wysokość styku; średnica/głębokość wiercenia nadal unknown.",
  );
  data.products.push(support);
  return catalogueSchema.parse(data);
}
