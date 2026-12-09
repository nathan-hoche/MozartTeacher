"use client";

import Link from "next/link";
import { useTranslation } from "react-i18next";
import { useNoteFormat } from "@/components/NoteFormatProvider";
import { useLocale } from "@/lib/i18n/client";
import { pick } from "@/lib/i18n/config";
import { EXAMS, examKey, getLevelReadiness, STRAND_MESSAGE_KEY } from "@/lib/exams";
import { renderNoteText } from "@/lib/notes";
import { useProgress } from "@/lib/progress";

function percent(value: number): number {
  return Math.round(value * 100);
}

export function ExamIndex() {
  const { t } = useTranslation();
  const locale = useLocale();
  const format = useNoteFormat();
  const progress = useProgress();
  const text = (value: { fr: string; en: string }) =>
    renderNoteText(pick(value, locale), format);

  return (
    <div className="space-y-10">
      <header className="max-w-3xl">
        <p className="text-[11px] uppercase tracking-[0.2em] text-brass">{t("exam.eyebrow")}</p>
        <h1 className="display mt-2 text-4xl text-ivory sm:text-5xl">{t("exam.title")}</h1>
        <p className="mt-3 text-sm leading-relaxed text-muted">{t("exam.intro")}</p>
      </header>

      <aside className="rounded-xl border border-brass/25 bg-brass/[0.04] p-5">
        <p className="text-[11px] uppercase tracking-[0.16em] text-brass">
          {t("exam.honestyTitle")}
        </p>
        <p className="mt-2 text-sm leading-relaxed text-[#d8d2c6]">{t("exam.honestyText")}</p>
      </aside>

      <section className="grid gap-4 sm:grid-cols-2">
        {EXAMS.map((exam) => {
          const record = progress.exams[examKey(exam.level)];
          const readiness = getLevelReadiness(progress, exam.level);
          const readyCount = readiness.filter((entry) => entry.ready).length;
          return (
            <Link
              key={exam.level}
              href={`/exam/${exam.level}`}
              className="card group flex flex-col p-6 transition-colors hover:border-brass/40"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] uppercase tracking-[0.16em] text-brass">
                  {t("common.level", { level: exam.level })}
                </span>
                {record?.passed ? (
                  <span className="chip border-sage/40 text-sage">✓ {t("exam.verified")}</span>
                ) : (
                  <span className="chip">
                    {record
                      ? t("exam.best", { percent: percent(record.bestAccuracy) })
                      : t("exam.notYet")}
                  </span>
                )}
              </div>

              <h2 className="display mt-3 text-2xl text-ivory transition-colors group-hover:text-brass">
                {text(exam.title)}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-muted">
                {text(exam.subtitle)}
              </p>

              <div className="mt-5 flex flex-wrap gap-1.5">
                {readiness.map((entry) => (
                  <span
                    key={entry.strand}
                    className={`inline-flex items-center gap-1.5 rounded-full border px-2 py-1 text-[10px] ${
                      entry.ready
                        ? "border-sage/40 text-sage"
                        : "border-line text-muted"
                    }`}
                  >
                    <span
                      className={`h-1 w-1 rounded-full ${
                        entry.ready ? "bg-sage" : "bg-line-strong"
                      }`}
                    />
                    {t(`exam.${STRAND_MESSAGE_KEY[entry.strand]}`)}
                  </span>
                ))}
              </div>

              <div className="mt-auto flex items-end justify-between gap-3 pt-5">
                <span className="text-xs text-muted">
                  {t("exam.readinessShort", {
                    ready: readyCount,
                    total: readiness.length,
                  })}
                </span>
                <span className="text-xs text-brass">
                  {record ? t("exam.continue") : t("exam.open")} →
                </span>
              </div>
            </Link>
          );
        })}
      </section>

      <p className="text-xs leading-relaxed text-muted">{t("exam.introNoGate")}</p>
    </div>
  );
}
