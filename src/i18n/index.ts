import { getLanguage, requireApiVersion } from "obsidian";
import { en, type TranslationKey, type TranslationMap } from "./locales/en";
import { ptBR } from "./locales/pt-BR";

export type { TranslationKey, TranslationMap };

export interface LocaleDefinition {
  /** BCP-47 code, e.g. `"en"`, `"pt-BR"`. */
  code: LocaleCode;
  /** Native display name shown in the language dropdown. */
  name: string;
  /** Partial dictionaries automatically fall back to English for missing keys. */
  messages: Partial<TranslationMap>;
}

/**
 * Supported interface locales. To add a new language, drop a file in
 * `src/i18n/locales/` and register it here (see `src/i18n/README.md`).
 */
export const LOCALES = {
  en: { code: "en", name: "English", messages: en },
  "pt-BR": { code: "pt-BR", name: "Português (Brasil)", messages: ptBR },
} as const;

export type LocaleCode = keyof typeof LOCALES;

export const SUPPORTED_LOCALES: readonly LocaleDefinition[] =
  Object.values(LOCALES);

let currentLocale: LocaleCode = "en";

/** Normalize a language tag like `"pt_br"` or `"PT-BR"` to `"pt-br"`. */
function normalizeTag(tag: string): string {
  return tag.trim().replace(/_/g, "-").toLowerCase();
}

/**
 * Resolve any BCP-47 tag (such as Obsidian's `getLanguage()`) to the closest
 * supported locale. Checks exact tag match first (`"pt-br"` → `"pt-BR"`),
 * then primary language subtag (`"pt"` or `"pt-PT"` → `"pt-BR"`), and falls
 * back to `"en"` when unsupported.
 */
export function resolveLocale(tag: string | undefined | null): LocaleCode {
  if (!tag || !tag.trim()) return "en";
  const normalized = normalizeTag(tag);
  const codes = Object.keys(LOCALES) as LocaleCode[];

  const exact = codes.find((code) => normalizeTag(code) === normalized);
  if (exact) return exact;

  const primary = normalized.split("-")[0];
  const byPrimary = codes.find(
    (code) => normalizeTag(code).split("-")[0] === primary,
  );
  return byPrimary ?? "en";
}

/** Obsidian's current UI language tag, or `"en"` on older API versions. */
export function obsidianUiLanguage(): string {
  if (requireApiVersion("1.8.7")) {
    return getLanguage() || "en";
  }
  return "en";
}

/**
 * Set the active interface locale. Passing `""` or `"auto"` follows
 * Obsidian's own UI language. Returns the resolved locale code.
 */
export function setLocale(settingValue?: string): LocaleCode {
  const target =
    !settingValue || settingValue === "auto"
      ? obsidianUiLanguage()
      : settingValue;
  currentLocale = resolveLocale(target);
  return currentLocale;
}

/** The currently active interface locale code. */
export function getLocale(): LocaleCode {
  return currentLocale;
}

/** Native name of a resolved locale, e.g. `"Português (Brasil)"`. */
export function localeName(code: LocaleCode): string {
  return LOCALES[code].name;
}

/**
 * Translate a message key for the active locale (or an explicit override),
 * replacing `{placeholder}` tokens with values from `params`.
 */
export function t(
  key: TranslationKey,
  params?: Record<string, string | number>,
  locale: LocaleCode = currentLocale,
): string {
  const dict = LOCALES[locale]?.messages;
  const template = dict?.[key] ?? en[key];
  if (!params) return template;
  return template.replace(/\{(\w+)\}/g, (match, name: string) =>
    Object.prototype.hasOwnProperty.call(params, name)
      ? String(params[name])
      : match,
  );
}
