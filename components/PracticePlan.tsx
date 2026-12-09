"use client";

import Link from "next/link";
import { useTranslation } from "react-i18next";
import { LESSON_CATEGORY_KEY } from "@/lib/curriculum";
import { useLocale } from "@/lib/i18n/client";
import { pick } from "@/lib/i18n/config";
import { getCategoryMastery, getDailyPlan, overallMastery, type PlanKind } from "@/lib/mastery";
import { renderNoteText } from "@/lib/notes";
import { useProgress } from "@/lib/progress";
import { useNoteFormat } from "@/components/NoteFormatProvider";

const KIND_KEY: Record<PlanKind, string> = {
  lesson: "kindLesson",
  piece: "kindPiece",
  exercise: "kindExercise",
  ear: "kindEar",
  review: "kindReview",
  exam: "kindExam",
};

export function PracticePlan({ showMastery = true }: { showMastery?: boolean }) {
  const { t } = useTranslation();
  const locale = useLocale();
  const format = useNoteFormat();
  const progress = useProgress();
  const plan = getDailyPlan(progress);
  const mastery = getCategoryMastery(progress);
  const overall = Math.round(overallMastery(progress) * 100);

  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="display text-3xl text-ivory">{t("plan.title")}</h2>
          <p className="mt-1 text-sm text-muted">{t("plan.subtitle")}</p>
        </div>
        <span className="chip">
          {t("plan.overall", { percent: overall })}
        </span>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
        {plan.map((item) => (
          <Link
            key={item.id}
            href={item.href}
            className="card group flex flex-col p-4 transition-colors hover:border-brass/40"
          >
            <span className="text-[10px] uppercase tracking-[0.14em] text-brass">
              {t(`plan.${KIND_KEY[item.kind]}`)}
            </span>
            <span className="mt-2 text-sm leading-snug text-ivory">
              {renderNoteText(pick(item.title, locale), format)}
            </span>
            <span className="mt-1 line-clamp-3 text-[11px] leading-relaxed text-muted">
              {renderNoteText(pick(item.detail, locale), format)}
            </span>
            <span className="mt-auto pt-3 text-[11px] text-brass opacity-0 transition-opacity group-hover:opacity-100">
              {t("plan.open")} →
            </span>
          </Link>
        ))}
      </div>

      {showMastery ? (
        <div className="rounded-xl border border-line bg-panel/40 p-5">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h3 className="text-sm text-ivory">{t("plan.masteryTitle")}</h3>
            <span className="text-[11px] text-muted">{t("plan.masterySubtitle")}</span>
          </div>
          <div className="mt-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
            {mastery.map((entry) => {
              const percent = Math.round(entry.score * 100);
              return (
                <div key={entry.category} className="rounded-lg border border-line bg-ink-2/50 p-3">
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="text-[11px] uppercase tracking-[0.12em] text-muted">
                      {t(`path.${LESSON_CATEGORY_KEY[entry.category]}`)}
                    </span>
                    <span className="font-mono text-[11px] text-ivory">{percent}%</span>
                  </div>
                  <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-line">
                    <div
                      className="h-full rounded-full bg-brass"
                      style={{ width: `${Math.max(2, percent)}%` }}
                    />
                  </div>
                  <p className="mt-1.5 text-[10px] text-muted">
                    {t("plan.masteryLessons", {
                      completed: entry.completed,
                      total: entry.lessons,
                    })}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      ) : null}
    </section>
  );
}
