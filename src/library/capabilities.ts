/** Current shipped capabilities; future cabinet modules must not be presented as supported. */
export const capabilities = [
  {
    id: "cabinet",
    supported: true,
    description:
      "Jeden generator cabinet.basic: gabaryty, korpus, nakładane plecy, wieńce, równo rozłożone półki, 0/1/2 fronty nakładane.",
  },
  {
    id: "materials",
    supported: true,
    description:
      "Kolory materiałów; słoje i okleiny jako dane produkcyjne. Własne okleiny/słoje panel.rect, domyślne generatora szafki.",
  },
  {
    id: "panel",
    supported: true,
    description:
      "Istniejący panel.rect jest pomocniczym elementem dla zgodności alfa; nie rozwijamy nowych kategorii mebli.",
  },
  {
    id: "drawers",
    supported: false,
    description: "Szuflady, prowadnice i ich ruch.",
  },
  {
    id: "sections",
    supported: false,
    description: "Podziały pionowe/poziome i zagnieżdżone sekcje.",
  },
  { id: "plinth", supported: false, description: "Cokoły." },
  {
    id: "legs",
    supported: false,
    description: "Nóżki i regulatory wysokości.",
  },
  {
    id: "fillers",
    supported: false,
    description: "Parametryczne blendy i reguły ich dopasowania.",
  },
  {
    id: "glass",
    supported: false,
    description: "Szklane fronty, ramki i fizyczne materiały szkła.",
  },
  {
    id: "hardware",
    supported: false,
    description: "Dobór okuć, zawiasów produkcyjnych i wiercenia.",
  },
  {
    id: "textures",
    supported: false,
    description:
      "Renderowanie tekstur/dekorów producentów; textureAsset zachowywany jedynie jako referencja.",
  },
  {
    id: "cnc",
    supported: false,
    description:
      "CNC, rozkrój, korekty technologiczne, STEP/DXF/PDF i kontrola konstrukcyjna.",
  },
  {
    id: "other-furniture",
    supported: false,
    description:
      "Stoły, krzesła, łóżka i inne kategorie poza zakresem generatora szafki.",
  },
] as const;
