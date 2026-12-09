"use client";

import Link from "next/link";
import { useTranslation } from "react-i18next";
import {
  examForLevel,
  examKey,
  getLevelReadiness,
  STRAND_MESSAGE_KEY,
} from "@/lib/exams";
import { useProgress } from "@/lib/progress";
import type { LessonLevel } from "@/lib/curriculum";

function percent(value: number): number {
  return Math.round(value * 100);
}

/**
 * The checkpoint that sits between two levels on /learn. It never locks the
 * next level: it only reports readiness and links to the next thing to train.
 */
export function LevelCheckCard({ level }: { level: LessonLevel }) {
  const { t } = useTranslation();
  const progress = useProgress();
  const exam = examForLevel(level);
  if (!exam) return null;

  const record = progress.exams[examKey(level)];
  const readiness = getLevelReadiness(progress, level);
  const readyCount = readiness.filter((entry) => entry.ready).length;

  return (
    <div className="mt-3 rounded-xl border border-brass/25 bg-brass/[0.03] p-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-[10px] uppercase tracking-[0.16em] text-brass">
            {t("exam.levelCheckShort", { level })}
          </p>
          <p className="mt-1 text-sm text-ivory">
            {t("exam.readinessShort", { ready: readyCount, total: readiness.length })}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {record?.passed ? (
            <span className="chip border-sage/40 text-sage">✓ {t("exam.verified")}</span>
          ) : (
            <span className="chip">
              {record
                ? t("exam.best", { percent: percent(record.bestAccuracy) })
                : t("exam.notYet")}
            </span>
          )}
          <Link href={`/exam/${level}`} className="btn btn-ghost px-3 py-1.5 text-xs">
            {record ? t("exam.continue") : t("exam.open")} →
          </Link>
        </div>
      </div>

      <div className="mt-3 flex flex-wrap gap-2">
        {readiness.map((entry) => (
          <Link
            key={entry.strand}
            href={entry.href}
            className={`inline-flex items-center gap-1.5 rounded-full border px-2 py-1 text-[10px] transition-colors ${
              entry.ready
                ? "border-sage/40 text-sage"
                : "border-line text-muted hover:border-line-strong hover:text-ivory"
            }`}
          >
            <span
              className={`h-1 w-1 rounded-full ${entry.ready ? "bg-sage" : "bg-line-strong"}`}
            />
            {t(`exam.${STRAND_MESSAGE_KEY[entry.strand]}`)} · {percent(entry.score)} %
          </Link>
        ))}
      </div>
    </div>
  );
}
