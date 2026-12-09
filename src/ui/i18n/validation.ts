import type { Diagnostic } from "../../domain/schema";
import { getLocale, translate, type MessageKey } from "./index";
import { technicalText } from "./technology";

const codes: Readonly<Record<string, MessageKey>> = {
  too_small: "validation.small",
  too_big: "validation.big",
  invalid_type: "validation.type",
  unrecognized_keys: "validation.keys",
  invalid_value: "validation.value",
  invalid_union: "validation.value",
};
/** Public diagnostics stay intact; their code/path are interpreted only at the UI boundary. */
export function validationMessage(error: Diagnostic) {
  const field = error.path.split(".").at(-1) ?? "";
  const known = {
    width: "copy.8e15e9e06eb7",
    height: "copy.a90645be2af3",
    depth: "copy.4d9842656264",
    thickness: "copy.6c2c0af259a5",
  } as const;
  const path =
    field in known
      ? translate(known[field as keyof typeof known])
      : translate("validation.input");
  if (codes[error.code]) return translate(codes[error.code], { path });
  const message = technicalText(error.message);
  return getLocale() === "en" && /[ąćęłńóśźż]/i.test(message)
    ? translate("error.generic")
    : message;
}
