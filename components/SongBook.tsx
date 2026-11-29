"use client";

import { useState } from "react";
import Link from "next/link";
import { useTranslation } from "react-i18next";
import { PIECES, PIECE_CATEGORY_KEY } from "@/lib/curriculum";
import { useLocale } from "@/lib/i18n/client";
import { pick } from "@/lib/i18n/config";
import { useProgress } from "@/lib/progress";

function LevelDots({ level }: { level: 1 | 2 | 3 }) {
  return (
    <span className="flex items-center gap-1" aria-hidden="true">
      {[1, 2, 3].map((step) => (
        <span
          key={step}
          className={`h-1.5 w-1.5 rounded-full ${step <= level ? "bg-brass" : "bg-line-strong"}`}
        />
      ))}
    </span>
  );
}

export function SongBook() {
  const { t } = useTranslation();
  const locale = useLocale();
  const progress = useProgress();
  const [level, setLevel] = useState<0 | 1 | 2 | 3>(0);

  const pieces = PIECES.filter((piece) => level === 0 || piece.level === level)
    .slice()
    .sort((a, b) => a.level - b.level);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-2">
        {([0, 1, 2, 3] as const).map((value) => (
          <button
            key={value}
            type="button"
            onClick={() => setLevel(value)}
            aria-pressed={level === value}
            className={`rounded-full border px-3 py-1.5 text-xs transition-colors ${
              level === value
                ? "border-brass/60 bg-brass/10 text-ivory"
                : "border-line text-muted hover:border-line-strong hover:text-ivory"
            }`}
          >
            {value === 0 ? t("songbook.all") : t("songbook.level", { level: value })}
          </button>
        ))}
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {pieces.map((piece) => {
          const best = progress.lessons[piece.slug]?.bestAccuracy ?? 0;
          return (
            <Link
              key={piece.slug}
              href={`/play/${piece.slug}`}
              className="card group flex flex-col p-5 transition-colors hover:border-brass/40"
            >
              <div className="flex items-center justify-between">
                <span className="text-[10px] uppercase tracking-[0.14em] text-muted">
                  {t(`songbook.${PIECE_CATEGORY_KEY[piece.category]}`)}
                </span>
                <LevelDots level={piece.level} />
              </div>

              <h3 className="display mt-3 text-xl leading-tight text-ivory">
                {pick(piece.title, locale)}
              </h3>
              <p className="mt-1 text-xs text-muted">{pick(piece.composer, locale)}</p>

              <div className="mt-auto flex items-center justify-between pt-5 text-xs">
                <span className="text-muted">{t("songbook.notes", { count: piece.notes.length })}</span>
                <span className={best > 0 ? "text-sage" : "text-brass"}>
                  {best > 0
                    ? t("songbook.best", { percent: Math.round(best * 100) })
                    : t("songbook.new")}
                </span>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
