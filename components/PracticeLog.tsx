"use client";

import Link from "next/link";
import { useTranslation } from "react-i18next";
import { LESSONS } from "@/lib/curriculum";
import { ALL_PIECES } from "@/lib/pieces";
import { useLocale } from "@/lib/i18n/client";
import { pick } from "@/lib/i18n/config";
import { renderNoteText } from "@/lib/notes";
import { useProgress, type PracticeSession, type SessionKind } from "@/lib/progress";
import { useNoteFormat } from "@/components/NoteFormatProvider";

const ICONS: Record<SessionKind, string> = {
  lesson: "◇",
  reading: "♪",
  piece: "♫",
  rhythm: "◷",
  ear: "◎",
  exam: "✧",
};

const KIND_KEY: Record<SessionKind, string> = {
  lesson: "kindLesson",
  reading: "kindReading",
  piece: "kindPiece",
  rhythm: "kindRhythm",
  ear: "kindEar",
  exam: "kindExam",
};

export function PracticeLog({
  limit = 5,
  showHeader = true,
  showLink = true,
  className = "",
}: {
  limit?: number;
  showHeader?: boolean;
  showLink?: boolean;
  className?: string;
}) {
  const { t } = useTranslation();
  const locale = useLocale();
  const format = useNoteFormat();
  const progress = useProgress();
  const sessions = progress.sessions.slice(0, limit);

  const labelFor = (session: PracticeSession) => {
    if (session.label) return session.label;
    if (session.kind === "lesson" || session.kind === "reading") {
      const lesson = LESSONS.find((entry) => entry.slug === session.id);
      return lesson
        ? renderNoteText(pick(lesson.title, locale), format)
        : t(`log.${KIND_KEY[session.kind]}`);
    }
    if (session.kind === "piece") {
      const piece = ALL_PIECES.find((entry) => entry.slug === session.id);
      return piece ? renderNoteText(pick(piece.title, locale), format) : session.id;
    }
    return t(`log.${KIND_KEY[session.kind]}`);
  };

  const dateFormat = new Intl.DateTimeFormat(locale, {
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });

  return (
    <section className={className}>
      {showHeader ? (
        <div className="mb-3 flex flex-wrap items-end justify-between gap-2">
          <div>
            <h2 className="display text-2xl text-ivory">{t("log.title")}</h2>
            <p className="mt-1 text-sm text-muted">{t("log.subtitle")}</p>
          </div>
          {showLink ? (
            <Link href="/settings" className="text-xs text-brass hover:underline">
              {t("home.logAll")}
            </Link>
          ) : null}
        </div>
      ) : null}

      {sessions.length === 0 ? (
        <p className="rounded-xl border border-line bg-panel/60 p-5 text-sm text-muted">
          {t("log.empty")}
        </p>
      ) : (
        <ul className="divide-y divide-line/60 rounded-xl border border-line bg-panel/40 px-4 sm:px-5">
          {sessions.map((session, index) => (
            <li key={`${session.at}-${session.id}-${index}`} className="flex items-center gap-3 py-3">
              <span className="w-4 shrink-0 text-center text-brass" aria-hidden="true">
                {ICONS[session.kind]}
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm text-ivory">{labelFor(session)}</p>
                <p className="mt-0.5 text-[11px] text-muted">
                  {t(`log.${KIND_KEY[session.kind]}`)} · {dateFormat.format(session.at)}
                  {session.notes > 0 ? ` · ${t("common.noteCount", { count: session.notes })}` : ""}
                  {session.timing !== undefined
                    ? ` · ${t("log.timing", { ms: Math.round(session.timing) })}`
                    : ""}
                </p>
              </div>
              <span
                className={`shrink-0 font-mono text-sm ${
                  session.accuracy >= 0.8
                    ? "text-sage"
                    : session.accuracy >= 0.5
                      ? "text-ivory"
                      : "text-rose"
                }`}
              >
                {Math.round(session.accuracy * 100)}%
              </span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
