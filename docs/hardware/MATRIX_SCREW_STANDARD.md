# MATRIX screw standard — shared library v1

Status: implemented for screw-on Blum BASIC 71B3550/3650/3750 `@3` and the
existing GTV FCHC090/080/070 references `@4`. Older versions remain unchanged.
The library is a project mounting default, not an OEM approval for every hinge.

| Mounting point | Default product | Documented nominal data | Qualification still open |
| --- | --- | --- | --- |
| Hinge cup | MATRIX `GP3516SBO@1` | Ø3.5 × 16 mm; raised countersunk-lens head; SIT20; full thread; white-zinc-plated steel; listed for wood, plywood and particleboard | Head diameter/height, length convention, actual seating and exact fit in each cup |
| Screw-on mounting plate | MATRIX `GP3517SBO@1` | Ø3.5 × 17 mm; raised countersunk-lens head; SIT20; full thread; white-zinc-plated steel; listed for wood, plywood and particleboard | Head diameter/height, length convention, actual seating and exact fit in each plate |

Official product data: [GP3516SBO](https://matrixpolska.pl/wkrety-wng/11-matrix-wkret-35-x-16-5902188456455.html),
[GP3517SBO](https://matrixpolska.pl/wkrety-wng/5-matrix-wkret-35-x-17-5901478523693.html),
and the [MATRIX product range sheet](https://matrixpolska.pl/index.php?controller=attachment&id_attachment=6).
MATRIX describes the 3.5 × 16 head as shaped to seat deeper in hardware such as
hinges. Blum specifies chipboard screws Ø3.5 or Ø4 and recommends 17 mm for the
175H7100 plate; this supports nominal selection, but does not prove hole/head
clearance or physical fit of the MATRIX substitution.

The shared typed library is `src/hardware/screws/matrix.ts`, schema version 1.
It stores one product record per SKU and one role-to-product policy; hinge
definitions reference those records rather than re-deriving screw data. Both
the product identity and nominal dimensions flow into the existing authoring
resolver. The actual generated screw is anchored to its mounting operation and
uses that operation's part, entry point and inward direction. The renderer shows
a simple nominal shaft and schematic head/tip. Unknown head dimensions remain
visual proxies; they do not become collision solids or production geometry.

For known nominal diameter and length the shaft is included in the conservative
collision envelope, allowing opposing screws to produce a `potential` contact.
Its length convention and engagement through metal are unknown, so the exact
wood penetration remains `null`; no automatic breakthrough clearance or
production PASS is inferred. Pilot holes remain separate operations and are
not generated from the screw diameter. A pilot may be selected later as a
material/process option only when its parameters are independently supported.

## Hinge scope and limits

- Blum 71B3550, 71B3650 and 71B3750 `@3`: MATRIX cup and plate BOM, nominal
  screw bodies anchored at the resolved cup and plate points; earlier `@1/@2`
  project data remains readable and unchanged.
- GTV FCHC090/080/070 `@4`: same shared MATRIX BOM and operation-based screw
  positioning; existing `@3` definitions remain unchanged. The GTV-specific
  screw fit and head seating are not OEM-qualified.
- 71B7550 stays PARTIAL: its required extra plate screw has no verified axis or
  stack. A 3.5 × 20 MATRIX item is not substituted until the mounting point and
  head fit are established.

This step does not close the selected hinge family. Motion for these definitions
remains conceptual, physical installation has not been measured, and the screws'
head/length convention still prevents exact penetration and CNC qualification.

## Interactive project showcase

`examples/hinge-matrix-showcase.v3.json` is a real, importable v3 project with
six cabinet instances and eight mounted front assemblies: Blum 71B3550@3,
71B3650@3 on both faces of one 18 mm divider, 71B3750@3, and GTV
FCHC090/080/070@4. The standard fit reference uses 18 mm boards with a 3 mm gap;
the exact GTV rows in this showcase use 4 mm for the half-overlay row and 2 mm
for inset, so the selected NF/K rows are not silently interpolated. The fixture
round-trip test verifies all eight selected definitions after import. It is an
interactive showcase of partial variants, not a production-ready cabinet or a
claim that the rest of the selected hinge list is complete.
