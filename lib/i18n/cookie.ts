import { LOCALE_COOKIE, type Locale } from "./config";

/**
 * Persist the choice where the server can see it. Kept outside components so
 * the React compiler doesn't treat the DOM write as a render side effect.
 */
export function persistLocale(locale: Locale) {
  document.cookie = `${LOCALE_COOKIE}=${locale}; path=/; max-age=31536000; samesite=lax`;
  document.documentElement.lang = locale;
}
