import { useEffect, useSyncExternalStore, type ReactNode } from "react";
import {
  resources,
  fallbackLocale,
  getLocaleDefinition,
  type Locale,
  type MessageKey,
} from "./config";
export {
  resources,
  localeDefinitions,
  type Locale,
  type MessageKey,
} from "./config";

const listeners = new Set<() => void>();
const missing = new Set<string>();
export const localeStorageKey = "gptmeble.locale.v1";
export function resolveLocale(
  stored?: string | null,
  preferred?: string,
): Locale {
  if (stored && Object.hasOwn(resources, stored)) return stored as Locale;
  const language = preferred?.split("-")[0].toLowerCase();
  return language && Object.hasOwn(resources, language)
    ? (language as Locale)
    : fallbackLocale;
}
function initialLocale(): Locale {
  if (typeof window === "undefined") return fallbackLocale;
  try {
    return resolveLocale(
      localStorage.getItem(localeStorageKey),
      navigator.language,
    );
  } catch {
    return resolveLocale(null, navigator.language);
  }
}
let locale = initialLocale();
export const getLocale = () => locale;
export function setLocale(next: Locale) {
  if (!Object.hasOwn(resources, next) || locale === next) return;
  locale = next;
  try {
    localStorage.setItem(localeStorageKey, next);
  } catch {
    /* preference is optional */
  }
  listeners.forEach((f) => f());
}
export function translate(
  key: MessageKey,
  params: Record<string, string | number> = {},
  language: Locale = locale,
): string {
  const dictionary = Object.hasOwn(resources, language)
    ? resources[language]
    : resources[fallbackLocale];
  const local = Object.hasOwn(dictionary, key) ? dictionary[key] : undefined;
  const fallback = Object.hasOwn(resources[fallbackLocale], key)
    ? resources[fallbackLocale][key]
    : undefined;
  const value = local ?? fallback;
  if (!local) {
    if (import.meta.env.DEV && !missing.has(key)) {
      missing.add(key);
      console.warn(`Missing UI translation: ${key}`);
    }
  }
  if (!value) return key;
  const text = value.replace(/\{(\w+)\}/g, (_, name: string) => {
    const v = params[name];
    return typeof v === "number"
      ? formatNumber(v, language)
      : (v ?? `{${name}}`);
  });
  const pseudo =
    typeof location !== "undefined" &&
    new URLSearchParams(location.search).has("uiPseudo");
  return pseudo
    ? `⟦${text}${" ·".repeat(Math.ceil(text.length * 0.18))}⟧`
    : text;
}
export function formatNumber(value: number, language: Locale = locale) {
  return new Intl.NumberFormat(getLocaleDefinition(language).intl, {
    maximumFractionDigits: 2,
  }).format(value);
}
export function formatLength(value: number, language: Locale = locale) {
  return new Intl.NumberFormat(getLocaleDefinition(language).intl, {
    style: "unit",
    unit: "millimeter",
    unitDisplay: "short",
    maximumFractionDigits: 2,
  }).format(value);
}
export function parseDimension(value: string) {
  const trimmed = value.trim();
  return trimmed && /^[-+]?(?:\d+(?:[.,]\d*)?|[.,]\d+)$/.test(trimmed)
    ? Number(trimmed.replace(",", "."))
    : NaN;
}
export function pluralKey(count: number, language: Locale = locale) {
  return new Intl.PluralRules(getLocaleDefinition(language).intl).select(count);
}
export function quantity(
  kind: "fastener" | "operation" | "front",
  count: number,
  language: Locale = locale,
) {
  const category = pluralKey(count, language);
  const candidate = `count.${kind}.${category}`;
  const dictionary = Object.hasOwn(resources, language)
    ? resources[language]
    : resources[fallbackLocale];
  const key = (
    Object.hasOwn(dictionary, candidate) ? candidate : `count.${kind}.other`
  ) as MessageKey;
  return translate(key, { count }, language);
}
const subscribe = (f: () => void) => {
  listeners.add(f);
  return () => {
    listeners.delete(f);
  };
};
export function useI18n() {
  const language = useSyncExternalStore(
    subscribe,
    getLocale,
    () => "pl" as Locale,
  );
  return { locale: language, t: translate, formatNumber, setLocale };
}
export function I18nProvider({ children }: { children: ReactNode }) {
  const { locale: language } = useI18n();
  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);
  return children;
}
