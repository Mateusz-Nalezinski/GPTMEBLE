import type { HardwareDefinition } from "./schema";

/** Optional explicit fitting datum for a replacement cup model, not an OEM default.
 * Keep historical projects unchanged. Never use a visual or unknown fact for layout. */
export function hingeStandOff(d: HardwareDefinition | undefined): number {
  const f = d?.parameters.frontStandOff;
  if (!f) return 0;
  if (
    !d?.rigidModel ||
    d.template.id !== "hinge.cup" ||
    !("value" in f) ||
    !["documented", "measured", "workshop"].includes(f.status) ||
    f.unit !== "mm" ||
    !Number.isFinite(f.value) ||
    f.value < 0 ||
    f.value > 10
  )
    throw Error("frontStandOff: explicit documented/measured/workshop 0..10 mm for replacement hinge");
  return f.value;
}
