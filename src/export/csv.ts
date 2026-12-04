import type { Project } from "../domain/schema";
import { generateCutlist } from "../engine";
export function csvCell(input: string | number): string {
  let value = String(input);
  // Ignore whitespace/control prefixes before testing spreadsheet formula sigils.
  const first = [...value].find(
    (char) => char.charCodeAt(0) > 32 && char.trim() !== "",
  );
  if (first && "=+@-".includes(first)) value = "'" + value;
  return '"' + value.replaceAll('"', '""') + '"';
}
export function exportCsv(project: Project): string {
  const rows: (string | number)[][] = [
    [
      "ID",
      "Nazwa",
      "Ilość",
      "Długość lokalna mm",
      "Szerokość lokalna mm",
      "Grubość mm",
      "Materiał",
      "Słoje",
      "Góra",
      "Dół",
      "Lewa",
      "Prawa",
      "Uwagi",
    ],
    ...generateCutlist(project).map((p) => [
      p.id,
      p.name,
      p.quantity,
      p.height,
      p.width,
      p.thickness,
      p.materialName,
      p.grainAxis,
      p.edges.top ?? "",
      p.edges.bottom ?? "",
      p.edges.left ?? "",
      p.edges.right ?? "",
      "Wymiary nominalne bez korekty obrzeży",
    ]),
  ];
  return "\uFEFF" + rows.map((row) => row.map(csvCell).join(";")).join("\r\n");
}
