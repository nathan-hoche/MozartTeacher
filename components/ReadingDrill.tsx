"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useTranslation } from "react-i18next";
import { Keyboard } from "@/components/Keyboard";
import { Staff } from "@/components/Staff";
import { MicMeter, EnableMic } from "@/components/Mic";
import { getEngine } from "@/lib/engine";
import { useComputerKeyboard, useEngineState, useNoteListener } from "@/lib/hooks";
import { pitchClass, snapToWhiteRange } from "@/lib/music";
import { formatNote, formatPitchClasses, pitchClassLabel, renderNoteText } from "@/lib/notes";
import { useNoteFormat } from "@/components/NoteFormatProvider";
import { distanceText } from "@/lib/i18n/format";
import { useLocale } from "@/lib/i18n/client";
import { pick } from "@/lib/i18n/config";
import type { DrillConfig } from "@/lib/curriculum";
import { getProgress, pickNote, recordAnswer, recordSession, useProgress } from "@/lib/progress";

export type ReadingDrillResult = {
  correct: number;
  wrong: number;
  answered: number;
  total: number;
  /** Correct notes over expected notes + wrong attempts, so retries count. */
  accuracy: number;
  /** Average time per correct answer, in milliseconds. */
  avgMs?: number;
};

type Props = {
  config: DrillConfig;
  sessionId: string;
  sessionKind?: "lesson" | "reading";
  nextHref?: string;
  nextLabel?: string;
  /** Set false in an exam: the exam records its own attempt. */
  record?: boolean;
  /** Hide the answer reveal, skip and reference-tone aids. */
  examMode?: boolean;
  onResult?: (result: ReadingDrillResult) => void;
};

type Stats = {
  correct: number;
  wrong: number;
  streak: number;
  bestStreak: number;
  times: number[];
  misses: number[];
};

const EMPTY_STATS: Stats = { correct: 0, wrong: 0, streak: 0, bestStreak: 0, times: [], misses: [] };

function buildQueue(config: DrillConfig, count: number): number[] {
  const progress = getProgress();
  const queue: number[] = [];
  const recent: number[] = [];
  for (let i = 0; i < count; i++) {
    const note = pickNote(config.pool, progress, recent);
    queue.push(note);
    recent.push(note);
    if (recent.length > 6) recent.shift();
  }
  return queue;
}

function rangeFor(pool: number[]) {
  return snapToWhiteRange(Math.min(...pool) - 2, Math.max(...pool) + 2);
}

export function ReadingDrill({
  config,
  sessionId,
  sessionKind = "lesson",
  nextHref,
  nextLabel,
  record = true,
  examMode = false,
  onResult,
}: Props) {
  const { mic } = useEngineState();
  const progress = useProgress();
  const { t } = useTranslation();
  const locale = useLocale();
  const format = useNoteFormat();
  const middleC = formatNote(60, format);
  const whiteScale = formatPitchClasses([60, 62, 64, 65, 67, 69, 71], format, ", ");
  const [phase, setPhase] = useState<"ready" | "playing" | "done">("ready");
  const [queue, setQueue] = useState<number[]>([]);
  const [index, setIndex] = useState(0);
  const [status, setStatus] = useState<"listening" | "correct" | "wrong">("listening");
  const [feedback, setFeedback] = useState<string | null>(null);
  const [wrongPick, setWrongPick] = useState<number | null>(null);
  const [revealed, setRevealed] = useState(false);
  const [stats, setStats] = useState<Stats>(EMPTY_STATS);
  const startedAt = useRef(0);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const answeredRef = useRef(false);
  const reported = useRef(false);

  const target = queue[index];
  const { low, high } = useMemo(() => rangeFor(config.pool), [config.pool]);

  const clearTimer = () => {
    if (timer.current) clearTimeout(timer.current);
    timer.current = null;
  };

  const showPrompt = useCallback((next: number) => {
    startedAt.current = performance.now();
    answeredRef.current = false;
    setIndex(next);
    setStatus("listening");
    setFeedback(null);
    setWrongPick(null);
    setRevealed(false);
  }, []);

  const start = useCallback(() => {
    clearTimer();
    reported.current = false;
    setQueue(buildQueue(config, config.length));
    setStats(EMPTY_STATS);
    setPhase("playing");
    showPrompt(0);
  }, [config, showPrompt]);

  useEffect(() => clearTimer, []);

  useEffect(() => {
    if (phase !== "done" || reported.current) return;
    reported.current = true;
    const expected = queue.length;
    const answered = stats.correct + stats.wrong;
    if (record) {
      recordSession(sessionId, expected > 0 ? stats.correct / expected : 0, {
        kind: sessionKind,
        notes: expected,
        complete: expected > 0 && answered >= expected,
      });
    }
    onResult?.({
      correct: stats.correct,
      wrong: stats.wrong,
      answered,
      total: expected,
      accuracy:
        expected > 0 ? Math.min(1, stats.correct / (expected + stats.wrong)) : 0,
      avgMs:
        stats.times.length > 0
          ? stats.times.reduce((sum, value) => sum + value, 0) / stats.times.length
          : undefined,
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase]);

  const advance = () => {
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      timer.current = null;
      if (index + 1 >= queue.length) setPhase("done");
      else showPrompt(index + 1);
    }, 620);
  };

  const answer = useCallback(
    (midi: number) => {
      if (phase !== "playing" || target === undefined || answeredRef.current) return;

      const matches = config.matchOctave ? midi === target : pitchClass(midi) === pitchClass(target);
      const elapsed = performance.now() - startedAt.current;

      if (matches) {
        answeredRef.current = true;
        recordAnswer(target, true, elapsed);
        setStatus("correct");
        setWrongPick(null);
        setFeedback(t("drill.correct", { note: formatNote(target, format) }));
        setStats((prev) => {
          const streak = prev.streak + 1;
          return {
            correct: prev.correct + 1,
            wrong: prev.wrong,
            streak,
            bestStreak: Math.max(prev.bestStreak, streak),
            times: [...prev.times, elapsed],
            misses: prev.misses,
          };
        });
        advance();
      } else {
        recordAnswer(target, false);
        setStatus("wrong");
        setWrongPick(midi);
        setFeedback(
          t("drill.wrong", {
            played: formatNote(midi, format),
            target: formatNote(target, format),
            distance: distanceText(midi, target, t),
          }),
        );
        setStats((prev) => ({
          ...prev,
          wrong: prev.wrong + 1,
          streak: 0,
          misses: [...prev.misses, target],
        }));
      }
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [phase, target, config.matchOctave, index, t, format],
  );

  useNoteListener((event) => answer(event.midi));
  useComputerKeyboard(mic !== "on", answer);

  const accuracy =
    stats.correct + stats.wrong > 0
      ? Math.round((stats.correct / (stats.correct + stats.wrong)) * 100)
      : 0;
  const avgTime =
    stats.times.length > 0
      ? stats.times.reduce((sum, value) => sum + value, 0) / stats.times.length / 1000
      : 0;
  const avgLabel = new Intl.NumberFormat(locale, { maximumFractionDigits: 1 }).format(avgTime);

  // ------------------------------------------------------------- ready
  if (phase === "ready") {
    return (
      <div className="card mx-auto max-w-2xl p-8">
        <p className="text-[11px] uppercase tracking-[0.18em] text-brass">
          {config.mode === "staff" ? t("drill.sightReading") : t("drill.findNote")}
        </p>
        <h2 className="display mt-3 text-3xl text-ivory">
          {config.prompt ? renderNoteText(pick(config.prompt, locale), format) : t("drill.ready")}
        </h2>
        <ul className="mt-6 space-y-3 text-sm leading-relaxed text-muted">
          <li className="flex gap-3">
            <span className="text-brass">01</span>
            {config.mode === "staff" ? t("drill.step1Staff") : t("drill.step1Play")}
          </li>
          <li className="flex gap-3">
            <span className="text-brass">02</span>
            {t("drill.step2")}
          </li>
          <li className="flex gap-3">
            <span className="text-brass">03</span>
            {t("drill.step3", { count: config.length })}
          </li>
        </ul>
        <div className="mt-8 flex flex-wrap items-center gap-3">
          <button type="button" className="btn btn-primary" onClick={start}>
            {t("drill.start", { count: config.length })}
          </button>
          {mic !== "on" ? (
            <EnableMic compact />
          ) : (
            <span className="chip text-sage">{t("mic.listening")}</span>
          )}
        </div>
        {mic !== "on" ? (
          <p className="mt-4 text-xs leading-relaxed text-muted">{t("drill.micOffHint")}</p>
        ) : null}
      </div>
    );
  }

  // ------------------------------------------------------------- done
  if (phase === "done") {
    if (onResult) {
      return (
        <div className="card p-8 text-center text-sm text-muted">{t("exam.analysing")}</div>
      );
    }
    // "Weakest" = the note missed most often in this round, not just the last miss.
    const missCounts = new Map<number, number>();
    for (const midi of stats.misses) {
      missCounts.set(midi, (missCounts.get(midi) ?? 0) + 1);
    }
    let weak: number | null = null;
    for (const [midi, count] of missCounts) {
      if (weak === null || count > (missCounts.get(weak) ?? 0)) weak = midi;
    }
    return (
      <div className="card rise mx-auto max-w-2xl p-8">
        <p className="text-[11px] uppercase tracking-[0.18em] text-brass">
          {t("drill.roundComplete")}
        </p>
        <h2 className="display mt-3 text-4xl text-ivory">
          {accuracy >= 90
            ? t("drill.resultClean")
            : accuracy >= 70
              ? t("drill.resultSolid")
              : t("drill.resultLearning")}
        </h2>
        <div className="mt-8 grid grid-cols-3 gap-4">
          {[
            { label: t("drill.accuracy"), value: `${accuracy}%` },
            { label: t("drill.bestStreak"), value: stats.bestStreak },
            { label: t("drill.avgAnswer"), value: t("drill.seconds", { value: avgLabel }) },
          ].map((stat) => (
            <div key={stat.label} className="rounded-lg border border-line bg-ink-2 p-4">
              <div className="display text-2xl text-ivory">{stat.value}</div>
              <div className="mt-1 text-[11px] uppercase tracking-[0.12em] text-muted">
                {stat.label}
              </div>
            </div>
          ))}
        </div>
        {weak !== null ? (
          <p className="mt-5 text-sm text-muted">
            {t("drill.weakest", { note: formatNote(weak, format) })}
          </p>
        ) : null}
        <div className="mt-8 flex flex-wrap gap-3">
          <button type="button" className="btn btn-primary" onClick={start}>
            {t("drill.again")}
          </button>
          {nextHref ? (
            <Link href={nextHref} className="btn btn-ghost">
              {nextLabel ?? t("lessonUI.next")} →
            </Link>
          ) : null}
        </div>
      </div>
    );
  }

  // ------------------------------------------------------------- playing
  const answered = stats.correct + stats.wrong;
  const percent = queue.length > 0 ? Math.round((index / queue.length) * 100) : 0;

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_290px]">
      <div className="space-y-5">
        <div className="flex items-center gap-4">
          <div className="h-1 flex-1 overflow-hidden rounded-full bg-white/[0.06]">
            <div
              className="h-full rounded-full bg-brass transition-[width] duration-300"
              style={{ width: `${percent}%` }}
            />
          </div>
          <span className="shrink-0 font-mono text-xs text-muted">
            {Math.min(index + 1, queue.length)} / {queue.length}
          </span>
          <button
            type="button"
            className="btn btn-quiet px-2 py-1 text-xs"
            onClick={() => {
              clearTimer();
              setPhase("done");
            }}
          >
            {t("common.finish")}
          </button>
        </div>

        <div className="card relative overflow-hidden p-6 sm:p-8">
          <div className="mb-2 flex items-center justify-between">
            <span className="text-[11px] uppercase tracking-[0.16em] text-muted">
              {config.mode === "staff"
                ? config.clef === "treble"
                  ? t("drill.trebleClef")
                  : t("drill.bassClef")
                : t("drill.playThisNote")}
            </span>
            {!examMode ? (
              <button
                type="button"
                className="btn btn-quiet px-2 py-1 text-xs"
                onClick={() => target !== undefined && getEngine().noteOn(target, 1.4)}
              >
                {t("common.hearIt")}
              </button>
            ) : null}
          </div>

          {config.mode === "staff" && target !== undefined ? (
            <Staff
              notes={[target]}
              clef={config.clef}
              keySignature={config.keySignature}
              height={165}
              highlight={status === "correct" ? 0 : undefined}
              names={
                revealed || status === "correct" ? [formatNote(target, format)] : undefined
              }
            />
          ) : (
            <div className="flex min-h-[190px] flex-col items-center justify-center gap-2">
              <span className="display text-6xl text-brass sm:text-7xl">
                {target !== undefined ? formatNote(target, format) : "—"}
              </span>
              <span className="text-xs text-muted">{t("drill.playThisNote")}</span>
            </div>
          )}

          <div className="mt-4 min-h-[52px] text-center" aria-live="polite">
            {feedback ? (
              <p className={`rise text-sm ${status === "correct" ? "text-sage" : "text-rose"}`}>
                {feedback}
              </p>
            ) : (
              <p className="text-sm text-muted">
                {config.mode === "staff" ? t("drill.whichNote") : t("drill.findByName")}
              </p>
            )}
          </div>

          {!examMode ? (
            <div className="mt-3 flex flex-wrap items-center justify-center gap-2">
              <button
                type="button"
                className="btn btn-ghost px-3 py-1.5 text-xs"
                onClick={() => setRevealed((value) => !value)}
              >
                {revealed ? t("common.hideKey") : t("common.showKey")}
              </button>
              <button
                type="button"
                className="btn btn-ghost px-3 py-1.5 text-xs"
                onClick={() => {
                  clearTimer();
                  if (index + 1 >= queue.length) setPhase("done");
                  else showPrompt(index + 1);
                }}
              >
                {t("common.skip")}
              </button>
            </div>
          ) : null}
        </div>

        <div className="card mx-auto w-full max-w-3xl p-4 sm:p-5">
          <div className="mb-2 flex items-center justify-between text-xs text-muted">
            <span>{mic === "on" ? t("drill.playPiano") : t("drill.micOffBar")}</span>
            <span className="hidden sm:inline">
              {config.matchOctave ? t("common.exactOctave") : t("common.anyOctave")}
            </span>
          </div>
          <Keyboard
            low={low}
            high={high}
            active={wrongPick !== null ? [wrongPick] : []}
            target={revealed ? (target ?? null) : null}
            labels="c"
            keyHints={mic !== "on"}
            keyWidth={70}
            onKey={answer}
          />
        </div>
      </div>

      <aside className="space-y-4">
        <div className="card space-y-4 p-5">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <div className="display text-2xl tabular-nums text-ivory">{stats.streak}</div>
              <div className="text-[11px] uppercase tracking-[0.12em] text-muted">
                {t("drill.streak")}
              </div>
            </div>
            <div>
              <div className="display text-2xl tabular-nums text-ivory">{accuracy}%</div>
              <div className="text-[11px] uppercase tracking-[0.12em] text-muted">
                {t("drill.accuracy")}
              </div>
            </div>
            <div>
              <div className="display text-2xl tabular-nums text-ivory">{answered}</div>
              <div className="text-[11px] uppercase tracking-[0.12em] text-muted">
                {t("drill.answered")}
              </div>
            </div>
            <div>
              <div className="display text-2xl tabular-nums text-ivory">{stats.bestStreak}</div>
              <div className="text-[11px] uppercase tracking-[0.12em] text-muted">
                {t("drill.best")}
              </div>
            </div>
          </div>
          <div className="border-t border-line pt-4">
            <MicMeter />
            {mic !== "on" ? (
              <div className="mt-4">
                <EnableMic compact />
              </div>
            ) : null}
          </div>
        </div>

        <div className="card p-5 text-xs leading-relaxed text-muted">
          <p className="mb-2 text-[11px] uppercase tracking-[0.14em] text-brass">
            {t("drill.readingTip")}
          </p>
          <p>
            {config.mode === "staff"
              ? t("drill.tipStaff", { note: middleC })
              : t("drill.tipPlay", {
                  note: pitchClassLabel(0, format),
                  scale: whiteScale,
                })}
          </p>
        </div>

        <div className="card p-5">
          <p className="mb-2 text-[11px] uppercase tracking-[0.14em] text-muted">
            {t("drill.yourNotes")}
          </p>
          <div className="flex flex-wrap gap-1.5">
            {config.pool.slice(0, 14).map((midi) => {
              const stat = progress.notes[String(midi)];
              const acc = stat && stat.attempts >= 2 ? stat.correct / stat.attempts : null;
              return (
                <span
                  key={midi}
                  className={`rounded-md border px-1.5 py-1 font-mono text-[11px] ${
                    acc === null
                      ? "border-line text-muted"
                      : acc >= 0.8
                        ? "border-sage/40 text-sage"
                        : "border-rose/40 text-rose"
                  }`}
                  title={acc === null ? "—" : `${Math.round(acc * 100)}%`}
                >
                  {formatNote(midi, format)}
                </span>
              );
            })}
          </div>
        </div>
      </aside>
    </div>
  );
}
