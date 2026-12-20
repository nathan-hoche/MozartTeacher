"use client";

import Link from "next/link";
import { useTranslation } from "react-i18next";

export function Footer() {
  const { t } = useTranslation();

  return (
    <footer className="border-t border-line/60">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-2 px-4 py-8 text-xs text-muted sm:flex-row sm:items-center sm:justify-between sm:px-8">
        <p>{t("footer.privacy")}</p>
        <p className="flex items-center gap-4">
          <Link href="/settings" className="hover:text-ivory">
            {t("footer.settings")}
          </Link>
          <span className="text-line-strong">·</span>
          <Link href="/play/credits" className="hover:text-ivory">
            {t("footer.credits")}
          </Link>
          <span className="text-line-strong">·</span>
          <span>{t("footer.tagline")}</span>
        </p>
      </div>
    </footer>
  );
}
