"use client";

import Link from "next/link";
import { useTranslation } from "react-i18next";
import { useNoteFormat } from "@/components/NoteFormatProvider";
import { LIBRARY_PIECES } from "@/lib/library";
import { useLocale } from "@/lib/i18n/client";
import { pick } from "@/lib/i18n/config";
import { renderNoteText } from "@/lib/notes";

export default function CreditsPage() {
  const { t } = useTranslation();
  const locale = useLocale();
  const format = useNoteFormat();

  return (
    <div className="space-y-8">
      <Link href="/play" className="text-xs text-muted transition-colors hover:text-ivory">
        {t("playPage.creditsBack")}
      </Link>

      <header>
        <p className="text-[11px] uppercase tracking-[0.2em] text-brass">
          {t("playPage.creditsEyebrow")}
        </p>
        <h1 className="display mt-2 text-4xl text-ivory sm:text-5xl">
          {t("playPage.creditsTitle")}
        </h1>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted">
          {t("playPage.creditsIntro")}
        </p>
      </header>

      <ul className="divide-y divide-line/60 rounded-xl border border-line bg-panel/40">
        {LIBRARY_PIECES.map((piece) => (
          <li key={piece.slug} className="px-4 py-4 sm:px-5">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <Link
                href={`/play/${piece.slug}`}
                className="text-sm text-ivory transition-colors hover:text-brass"
              >
                {renderNoteText(pick(piece.title, locale), format)}
              </Link>
              <span className="text-[11px] text-muted">
                {renderNoteText(pick(piece.composer, locale), format)}
              </span>
            </div>
            <p className="mt-1 text-[11px] leading-relaxed text-muted">
              {piece.source ? pick(piece.source.attribution, locale) : null}
            </p>
            <p className="mt-1 text-[10px] uppercase tracking-[0.12em] text-brass/80">
              {piece.source
                ? pick(piece.source.license, locale)
                : t("playPage.publicDomain")}
            </p>
          </li>
        ))}
      </ul>
    </div>
  );
}
