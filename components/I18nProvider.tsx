"use client";

import { useEffect } from "react";
import { I18nextProvider } from "react-i18next";
import { i18nFor } from "@/lib/i18n/instances";
import type { Locale } from "@/lib/i18n/config";

/**
 * The locale comes from the server (cookie), so the HTML and the first client
 * render always use the same language. No effect-based switching, no flash.
 */
export function I18nProvider({
  locale,
  children,
}: {
  locale: Locale;
  children: React.ReactNode;
}) {
  const i18n = i18nFor(locale);

  useEffect(() => {
    document.documentElement.lang = locale;
  }, [locale]);

  return <I18nextProvider i18n={i18n}>{children}</I18nextProvider>;
}
