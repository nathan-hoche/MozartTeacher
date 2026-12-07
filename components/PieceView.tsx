"use client";

import Link from "next/link";
import { useTranslation } from "react-i18next";
import { Metronome } from "@/components/Metronome";
import { PlayAlong } from "@/components/PlayAlong";
import { useNoteFormat } from "@/components/NoteFormatProvider";
import { PIECE_CATEGORY_KEY, type Piece } from "@/lib/curriculum";
import { useLocale } from "@/lib/i18n/client";
import { pick } from "@/lib/i18n/config";
import { renderNoteText } from "@/lib/notes";

export function PieceView({
  piece,
  previous,
  next,
}: {
  piece: Piece;
  previous: Piece | null;
  next: Piece | null;
}) {
  const { t } = useTranslation();
  const locale = useLocale();
  const format = useNoteFormat();
  const text = (value: Piece["title"]) => renderNoteText(pick(value, locale), format);
  const meter = piece.meter ?? [4, 4];
  const notesLabel = t("songbook.notes", { count: piece.notes.length });

  return (
    <div className="space-y-8">
      <Link href="/play" className="text-xs text-muted transition-colors hover:text-ivory">
        {t("songbook.back")}
      </Link>

      <header>
        <p className="text-[11px] uppercase tracking-[0.18em] text-brass">
          {t(`songbook.${PIECE_CATEGORY_KEY[piece.category]}`)}
        </p>
        <h1 className="display mt-2 text-4xl text-ivory sm:text-5xl">
          {text(piece.title)}
        </h1>
        <p className="mt-2 text-xs text-muted">
          {text(piece.composer)} · {t("common.level", { level: piece.level })} ·{" "}
          {notesLabel} · {meter[0]}/{meter[1]}
        </p>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted">
          {text(piece.hint)}
        </p>
      </header>

      <PlayAlong piece={piece} showHeading={false} />

      {piece.source ? (
        <div className="rounded-xl border border-line bg-panel/40 p-4 text-xs leading-relaxed text-muted">
          <p className="text-[10px] uppercase tracking-[0.14em] text-brass">
            {t("playPage.source")}
          </p>
          <p className="mt-1">{pick(piece.source.attribution, locale)}</p>
          <p className="mt-1">
            {t("playPage.license")}: {pick(piece.source.license, locale)} ·{" "}
            <Link href="/play/credits" className="text-brass hover:underline">
              {t("songbook.credits")}
            </Link>
          </p>
        </div>
      ) : null}

      <div className="space-y-3 border-t border-line pt-8">
        <div>
          <h2 className="display text-xl text-ivory">{t("playPage.pulseTitle")}</h2>
          <p className="mt-1 max-w-2xl text-sm text-muted">{t("playPage.pulseText")}</p>
        </div>
        <Metronome
          initialBpm={piece.bpm > 120 ? 80 : piece.bpm}
          beatsPerBar={Math.max(1, (meter[0] * 4) / meter[1])}
        />
      </div>

      <nav className="grid gap-3 border-t border-line pt-8 sm:grid-cols-2">
        {previous ? (
          <Link
            href={`/play/${previous.slug}`}
            className="card group p-4 transition-colors hover:border-line-strong"
          >
            <span className="text-[11px] uppercase tracking-[0.14em] text-muted">
              {t("lessonUI.previous")}
            </span>
            <span className="mt-1 block text-sm text-ivory transition-colors group-hover:text-brass">
              ← {text(previous.title)}
            </span>
          </Link>
        ) : (
          <span />
        )}
        {next ? (
          <Link
            href={`/play/${next.slug}`}
            className="card group p-4 text-right transition-colors hover:border-line-strong"
          >
            <span className="text-[11px] uppercase tracking-[0.14em] text-muted">
              {t("lessonUI.next")}
            </span>
            <span className="mt-1 block text-sm text-ivory transition-colors group-hover:text-brass">
              {text(next.title)} →
            </span>
          </Link>
        ) : (
          <span />
        )}
      </nav>
    </div>
  );
}
