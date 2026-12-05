/** Authored layout choices, explicitly distinct from manufacturer technical facts. */
export const BASIC_DOOR_POLICY = Object.freeze({
  id: "basic-door@1" as const,
  sourceId: "workshop-basic-door-v1",
  authority: "workshop" as const,
  scope:
    "Poglądowy układ root, front płytowy; brak kwalifikacji materiału i obciążenia.",
  defaultHingeCount: 2,
  hingeEndInsetMm: 100,
  shortDoorInsetFraction: 0.25,
  handleEdgeInsetMm: 30,
  description:
    "Zawiasy równomiernie pomiędzy odsunięciami min(100 mm, wysokość frontu/4); pionowy uchwyt w połowie wysokości, 30 mm od wolnej krawędzi. Nie określa wymaganej nośności, mocowań, pilotów ani odstępów wytrzymałościowych.",
});
