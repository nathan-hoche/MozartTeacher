import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Metronome } from "@/components/Metronome";
import { PlayAlong } from "@/components/PlayAlong";
import { PIECE_CATEGORY_KEY } from "@/lib/curriculum";
import { pick } from "@/lib/i18n/config";
import { fr } from "@/lib/i18n/messages/fr";
import { en } from "@/lib/i18n/messages/en";
import { getLocale } from "@/lib/i18n/server";
import { getNoteFormat } from "@/lib/notes-server";
import { renderNoteText } from "@/lib/notes";
import { allPieceBySlug, pieceNeighbours } from "@/lib/pieces";

type Params = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params;
  const piece = allPieceBySlug(slug);
  if (!piece) return { title: "Mozart Teacher" };
  const locale = await getLocale();
  const noteFormat = await getNoteFormat(locale);
  return {
    title: `${renderNoteText(pick(piece.title, locale), noteFormat)} — Mozart Teacher`,
    description: renderNoteText(pick(piece.hint, locale), noteFormat),
  };
}

export default async function PiecePage({ params }: Params) {
  const { slug } = await params;
  const piece = allPieceBySlug(slug);
  if (!piece) notFound();

  const locale = await getLocale();
  const noteFormat = await getNoteFormat(locale);
  const messages = locale === "en" ? en : fr;
  const notesLabel = (
    piece.notes.length === 1 ? messages.songbook.notes_one : messages.songbook.notes_other
  ).replace("{{count}}", String(piece.notes.length));
  const { previous: prev, next } = pieceNeighbours(piece);
  const meter = piece.meter ?? [4, 4];

  return (
    <div className="space-y-8">
      <Link href="/play" className="text-xs text-muted transition-colors hover:text-ivory">
        {messages.songbook.back}
      </Link>

      <header>
        <p className="text-[11px] uppercase tracking-[0.18em] text-brass">
          {(messages.songbook as Record<string, string>)[PIECE_CATEGORY_KEY[piece.category]]}
        </p>
        <h1 className="display mt-2 text-4xl text-ivory sm:text-5xl">
          {renderNoteText(pick(piece.title, locale), noteFormat)}
        </h1>
        <p className="mt-2 text-xs text-muted">
          {renderNoteText(pick(piece.composer, locale), noteFormat)} · {messages.common.level.replace("{{level}}", String(piece.level))} ·{" "}
          {notesLabel} ·{" "}
          {meter[0]}/{meter[1]}
        </p>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted">
          {renderNoteText(pick(piece.hint, locale), noteFormat)}
        </p>
      </header>

      <PlayAlong piece={piece} showHeading={false} />

      {piece.source ? (
        <div className="rounded-xl border border-line bg-panel/40 p-4 text-xs leading-relaxed text-muted">
          <p className="text-[10px] uppercase tracking-[0.14em] text-brass">
            {messages.playPage.source}
          </p>
          <p className="mt-1">{pick(piece.source.attribution, locale)}</p>
          <p className="mt-1">
            {messages.playPage.license}: {pick(piece.source.license, locale)} ·{" "}
            <Link href="/play/credits" className="text-brass hover:underline">
              {messages.songbook.credits}
            </Link>
          </p>
        </div>
      ) : null}

      <div className="space-y-3 border-t border-line pt-8">
        <div>
          <h2 className="display text-xl text-ivory">{messages.playPage.pulseTitle}</h2>
          <p className="mt-1 max-w-2xl text-sm text-muted">{messages.playPage.pulseText}</p>
        </div>
        <Metronome
          initialBpm={piece.bpm > 120 ? 80 : piece.bpm}
          beatsPerBar={Math.max(1, (meter[0] * 4) / meter[1])}
        />
      </div>

      <nav className="grid gap-3 border-t border-line pt-8 sm:grid-cols-2">
        {prev ? (
          <Link
            href={`/play/${prev.slug}`}
            className="card group p-4 transition-colors hover:border-line-strong"
          >
            <span className="text-[11px] uppercase tracking-[0.14em] text-muted">
              {messages.lessonUI.previous}
            </span>
            <span className="mt-1 block text-sm text-ivory transition-colors group-hover:text-brass">
              ← {renderNoteText(pick(prev.title, locale), noteFormat)}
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
              {messages.lessonUI.next}
            </span>
            <span className="mt-1 block text-sm text-ivory transition-colors group-hover:text-brass">
              {renderNoteText(pick(next.title, locale), noteFormat)} →
            </span>
          </Link>
        ) : (
          <span />
        )}
      </nav>
    </div>
  );
}
