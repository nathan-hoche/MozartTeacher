"use client";

import { useState } from "react";
import { useTranslation } from "react-i18next";
import { PathList } from "@/components/PathList";
import {
  LESSON_CATEGORIES,
  LESSON_CATEGORY_KEY,
  LESSONS,
  type LessonCategory,
} from "@/lib/curriculum";

export function LearnView() {
  const { t } = useTranslation();
  const [category, setCategory] = useState<LessonCategory | "all">("all");

  return (
    <div className="space-y-10">
      <header className="max-w-2xl">
        <p className="text-[11px] uppercase tracking-[0.2em] text-brass">{t("learn.eyebrow")}</p>
        <h1 className="display mt-2 text-4xl text-ivory sm:text-5xl">
          {t("learn.title", { total: LESSONS.length })}
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-muted">{t("learn.intro")}</p>
      </header>

      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setCategory("all")}
          aria-pressed={category === "all"}
          className={`rounded-full border px-3 py-1.5 text-xs transition-colors ${
            category === "all"
              ? "border-brass/60 bg-brass/10 text-ivory"
              : "border-line text-muted hover:border-line-strong hover:text-ivory"
          }`}
        >
          {t("path.allClasses")}
        </button>
        {LESSON_CATEGORIES.map((value) => (
          <button
            key={value}
            type="button"
            onClick={() => setCategory(value)}
            aria-pressed={category === value}
            className={`rounded-full border px-3 py-1.5 text-xs transition-colors ${
              category === value
                ? "border-brass/60 bg-brass/10 text-ivory"
                : "border-line text-muted hover:border-line-strong hover:text-ivory"
            }`}
          >
            {t(`path.${LESSON_CATEGORY_KEY[value]}`)}
          </button>
        ))}
      </div>

      <PathList showHeader={false} category={category} />

      <section className="rounded-xl border border-line bg-panel/60 p-6">
        <h2 className="display text-xl text-ivory">{t("learn.howTitle")}</h2>
        <div className="mt-4 grid gap-5 text-sm leading-relaxed text-muted sm:grid-cols-3">
          {[1, 2, 3].map((index) => (
            <p key={index}>
              <span className="mb-1 block text-[11px] uppercase tracking-[0.14em] text-brass">
                {t(`learn.how${index}Title`)}
              </span>
              {t(`learn.how${index}Text`)}
            </p>
          ))}
        </div>
      </section>
    </div>
  );
}
