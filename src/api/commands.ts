import { z } from "zod";
import {
  cabinetParamsSchema,
  materialSchema,
  objectSchema,
  panelParamsSchema,
  projectSchema,
  vectorSchema,
} from "../domain/schema";
const id = z.string().min(1).max(80);
const command = <O extends string, S extends z.ZodType>(op: O, payload: S) =>
  z.strictObject({ op: z.literal(op), payload });
export const mutationSchema = z.discriminatedUnion("op", [
  command(
    "create_project",
    z.strictObject({ id, name: z.string().min(1).max(150) }),
  ),
  command("import_project", projectSchema),
  command("add_object", objectSchema),
  command(
    "update_params",
    z.strictObject({
      id,
      params: z.union([
        cabinetParamsSchema.partial(),
        panelParamsSchema.partial(),
      ]),
    }),
  ),
  command(
    "set_transform",
    z.strictObject({
      id,
      position: vectorSchema,
      rotationYDeg: z.number().min(-360).max(360),
    }),
  ),
  command("remove_object", z.strictObject({ id })),
  command("duplicate_object", z.strictObject({ id, newId: id })),
  command("set_material", materialSchema),
]);
export const commandSchema = z.union([
  mutationSchema,
  command("batch", z.array(mutationSchema).min(1).max(200)),
  command("undo", z.strictObject({})),
  command("redo", z.strictObject({})),
  command(
    "set_door_angle",
    z.strictObject({ id, angle: z.number().min(0).max(110) }),
  ),
]);
export type Mutation = z.infer<typeof mutationSchema>;
export type Command = z.infer<typeof commandSchema>;
export const getCommandSchema = () =>
  z.toJSONSchema(commandSchema, { target: "draft-2020-12" });
