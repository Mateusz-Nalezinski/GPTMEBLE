import { z } from "zod";
import {
  cabinetParamsSchema,
  materialSchema,
  objectSchema,
  panelParamsSchema,
  projectSchema,
  supportedProjectSchema,
  supportedProjectV2Schema,
  vectorSchema,
} from "../domain/schema";
import { cabinetEquipmentSchema } from "../domain/equipment";
import { cabinetLayoutSchema } from "../domain/layout";
const id = z.string().min(1).max(80);
const command = <O extends string, S extends z.ZodType>(op: O, payload: S) =>
  z.strictObject({ op: z.literal(op), payload });
export const mutationV1Schema = z.discriminatedUnion("op", [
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
export const mutationV2Schema = z.union([
  mutationV1Schema,
  command("import_project", supportedProjectV2Schema),
  command("upgrade_project_v2", z.strictObject({})),
  command("set_cabinet_equipment", cabinetEquipmentSchema),
]);
export const mutationSchema = z.union([
  mutationV2Schema,
  command("import_project", supportedProjectSchema),
  command("upgrade_project_v3", z.strictObject({})),
  command("set_cabinet_layout", cabinetLayoutSchema),
]);
const controls = [
  command("undo", z.strictObject({})),
  command("redo", z.strictObject({})),
  command(
    "set_door_angle",
    z.strictObject({ id, angle: z.number().min(0).max(110) }),
  ),
] as const;
export const commandSchema = z.union([
  mutationSchema,
  command("batch", z.array(mutationSchema).min(1).max(200)),
  ...controls,
]);
export type Mutation = z.infer<typeof mutationSchema>;
export type Command = z.infer<typeof commandSchema>;
export const getCommandSchema = () =>
  z.toJSONSchema(
    z.union([
      mutationV1Schema,
      command("batch", z.array(mutationV1Schema).min(1).max(200)),
      ...controls,
    ]),
    { target: "draft-2020-12" },
  );
export const getCommandSchemaV2 = () =>
  z.toJSONSchema(
    z.union([
      mutationV2Schema,
      command("batch", z.array(mutationV2Schema).min(1).max(200)),
      ...controls,
    ]),
    { target: "draft-2020-12", io: "input" },
  );
export const getCommandSchemaV3 = () =>
  z.toJSONSchema(commandSchema, {
    target: "draft-2020-12",
    io: "input",
    reused: "ref",
  });
