import { frontsPl, frontsEn } from "./fronts";
import { authoringPl, authoringEn } from "./authoring";
import { pl, en } from "./locales";
import { copyPl, copyEn } from "./copy";
import { technologyCopy } from "./technology-copy";
import { technologyPatterns } from "./technology-patterns";
import { drawingEn } from "./drawing.en";
import { drawersEn, drawersPl } from "./drawers";

/** The one registration point for a language and all its presentation resources. */
export const resources = {
  pl: { ...pl, ...copyPl, ...authoringPl, ...frontsPl, ...drawersPl },
  en: { ...en, ...copyEn, ...authoringEn, ...frontsEn, ...drawersEn },
};
export type Locale = keyof typeof resources;
export type MessageKey = keyof typeof resources.pl;
export const fallbackLocale: Locale = "pl";
export interface LocaleDefinition {
  id: Locale;
  name: string;
  intl: string;
  technology: {
    copy: Readonly<Record<string, string>>;
    patterns: readonly (readonly [string, string])[];
  };
}
export const localeDefinitions: readonly LocaleDefinition[] = [
  {
    id: "pl",
    name: "Polski",
    intl: "pl-PL",
    technology: { copy: {}, patterns: [] },
  },
  {
    id: "en",
    name: "English",
    intl: "en-GB",
    technology: {
      copy: { ...technologyCopy, ...drawingEn },
      patterns: technologyPatterns,
    },
  },
];
export function getLocaleDefinition(language: Locale): LocaleDefinition {
  return (
    localeDefinitions.find((definition) => definition.id === language) ??
    localeDefinitions.find((definition) => definition.id === fallbackLocale)!
  );
}
