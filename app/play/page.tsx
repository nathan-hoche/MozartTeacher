"use client";

import { useTranslation } from "react-i18next";
import { SongBook } from "@/components/SongBook";

export default function PlayPage() {
  const { t } = useTranslation();

  return (
    <div className="space-y-8">
      <header>
        <p className="text-[11px] uppercase tracking-[0.2em] text-brass">
          {t("songbook.eyebrow")}
        </p>
        <h1 className="display mt-2 text-4xl text-ivory sm:text-5xl">
          {t("songbook.title")}
        </h1>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted">
          {t("songbook.intro")}
        </p>
      </header>

      <SongBook />
    </div>
  );
}
