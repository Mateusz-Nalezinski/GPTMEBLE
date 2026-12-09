import { z } from "zod";
import { type ResolvedCabinet, type CabinetInput } from "../../engine/cabinet";
import { resolveCabinetWithIdentity } from "../../engine/cabinet/resolver";
import { cabinetInputSchema } from "../../engine/cabinet/model";
import type { HardwareCatalogue } from "../catalogue/library";
import { planV2Schema, type HardwarePlanV2 } from "./plan";
import { resolveTechnology } from "./resolve";
export const technologyCommandSchema = z.discriminatedUnion("type", [
  z.strictObject({ type: z.literal("replace-plan"), plan: planV2Schema }),
  z.strictObject({
    type: z.literal("resize"),
    width: z.number().finite().min(100).max(5000),
  }),
]);
/** UI and pasted AI share this transactional entry. Failed commands leave state intact. */
export function createTechnologySession(
  initial: CabinetInput,
  plan: HardwarePlanV2,
  library: HardwareCatalogue,
  identityMode: ResolvedCabinet["identityMode"] = "stable",
) {
  let state = {
    cabinet: structuredClone(initial),
    plan: planV2Schema.parse(plan),
  };
  let result = resolveTechnology(
    resolveCabinetWithIdentity(state.cabinet, {}, identityMode),
    state.plan,
    library,
  );
  const history: (typeof state)[] = [],
    future: (typeof state)[] = [];
  const restore = (next: typeof state) => {
    const r = resolveTechnology(
      resolveCabinetWithIdentity(next.cabinet, {}, identityMode),
      next.plan,
      library,
    );
    state = next;
    result = r;
    return r;
  };
  return {
    identityMode,
    get result() {
      return result;
    },
    get cabinet() {
      return structuredClone(state.cabinet);
    },
    execute(raw: unknown) {
      const command = technologyCommandSchema.parse(raw),
        next = structuredClone(state);
      if (command.type === "replace-plan") next.plan = command.plan;
      else
        next.cabinet = cabinetInputSchema.parse({
          ...next.cabinet,
          instance: {
            ...next.cabinet.instance,
            modules: {
              ...next.cabinet.instance?.modules,
              dimensions: {
                ...next.cabinet.instance?.modules?.dimensions,
                width: command.width,
              },
            },
          },
        });
      const previous = state,
        r = restore(next);
      history.push(previous);
      future.length = 0;
      return r;
    },
    undo() {
      if (history.length) {
        const previous = state;
        restore(history.at(-1)!);
        history.pop();
        future.push(previous);
      }
      return result;
    },
    redo() {
      if (future.length) {
        const previous = state;
        restore(future.at(-1)!);
        future.pop();
        history.push(previous);
      }
      return result;
    },
  };
}
export function createTechnologySessionFromResolved(
  cabinet: ResolvedCabinet,
  plan: HardwarePlanV2,
  library: HardwareCatalogue,
) {
  return createTechnologySession(
    cabinetInputSchema.parse({
      id: cabinet.id,
      profile: cabinet.profile,
      keys: cabinet.keys,
      instance: {
        modules: cabinet.modules,
        partOverrides: cabinet.partOverrides,
      },
      position: cabinet.position,
      rotationYDeg: cabinet.rotationYDeg,
    }),
    plan,
    library,
    cabinet.identityMode,
  );
}
