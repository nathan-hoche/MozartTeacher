import { LOCALE_COOKIE, resolveLocale, type Locale } from "./config";

/**
 * Persist the choice where JS can see it. Kept outside components so
 * the React compiler doesn't treat the DOM write as a render side effect.
 */
export function persistLocale(locale: Locale) {
  document.cookie = `${LOCALE_COOKIE}=${locale}; path=/; max-age=31536000; samesite=lax`;
  document.documentElement.lang = locale;
}

export function readLocaleCookie(): Locale | null {
  if (typeof document === "undefined") return null;
  const match = document.cookie
    .split("; ")
    .find((entry) => entry.startsWith(`${LOCALE_COOKIE}=`));
  return match ? resolveLocale(match.split("=")[1]) : null;
}
