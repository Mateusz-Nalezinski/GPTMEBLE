/* Known source templates; capture source values, never calculate engineering data. */
export const technologyPatterns: readonly (readonly [string, string])[] = [
  [
    "4 × {p0}@{p1}; siatka {p2} mm, nominalny styk. Ø/głębokość otworów, tolerancje i nośność unknown.",
    "4 × {p0}@{p1}; {p2} mm grid, nominal contact. Hole Ø/depth, tolerances and loads remain unknown.",
  ],
  [
    "{p0}@{p1}: skoordynowane operacje obu płyt; reguła warsztatowa. ",
    "{p0}@{p1}: coordinated operations on both boards; workshop rule. ",
  ],
  [
    "Brak potwierdzonego automatycznego doboru. {p0}",
    "No verified automatic selection. {p0}",
  ],
  [
    " Rozmieszczenie według jawnej reguły {p0}; bez kwalifikacji nośności.",
    " Layout follows explicit rule {p0}; without load qualification.",
  ],
  ["Brak powiązania części: {p0}/{p1}.", "No part binding: {p0}/{p1}."],
  ["Szuflada koliduje z płytą {p0}.", "Drawer collides with panel {p0}."],
  [
    "Tryb {p0}: brak fizycznego łącznika i wierceń.",
    "Mode {p0}: no physical fastener or drilling.",
  ],
  [
    "Możliwe przecięcie operacji: {p0} / {p1}.",
    "Possible intersecting operations: {p0} / {p1}.",
  ],
  [
    "Mocowanie koliduje z innym elementem: {p0} / {p1}.",
    "Fastening collides with another element: {p0} / {p1}.",
  ],
  ["Nieznany preset lub wersja: {p0}.", "Unknown preset or version: {p0}."],
  ["Cykl dziedziczenia presetów: {p0}.", "Preset inheritance cycle: {p0}."],
  [
    "Nadpisanie odwołuje się do nieznanego klucza części: {p0}.",
    "Override refers to an unknown part key: {p0}.",
  ],
  [
    "Materiał nie istnieje w projekcie: {p0}.",
    "Material does not exist in project: {p0}.",
  ],
];
