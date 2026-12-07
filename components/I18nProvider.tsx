"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import { I18nextProvider } from "react-i18next";
import { i18nFor } from "@/lib/i18n/instances";
import {
  DEFAULT_LOCALE,
  type Locale,
} from "@/lib/i18n/config";
import { persistLocale, readLocaleCookie } from "@/lib/i18n/cookie";

type LocaleContextValue = {
  locale: Locale;
  setLocale: (locale: Locale) => void;
};

const LocaleContext = createContext<LocaleContextValue>({
  locale: DEFAULT_LOCALE,
  setLocale: () => {},
});

/**
 * Locale comes from a cookie on the client. Static/native builds start with
 * the default language, then switch to the saved preference after mount.
 */
export function I18nProvider({
  initialLocale = DEFAULT_LOCALE,
  children,
}: {
  initialLocale?: Locale;
  children: React.ReactNode;
}) {
  const [locale, setLocaleState] = useState<Locale>(initialLocale);
  const i18n = i18nFor(locale);

  useEffect(() => {
    const stored = readLocaleCookie();
    // Hydration-safe: the first client render matches the static HTML, then
    // the saved preference is applied.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (stored && stored !== locale) setLocaleState(stored);
    // The cookie is read only once, after hydration.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    document.documentElement.lang = locale;
  }, [locale]);

  const setLocale = useCallback((next: Locale) => {
    persistLocale(next);
    setLocaleState(next);
  }, []);

  return (
    <LocaleContext.Provider value={{ locale, setLocale }}>
      <I18nextProvider i18n={i18n}>{children}</I18nextProvider>
    </LocaleContext.Provider>
  );
}

export function useSetLocale(): (locale: Locale) => void {
  return useContext(LocaleContext).setLocale;
}
