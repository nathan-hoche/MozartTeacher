"use client";

import Link from "next/link";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { EarStation } from "@/components/EarStation";
import { useNoteFormat } from "@/components/NoteFormatProvider";
import { PlayAlong } from "@/components/PlayAlong";
import { ReadingDrill } from "@/components/ReadingDrill";
import { useLocale } from "@/lib/i18n/client";
import { pick } from "@/lib/i18n/config";
import { renderNoteText } from "@/lib/notes";
import {
  getLevelReadiness,
  STATION_MESSAGE_KEY,
  STRAND_MESSAGE_KEY,
  type ExamStrand,
  type LevelExam,
} from "@/lib/exams";
import { allPieceBySlug } from "@/lib/pieces";
import { recordExamAttempt, useProgress } from "@/lib/progress";

type Outcome = {
  accuracy: number;
  notes: number;
  passed: boolean;
  timing?: number;
  avgMs?: number;
};

function percent(value: number): number {
  return Math.round(value * 100);
}

export function ExamRunner({ exam }: { exam: LevelExam }) {
  const { t } = useTranslation();
  const locale = useLocale();
  const format = useNoteFormat();
  const progress = useProgress();
  const text = (value: { fr: string; en: string }) =>
    renderNoteText(pick(value, locale), format);
  const [phase, setPhase] = useState<"intro" | "station" | "stationResult" | "report">(
    "intro",
  );
  const [step, setStep] = useState(0);
  const [attempt, setAttempt] = useState(0);
  const [outcomes, setOutcomes] = useState<Record<string, Outcome>>({});

  const station = exam.stations[step];
  const readiness = getLevelReadiness(progress, exam.level);
  const readyCount = readiness.filter((entry) => entry.ready).length;
  const stationLabel = (kind: ExamStrand) => t(`exam.${STATION_MESSAGE_KEY[kind]}`);
  const strandLabel = (kind: ExamStrand) => t(`exam.${STRAND_MESSAGE_KEY[kind]}`);

  const start = () => {
    setOutcomes({});
    setStep(0);
    setAttempt((value) => value + 1);
    setPhase("station");
  };

  const handleResult = (
    current: (typeof exam.stations)[number],
    result: { accuracy: number; notes: number; timing?: number; avgMs?: number },
  ) => {
    const accuracy = Math.min(1, Math.max(0, result.accuracy));
    const paceOk =
      current.pass.maxAvgSeconds === undefined ||
      result.avgMs === undefined ||
      result.avgMs <= current.pass.maxAvgSeconds * 1000;
    const passed = accuracy >= current.pass.accuracy && paceOk;
    setOutcomes((prev) => ({
      ...prev,
      [current.id]: {
        accuracy,
        notes: result.notes,
        passed,
        timing: result.timing,
        avgMs: result.avgMs,
      },
    }));
    setPhase("stationResult");
  };

  const next = () => {
    if (step + 1 >= exam.stations.length) {
      finish();
      return;
    }
    setStep(step + 1);
    setAttempt((value) => value + 1);
    setPhase("station");
  };

  const retryStation = () => {
    setOutcomes((prev) => {
      const copy = { ...prev };
      delete copy[station.id];
      return copy;
    });
    setAttempt((value) => value + 1);
    setPhase("station");
  };

  const finish = () => {
    const results = exam.stations.flatMap((entry) => {
      const outcome = outcomes[entry.id];
      if (!outcome) return [];
      return [
        {
          stationId: entry.id,
          accuracy: outcome.accuracy,
          notes: outcome.notes,
          passed: outcome.passed,
          timing: outcome.timing,
        },
      ];
    });
    recordExamAttempt(exam.level, results, text(exam.title));
    setPhase("report");
  };

  const allPassed = exam.stations.every((entry) => outcomes[entry.id]?.passed);
  const hasFailures = exam.stations.some((entry) => {
    const outcome = outcomes[entry.id];
    return outcome && !outcome.passed;
  });

  // ------------------------------------------------------------- intro
  if (phase === "intro") {
    return (
      <div className="space-y-8">
        <header className="max-w-3xl">
          <Link href="/exam" className="text-xs text-muted transition-colors hover:text-ivory">
            {t("exam.back")}
          </Link>
          <p className="mt-4 text-[11px] uppercase tracking-[0.2em] text-brass">
            {t("exam.eyebrow")} · {t("common.level", { level: exam.level })}
          </p>
          <h1 className="display mt-2 text-4xl text-ivory sm:text-5xl">
            {text(exam.title)}
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-muted">
            {text(exam.subtitle)}
          </p>
        </header>

        <section className="card p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-[11px] uppercase tracking-[0.14em] text-muted">
                {t("exam.allStrands")}
              </p>
              <p className="mt-1 text-sm text-ivory">
                {t("exam.readinessShort", {
                  ready: readyCount,
                  total: readiness.length,
                })}
              </p>
            </div>
            <span className="chip">{t("exam.introPass")}</span>
          </div>
          <div className="mt-4 grid gap-2 sm:grid-cols-2">
            {readiness.map((entry) => (
              <Link
                key={entry.strand}
                href={entry.href}
                className="flex items-center gap-3 rounded-lg border border-line px-3 py-2 text-xs text-muted transition-colors hover:border-line-strong hover:text-ivory"
              >
                <span
                  className={`h-1.5 w-1.5 shrink-0 rounded-full ${
                    entry.ready ? "bg-sage" : "bg-line-strong"
                  }`}
                />
                <span className="flex-1">{strandLabel(entry.strand)}</span>
                <span className={entry.ready ? "text-sage" : "text-muted"}>
                  {percent(entry.score)} %
                </span>
              </Link>
            ))}
          </div>
        </section>

        <section className="space-y-3">
          <h2 className="display text-2xl text-ivory">{t("exam.introStations")}</h2>
          {exam.stations.map((entry, index) => (
            <div
              key={entry.id}
              className="flex gap-4 rounded-xl border border-line bg-panel/40 p-4"
            >
              <span className="w-6 shrink-0 font-mono text-xs text-brass">
                {String(index + 1).padStart(2, "0")}
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-baseline gap-2">
                  <h3 className="text-sm text-ivory">{text(entry.title)}</h3>
                  <span className="rounded-full border border-line px-2 py-0.5 text-[10px] uppercase tracking-[0.1em] text-muted">
                    {stationLabel(entry.kind)}
                  </span>
                </div>
                <p className="mt-1 text-xs leading-relaxed text-muted">
                  {text(entry.detail)}
                </p>
              </div>
              <span className="shrink-0 text-[11px] text-muted">
                {t("exam.threshold", { percent: percent(entry.pass.accuracy) })}
              </span>
            </div>
          ))}
        </section>

        <aside className="rounded-xl border border-brass/25 bg-brass/[0.04] p-5">
          <p className="text-[11px] uppercase tracking-[0.16em] text-brass">
            {t("exam.honestyTitle")}
          </p>
          <p className="mt-2 text-sm leading-relaxed text-[#d8d2c6]">
            {t("exam.honestyText")}
          </p>
        </aside>

        <div className="flex flex-wrap items-center gap-3">
          <button type="button" className="btn btn-primary" onClick={start}>
            {t("exam.start")}
          </button>
          <Link href="/learn" className="btn btn-ghost">
            {t("exam.backToPath")}
          </Link>
        </div>
        <p className="text-xs leading-relaxed text-muted">{t("exam.introNoGate")}</p>
      </div>
    );
  }

  // ----------------------------------------------------------- station
  if (phase === "station" && station) {
    const piece = station.kind === "repertoire" || station.kind === "technique"
      ? allPieceBySlug(station.pieceSlug)
      : null;

    return (
      <div className="space-y-5">
        <header className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="text-[11px] uppercase tracking-[0.18em] text-brass">
              {t("exam.stationOf", {
                current: step + 1,
                total: exam.stations.length,
              })}{" "}
              · {stationLabel(station.kind)}
            </p>
            <h1 className="display mt-1 text-2xl text-ivory sm:text-3xl">
              {text(station.title)}
            </h1>
            <p className="mt-1 max-w-2xl text-sm leading-relaxed text-muted">
              {text(station.detail)}
            </p>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <span className="chip">{t("exam.threshold", { percent: percent(station.pass.accuracy) })}</span>
            <button
              type="button"
              className="btn btn-quiet px-3 py-1.5 text-xs"
              onClick={() => setPhase("intro")}
            >
              {t("exam.overview")}
            </button>
          </div>
        </header>

        {station.kind === "repertoire" || station.kind === "technique" ? (
          piece ? (
            <PlayAlong
              key={`${attempt}-${station.id}`}
              piece={piece}
              showHeading={false}
              examMode
              initialMode="wait"
              onResult={(result) =>
                handleResult(station, {
                  accuracy: result.accuracy,
                  notes: result.total,
                  timing: result.timing,
                })
              }
            />
          ) : (
            <p className="card p-6 text-sm text-muted">{t("exam.missingPiece")}</p>
          )
        ) : null}

        {station.kind === "reading" ? (
          <ReadingDrill
            key={`${attempt}-${station.id}`}
            config={station.config}
            sessionId={`exam-${exam.level}-${station.id}`}
            record={false}
            examMode
            onResult={(result) =>
              handleResult(station, {
                accuracy: result.accuracy,
                notes: result.total,
                avgMs: result.avgMs,
              })
            }
          />
        ) : null}

        {station.kind === "ear" ? (
          <EarStation
            key={`${attempt}-${station.id}`}
            mode={station.mode}
            length={station.length}
            pool={station.pool}
            intervals={station.intervals}
            onResult={(result) =>
              handleResult(station, {
                accuracy: result.accuracy,
                notes: result.total,
              })
            }
          />
        ) : null}
      </div>
    );
  }

  // ----------------------------------------------------- station result
  if (phase === "stationResult" && station) {
    const outcome = outcomes[station.id];
    const passed = Boolean(outcome?.passed);
    return (
      <div className="card rise mx-auto max-w-2xl p-8">
        <p className="text-[11px] uppercase tracking-[0.18em] text-brass">
          {t("exam.stationOf", { current: step + 1, total: exam.stations.length })}
        </p>
        <h2 className="display mt-2 text-3xl text-ivory">{text(station.title)}</h2>
        <div className="mt-5 flex flex-wrap items-baseline gap-4">
          <span className={`display text-5xl ${passed ? "text-sage" : "text-rose"}`}>
            {percent(outcome?.accuracy ?? 0)} %
          </span>
          <span className={`text-sm ${passed ? "text-sage" : "text-rose"}`}>
            {passed ? t("exam.pass") : t("exam.fail")}
          </span>
          <span className="text-xs text-muted">
            {t("exam.threshold", { percent: percent(station.pass.accuracy) })}
          </span>
        </div>
        {outcome?.timing !== undefined ? (
          <p className="mt-2 text-xs text-muted">
            {t("exam.timing", { ms: Math.round(outcome.timing) })}
          </p>
        ) : null}
        {outcome?.avgMs !== undefined && station.kind === "reading" ? (
          <p className="mt-2 text-xs text-muted">
            {t("exam.avgSeconds", {
              value: new Intl.NumberFormat(locale, { maximumFractionDigits: 1 }).format(
                outcome.avgMs / 1000,
              ),
            })}
          </p>
        ) : null}
        <p className="mt-4 text-sm leading-relaxed text-muted">
          {passed ? t("exam.passHint") : t("exam.failHint")}
        </p>
        <div className="mt-7 flex flex-wrap gap-3">
          {passed ? (
            <button type="button" className="btn btn-primary" onClick={next}>
              {step + 1 >= exam.stations.length ? t("exam.seeReport") : t("exam.next")} →
            </button>
          ) : (
            <>
              <button type="button" className="btn btn-primary" onClick={retryStation}>
                {t("exam.retryStation")}
              </button>
              <button type="button" className="btn btn-ghost" onClick={next}>
                {step + 1 >= exam.stations.length
                  ? t("exam.seeReport")
                  : t("exam.skipStation")}{" "}
                →
              </button>
            </>
          )}
        </div>
      </div>
    );
  }

  // -------------------------------------------------------------- report
  return (
    <div className="space-y-8">
      <header>
        <p className="text-[11px] uppercase tracking-[0.2em] text-brass">
          {t("exam.eyebrow")} · {t("common.level", { level: exam.level })}
        </p>
        <h1 className="display mt-2 text-4xl text-ivory">{t("exam.reportTitle")}</h1>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted">
          {allPassed ? t("exam.reportPassText") : t("exam.reportPartialText")}
        </p>
      </header>

      <div className="card p-6">
        <p className={`display text-3xl ${allPassed ? "text-sage" : "text-brass"}`}>
          {allPassed ? t("exam.reportPass") : t("exam.reportPartial")}
        </p>
        <div className="mt-5 divide-y divide-line/60">
          {exam.stations.map((entry, index) => {
            const outcome = outcomes[entry.id];
            return (
              <div key={entry.id} className="flex flex-wrap items-center gap-3 py-3">
                <span className="w-6 shrink-0 font-mono text-xs text-muted">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-sm text-ivory">{text(entry.title)}</p>
                  <p className="text-[11px] text-muted">{stationLabel(entry.kind)}</p>
                </div>
                <span
                  className={`font-mono text-sm ${
                    outcome?.passed ? "text-sage" : "text-rose"
                  }`}
                >
                  {percent(outcome?.accuracy ?? 0)} %
                </span>
                <span className={`text-xs ${outcome?.passed ? "text-sage" : "text-rose"}`}>
                  {outcome?.passed ? t("exam.pass") : t("exam.fail")}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      <section className="card p-5 sm:p-6">
        <p className="text-[11px] uppercase tracking-[0.14em] text-muted">
          {t("exam.allStrands")}
        </p>
        <div className="mt-3 grid gap-2 sm:grid-cols-2">
          {readiness.map((entry) => (
            <Link
              key={entry.strand}
              href={entry.href}
              className="flex items-center gap-3 rounded-lg border border-line px-3 py-2 text-xs text-muted transition-colors hover:border-line-strong hover:text-ivory"
            >
              <span
                className={`h-1.5 w-1.5 shrink-0 rounded-full ${
                  entry.ready ? "bg-sage" : "bg-line-strong"
                }`}
              />
              <span className="flex-1">{strandLabel(entry.strand)}</span>
              <span className={entry.ready ? "text-sage" : "text-muted"}>
                {percent(entry.score)} %
              </span>
            </Link>
          ))}
        </div>
      </section>

      <div className="flex flex-wrap items-center gap-3">
        <button type="button" className="btn btn-primary" onClick={start}>
          {t("exam.retake")}
        </button>
        {allPassed && exam.level < 6 ? (
          <Link href={`/exam/${exam.level + 1}`} className="btn btn-ghost">
            {t("exam.nextLevel")}
          </Link>
        ) : null}
        <Link href="/learn" className="btn btn-ghost">
          {t("exam.backToPath")}
        </Link>
      </div>
      {hasFailures ? (
        <p className="text-xs leading-relaxed text-muted">{t("exam.failHint")}</p>
      ) : null}
    </div>
  );
}
