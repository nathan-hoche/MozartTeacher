import type { Metadata } from "next";
import Link from "next/link";
import { LIBRARY_PIECES } from "@/lib/library";
import { pick } from "@/lib/i18n/config";
import { fr } from "@/lib/i18n/messages/fr";
import { en } from "@/lib/i18n/messages/en";
import { getLocale } from "@/lib/i18n/server";
import { getNoteFormat } from "@/lib/notes-server";
import { renderNoteText } from "@/lib/notes";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  const messages = locale === "en" ? en : fr;
  return {
    title: `${messages.playPage.creditsTitle} — Mozart Teacher`,
    description: messages.playPage.creditsIntro,
  };
}

export default async function CreditsPage() {
  const locale = await getLocale();
  const noteFormat = await getNoteFormat(locale);
  const messages = locale === "en" ? en : fr;

  return (
    <div className="space-y-8">
      <Link href="/play" className="text-xs text-muted transition-colors hover:text-ivory">
        {messages.playPage.creditsBack}
      </Link>

      <header>
        <p className="text-[11px] uppercase tracking-[0.2em] text-brass">
          {messages.playPage.creditsEyebrow}
        </p>
        <h1 className="display mt-2 text-4xl text-ivory sm:text-5xl">
          {messages.playPage.creditsTitle}
        </h1>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted">
          {messages.playPage.creditsIntro}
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
                {renderNoteText(pick(piece.title, locale), noteFormat)}
              </Link>
              <span className="text-[11px] text-muted">
                {renderNoteText(pick(piece.composer, locale), noteFormat)}
              </span>
            </div>
            <p className="mt-1 text-[11px] leading-relaxed text-muted">
              {piece.source ? pick(piece.source.attribution, locale) : null}
            </p>
            <p className="mt-1 text-[10px] uppercase tracking-[0.12em] text-brass/80">
              {piece.source
                ? pick(piece.source.license, locale)
                : messages.playPage.publicDomain}
            </p>
          </li>
        ))}
      </ul>
    </div>
  );
}
