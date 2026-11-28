"use client";

import { useRouter } from "next/navigation";
import { useTranslation } from "react-i18next";
import { useLocale } from "@/lib/i18n/client";
import { LOCALES } from "@/lib/i18n/config";
import { persistLocale } from "@/lib/i18n/cookie";

export function LanguageSwitch({ className = "" }: { className?: string }) {
  const { t } = useTranslation();
  const locale = useLocale();
  const router = useRouter();

  const choose = (code: (typeof LOCALES)[number]) => {
    if (code === locale) return;
    persistLocale(code);
    router.refresh();
  };

  return (
    <div
      className={`flex shrink-0 items-center rounded-full border border-line p-0.5 ${className}`}
      role="group"
      aria-label={t("nav.language")}
    >
      {LOCALES.map((code) => {
        const active = locale === code;
        return (
          <button
            key={code}
            type="button"
            onClick={() => choose(code)}
            aria-pressed={active}
            className={`rounded-full px-1.5 py-1 text-[10px] font-medium tracking-wide transition-colors ${
              active ? "bg-white/10 text-ivory" : "text-muted hover:text-ivory"
            }`}
          >
            {code.toUpperCase()}
          </button>
        );
      })}
    </div>
  );
}
