import type { Part } from "../engine";
import type { Operation } from "./schema";
import { inspectOperations, operationBounds, boundsFrame } from "./operations";
import { checkCollisions, type Collider, type Contact } from "./collision";
/** Local cabinet coordinates. Explicitly includes screw-versus-other-bore checks.
 * Intended compound bores must be supplied as bounded contacts, never a global exemption.
 */
export function inspectMachining(
  parts: Part[],
  operations: Operation[],
  fasteners: Collider[] = [],
  contacts: Contact[] = [],
) {
  const checked = inspectOperations(parts, operations),
    holes: Collider[] = [],
    unknown: string[] = [];
  for (const op of checked.operations) {
    const part = parts.find((p) => p.id === op.partId),
      bounds = part && operationBounds(part, op);
    if (!bounds) {
      unknown.push(op.id);
      continue;
    }
    holes.push({
      id: op.id,
      ownerId: op.partId,
      kind: "hole",
      ...boundsFrame(bounds),
      confidence: "approximate",
    });
  }
  return {
    operationCheck: checked,
    unknown,
    collision: checkCollisions([...holes, ...fasteners], contacts),
    clearanceCertified: false as const,
  };
}
