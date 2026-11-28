import i18next, { type i18n as I18nInstance } from "i18next";
import type { Locale } from "./config";
import { fr } from "./messages/fr";
import { en } from "./messages/en";

const instances = new Map<Locale, I18nInstance>();

/**
 * One immutable i18n instance per language. Immutability matters: the server
 * can render several requests concurrently, so mutating a shared instance's
 * language would leak between them. The client picks the instance for the
 * locale the server rendered, which keeps hydration identical.
 */
export function i18nFor(locale: Locale): I18nInstance {
  let instance = instances.get(locale);
  if (!instance) {
    instance = i18next.createInstance();
    void instance.init({
      resources: {
        fr: { translation: fr },
        en: { translation: en },
      },
      lng: locale,
      fallbackLng: "fr",
      initAsync: false,
      interpolation: { escapeValue: false },
      returnNull: false,
    });
    instances.set(locale, instance);
  }
  return instance;
}
