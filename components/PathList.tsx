"use client";

import Link from "next/link";
import { useTranslation } from "react-i18next";
import { LevelCheckCard } from "@/components/LevelCheckCard";
import {
  LESSON_CATEGORY_KEY,
  LESSON_LEVELS,
  LESSONS,
  type Lesson,
  type LessonCategory,
} from "@/lib/curriculum";
import { useLocale } from "@/lib/i18n/client";
import { pick } from "@/lib/i18n/config";
import { renderNoteText } from "@/lib/notes";
import { useProgress } from "@/lib/progress";
import { useNoteFormat } from "@/components/NoteFormatProvider";

export function Check({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 16 16" className={className} aria-hidden="true">
      <path
        d="M3.5 8.5l3 3 6-6.5"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function PathList({
  showHeader = true,
  category = "all",
  showChecks = true,
}: {
  showHeader?: boolean;
  category?: LessonCategory | "all";
  showChecks?: boolean;
}) {
  const progress = useProgress();
  const { t } = useTranslation();
  const locale = useLocale();
  const format = useNoteFormat();
  const text = (value: Lesson["title"]) => renderNoteText(pick(value, locale), format);
  const completed = LESSONS.filter((lesson) => progress.lessons[lesson.slug]?.completed).length;
  const visible =
    category === "all" ? LESSONS : LESSONS.filter((lesson) => lesson.category === category);

  return (
    <section>
      {showHeader ? (
        <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="display text-3xl text-ivory">{t("path.title")}</h2>
            <p className="mt-1 text-sm text-muted">{t("path.subtitle")}</p>
          </div>
          <span className="chip">
            {t("path.complete", { completed, total: LESSONS.length })}
          </span>
        </div>
      ) : null}

      <div className="space-y-10">
        {LESSON_LEVELS.map((level) => {
          const lessons = visible.filter((lesson) => lesson.level === level);
          if (lessons.length === 0) return null;
          return (
            <div key={level}>
              <div className="mb-2 flex items-center gap-3 px-1">
                <span className="text-[11px] uppercase tracking-[0.18em] text-brass">
                  {t(`path.levelName${level}`)}
                </span>
                <span className="h-px flex-1 bg-line" />
                <span className="text-[11px] text-muted">{t(`path.levelTitle${level}`)}</span>
              </div>
              <div className="divide-y divide-line/60">
                {lessons.map((lesson) => {
                  const index = LESSONS.indexOf(lesson) + 1;
                  const done = progress.lessons[lesson.slug]?.completed;
                  const best = progress.lessons[lesson.slug]?.bestAccuracy ?? 0;
                  return (
                    <Link
                      key={lesson.slug}
                      href={`/learn/${lesson.slug}`}
                      className="group flex items-center gap-3 rounded-lg px-2 py-4 transition-colors hover:bg-white/[0.025] sm:gap-4 sm:px-3"
                    >
                      <span className="w-7 shrink-0 font-mono text-xs text-muted">
                        {String(index).padStart(2, "0")}
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2">
                          <h3 className="text-[15px] text-ivory sm:truncate">
                            {text(lesson.title)}
                          </h3>
                          {done ? <Check className="h-4 w-4 shrink-0 text-sage" /> : null}
                        </div>
                        <p className="mt-0.5 line-clamp-2 text-sm text-muted sm:truncate">
                          {text(lesson.summary)}
                        </p>
                      </div>
                      <span className="hidden shrink-0 rounded-full border border-line px-2 py-0.5 text-[10px] uppercase tracking-[0.12em] text-muted sm:block">
                        {t(`path.${LESSON_CATEGORY_KEY[lesson.category]}`)}
                      </span>
                      {best > 0 ? (
                        <span className="hidden shrink-0 font-mono text-[11px] text-muted sm:block">
                          {t("path.best", { percent: Math.round(best * 100) })}
                        </span>
                      ) : null}
                      <span className="hidden shrink-0 text-xs text-muted sm:block">
                        {lesson.drill ? t("path.drill") : t("path.readingOnly")}
                      </span>
                      <span className="shrink-0 text-xs text-muted">
                        {t("common.minutes", { count: lesson.minutes })}
                      </span>
                      <span className="shrink-0 text-muted transition-transform group-hover:translate-x-0.5">
                        →
                      </span>
                    </Link>
                  );
                })}
              </div>
              {showChecks ? <LevelCheckCard level={level} /> : null}
            </div>
          );
        })}
      </div>
    </section>
  );
}
