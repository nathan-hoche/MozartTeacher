import type { Metadata } from "next";
import { SongBook } from "@/components/SongBook";
import { fr } from "@/lib/i18n/messages/fr";
import { en } from "@/lib/i18n/messages/en";
import { getLocale } from "@/lib/i18n/server";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  const messages = locale === "en" ? en : fr;
  return {
    title: `${messages.songbook.title} — Mozart Teacher`,
    description: messages.songbook.intro,
  };
}

export default async function PlayPage() {
  const locale = await getLocale();
  const messages = locale === "en" ? en : fr;

  return (
    <div className="space-y-8">
      <header>
        <p className="text-[11px] uppercase tracking-[0.2em] text-brass">
          {messages.songbook.eyebrow}
        </p>
        <h1 className="display mt-2 text-4xl text-ivory sm:text-5xl">
          {messages.songbook.title}
        </h1>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted">
          {messages.songbook.intro}
        </p>
      </header>

      <SongBook />
    </div>
  );
}
