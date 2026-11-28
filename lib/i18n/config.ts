export const LOCALES = ["fr", "en"] as const;
export type Locale = (typeof LOCALES)[number];
export const DEFAULT_LOCALE: Locale = "fr";
/** Readable by JS: the language switch writes it, the server reads it. */
export const LOCALE_COOKIE = "mozart_locale";

/** A string that exists in every supported language. */
export type Localized = Record<Locale, string>;

export function isLocale(value: unknown): value is Locale {
  return typeof value === "string" && (LOCALES as readonly string[]).includes(value);
}

/** Coerce anything (cookie, URL) to a supported locale, defaulting to French. */
export function resolveLocale(value: unknown): Locale {
  return isLocale(value) ? value : DEFAULT_LOCALE;
}

/** Pick the string for the active locale, falling back to the default. */
export function pick(value: Localized, locale: string | undefined): string {
  return value[resolveLocale(locale)] ?? value[DEFAULT_LOCALE];
}
