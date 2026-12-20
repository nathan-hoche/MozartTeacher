"use client";

import Link from "next/link";
import { useTranslation } from "react-i18next";
import { useNoteFormat } from "@/components/NoteFormatProvider";
import { LIBRARY_PIECES } from "@/lib/library";
import { withBasePath } from "@/lib/base-path";
import { useLocale } from "@/lib/i18n/client";
import { pick } from "@/lib/i18n/config";
import { renderNoteText } from "@/lib/notes";

const BUNDLED_ASSETS = [
  {
    name: "Salamander Grand Piano V3",
    author: "Alexander Holm",
    license: "CC BY 3.0",
    file: "/licenses/salamander-CC-BY-3.0.txt",
  },
  {
    name: "Basic Pitch",
    author: "Spotify AB",
    license: "Apache-2.0",
    file: "/licenses/basic-pitch-Apache-2.0.txt",
  },
  {
    name: "VexFlow",
    author: "VexFlow contributors",
    license: "MIT",
    file: "/licenses/vexflow-MIT.txt",
  },
  {
    name: "Bravura",
    author: "Steinberg Media Technologies GmbH",
    license: "SIL OFL 1.1",
    file: "/licenses/bravura-OFL-1.1.txt",
  },
  {
    name: "Geist & Geist Mono",
    author: "The Geist Project Authors",
    license: "SIL OFL 1.1",
    file: "/licenses/geist-OFL-1.1.txt",
  },
  {
    name: "Instrument Serif",
    author: "The Instrument Serif Project Authors",
    license: "SIL OFL 1.1",
    file: "/licenses/instrument-serif-OFL-1.1.txt",
  },
  {
    name: "Mozart Teacher",
    author: "Nathan Hoche",
    license: "MIT",
    file: "/licenses/mozart-teacher-MIT.txt",
  },
] as const;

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

      <section aria-labelledby="bundled-credits" className="space-y-3">
        <h2 id="bundled-credits" className="display text-2xl text-ivory">
          {t("playPage.bundledTitle")}
        </h2>
        <p className="max-w-2xl text-sm leading-relaxed text-muted">
          {t("playPage.bundledIntro")}
        </p>
        <ul className="divide-y divide-line/60 rounded-xl border border-line bg-panel/40">
          {BUNDLED_ASSETS.map((asset) => (
            <li
              key={asset.name}
              className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 px-4 py-3 text-sm sm:px-5"
            >
              <span className="text-ivory">
                {asset.name}
                <span className="ml-2 text-[11px] text-muted">{asset.author}</span>
              </span>
              <a
                href={withBasePath(asset.file)}
                target="_blank"
                rel="noreferrer"
                className="text-xs text-brass hover:underline"
              >
                {asset.license}
              </a>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
