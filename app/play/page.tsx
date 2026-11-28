"use client";

import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Metronome } from "@/components/Metronome";
import { PlayAlong } from "@/components/PlayAlong";
import { PIECES, pieceBySlug } from "@/lib/curriculum";
import { useLocale } from "@/lib/i18n/client";
import { pick } from "@/lib/i18n/config";

export default function PlayPage() {
  const { t } = useTranslation();
  const locale = useLocale();
  const [slug, setSlug] = useState(PIECES[0].slug);
  const piece = pieceBySlug(slug) ?? PIECES[0];

  return (
    <div className="space-y-8">
      <header>
        <p className="text-[11px] uppercase tracking-[0.2em] text-brass">
          {t("playPage.eyebrow")}
        </p>
        <h1 className="display mt-2 text-4xl text-ivory sm:text-5xl">{t("playPage.title")}</h1>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted">
          {t("playPage.intro")}
        </p>
      </header>

      <div className="flex flex-wrap gap-2">
        {PIECES.map((item) => {
          const active = item.slug === slug;
          return (
            <button
              key={item.slug}
              type="button"
              onClick={() => setSlug(item.slug)}
              className={`rounded-lg border px-4 py-2.5 text-left text-xs transition-colors ${
                active
                  ? "border-brass/60 bg-brass/10 text-ivory"
                  : "border-line text-muted hover:border-line-strong hover:text-ivory"
              }`}
            >
              <span className="block text-sm">{pick(item.title, locale)}</span>
              <span className="mt-0.5 block text-[10px] text-muted">
                {pick(item.composer, locale)}
              </span>
            </button>
          );
        })}
      </div>

      <PlayAlong key={piece.slug} piece={piece} />

      <div className="space-y-3 border-t border-line pt-8">
        <div>
          <h2 className="display text-xl text-ivory">{t("playPage.pulseTitle")}</h2>
          <p className="mt-1 max-w-2xl text-sm text-muted">{t("playPage.pulseText")}</p>
        </div>
        <Metronome initialBpm={piece.bpm > 120 ? 80 : piece.bpm} />
      </div>
    </div>
  );
}
