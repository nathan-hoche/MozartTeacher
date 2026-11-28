"use client";

import Link from "next/link";
import { useTranslation } from "react-i18next";
import { Keyboard } from "@/components/Keyboard";
import { EnableMic, MicMeter } from "@/components/Mic";
import { PathList } from "@/components/PathList";
import { LESSONS } from "@/lib/curriculum";
import { useLocale } from "@/lib/i18n/client";
import { pick } from "@/lib/i18n/config";
import { currentStreak, useProgress } from "@/lib/progress";

export default function Home() {
  const progress = useProgress();
  const { t } = useTranslation();
  const locale = useLocale();
  const streak = currentStreak(progress);
  const accuracy =
    progress.totalAttempts > 0
      ? Math.round((progress.totalCorrect / progress.totalAttempts) * 100)
      : 0;
  const nextLesson =
    LESSONS.find((lesson) => !progress.lessons[lesson.slug]?.completed) ??
    LESSONS[LESSONS.length - 1];
  const completed = LESSONS.filter((lesson) => progress.lessons[lesson.slug]?.completed).length;
  const nextTitle = pick(nextLesson.title, locale);

  return (
    <div className="space-y-20">
      {/* ------------------------------------------------------------- hero */}
      <section className="grid items-center gap-10 lg:grid-cols-[1.15fr_0.85fr]">
        <div>
          <p className="mb-5 flex items-center gap-2 text-[11px] uppercase tracking-[0.22em] text-brass">
            <span className="h-px w-8 bg-brass/60" />
            {t("home.eyebrow")}
          </p>
          <h1 className="display text-[clamp(2.7rem,6vw,4.6rem)] text-ivory">
            {t("home.hero1")}
            <br />
            {t("home.hero2")}
            <br />
            <span className="italic text-brass">{t("home.hero3")}</span>
          </h1>
          <p className="mt-6 max-w-xl text-[15px] leading-relaxed text-muted">
            {t("home.intro")}
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Link href={`/learn/${nextLesson.slug}`} className="btn btn-primary">
              {completed > 0
                ? t("home.continueLesson", { title: nextTitle })
                : t("home.startLesson", { title: nextTitle })}
            </Link>
            <Link href="/reading" className="btn btn-ghost">
              {t("home.tryReading")}
            </Link>
          </div>
          <p className="mt-5 text-xs text-muted">
            {completed > 0
              ? t("home.progressLine", {
                  count: streak,
                  completed,
                  total: LESSONS.length,
                })
              : t("home.firstLessonHint")}
          </p>
        </div>

        <div className="card relative overflow-hidden p-6">
          <div
            className="pointer-events-none absolute inset-0 opacity-40"
            style={{
              background:
                "radial-gradient(420px 220px at 85% -10%, rgba(230,181,102,0.22), transparent 70%)",
            }}
          />
          <div className="relative">
            <MicMeter />
            <div className="mt-5">
              <EnableMic />
            </div>
            <div className="mt-5 rounded-xl border border-line bg-ink-2/80 p-3">
              <p className="text-[11px] leading-relaxed text-muted">{t("home.noMic")}</p>
              <div className="mt-2 flex flex-wrap gap-1">
                {["A", "S", "D", "F", "G", "H", "J", "K"].map((key) => (
                  <span key={key} className="kbd">
                    {key}
                  </span>
                ))}
                <span className="ml-1 self-center text-[11px] text-muted">
                  {t("home.keyboardLegend")}
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ---------------------------------------------------------- keyboard */}
      <section className="card overflow-hidden p-5 sm:p-7">
        <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="display text-2xl text-ivory">{t("home.mapTitle")}</h2>
            <p className="mt-1 text-sm text-muted">{t("home.mapText")}</p>
          </div>
          <Link href="/learn/find-c" className="text-xs text-brass hover:underline">
            {t("home.mapLink")}
          </Link>
        </div>
        <Keyboard low={48} high={72} labels="c" keyWidth={70} />
      </section>

      <PathList />

      {/* ----------------------------------------------------------- tools */}
      <section className="grid gap-4 md:grid-cols-3">
        <Link href="/reading" className="card group p-6 transition-colors hover:border-brass/40">
          <h3 className="display text-xl text-ivory">{t("home.toolReadingTitle")}</h3>
          <p className="mt-2 text-sm leading-relaxed text-muted">{t("home.toolReadingText")}</p>
          <span className="mt-4 inline-block text-xs text-brass">{t("home.toolReadingCta")}</span>
        </Link>
        <Link href="/play" className="card group p-6 transition-colors hover:border-brass/40">
          <h3 className="display text-xl text-ivory">{t("home.toolPlayTitle")}</h3>
          <p className="mt-2 text-sm leading-relaxed text-muted">{t("home.toolPlayText")}</p>
          <span className="mt-4 inline-block text-xs text-brass">{t("home.toolPlayCta")}</span>
        </Link>
        <Link href="/setup" className="card group p-6 transition-colors hover:border-brass/40">
          <h3 className="display text-xl text-ivory">{t("home.toolSetupTitle")}</h3>
          <p className="mt-2 text-sm leading-relaxed text-muted">{t("home.toolSetupText")}</p>
          <span className="mt-4 inline-block text-xs text-brass">{t("home.toolSetupCta")}</span>
        </Link>
      </section>

      {/* ----------------------------------------------------------- stats */}
      <section className="grid grid-cols-3 divide-x divide-line rounded-xl border border-line bg-panel/60">
        {[
          { label: t("home.statStreak"), value: streak },
          { label: t("home.statAnswered"), value: progress.totalAttempts },
          { label: t("home.statAccuracy"), value: `${accuracy}%` },
        ].map((stat) => (
          <div key={stat.label} className="px-5 py-6 text-center">
            <div className="display text-3xl tabular-nums text-ivory">{stat.value}</div>
            <div className="mt-1 text-[11px] uppercase tracking-[0.14em] text-muted">
              {stat.label}
            </div>
          </div>
        ))}
      </section>
    </div>
  );
}
