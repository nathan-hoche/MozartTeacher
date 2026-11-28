"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { Keyboard } from "@/components/Keyboard";
import { Staff } from "@/components/Staff";
import { MicMeter, EnableMic } from "@/components/Mic";
import { getEngine } from "@/lib/engine";
import { useComputerKeyboard, useEngineState, useNoteListener } from "@/lib/hooks";
import { describeDistance, midiToName, pitchClass, prettyNote, snapToWhiteRange } from "@/lib/music";
import type { DrillConfig } from "@/lib/curriculum";
import { getProgress, pickNote, recordAnswer, recordSession, useProgress } from "@/lib/progress";

type Props = {
  config: DrillConfig;
  sessionId: string;
  nextHref?: string;
  nextLabel?: string;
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

export function ReadingDrill({ config, sessionId, nextHref, nextLabel }: Props) {
  const { mic } = useEngineState();
  const progress = useProgress();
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

  const target = queue[index];
  const { low, high } = useMemo(() => rangeFor(config.pool), [config.pool]);

  const clearTimer = () => {
    if (timer.current) clearTimeout(timer.current);
    timer.current = null;
  };

  const showPrompt = useCallback((next: number) => {
    startedAt.current = performance.now();
    setIndex(next);
    setStatus("listening");
    setFeedback(null);
    setWrongPick(null);
    setRevealed(false);
  }, []);

  const start = useCallback(() => {
    clearTimer();
    setQueue(buildQueue(config, config.length));
    setStats(EMPTY_STATS);
    setPhase("playing");
    showPrompt(0);
  }, [config, showPrompt]);

  useEffect(() => clearTimer, []);

  useEffect(() => {
    if (phase === "done") {
      const total = stats.correct + stats.wrong;
      recordSession(sessionId, total > 0 ? stats.correct / total : 0);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase]);

  const advance = () => {
    timer.current = setTimeout(() => {
      if (index + 1 >= queue.length) setPhase("done");
      else showPrompt(index + 1);
    }, 620);
  };

  const answer = useCallback(
    (midi: number) => {
      if (phase !== "playing" || target === undefined || status === "correct") return;

      const matches = config.matchOctave ? midi === target : pitchClass(midi) === pitchClass(target);
      const elapsed = performance.now() - startedAt.current;

      if (matches) {
        recordAnswer(target, true, elapsed);
        setStatus("correct");
        setWrongPick(null);
        setFeedback(`Yes — ${prettyNote(target)}`);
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
        const relation = describeDistance(midi, target);
        setFeedback(
          `You played ${prettyNote(midi)}. The answer is ${prettyNote(target)} — ${relation}.`,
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
    [phase, target, status, config.matchOctave, index],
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

  // ------------------------------------------------------------- ready
  if (phase === "ready") {
    return (
      <div className="card mx-auto max-w-2xl p-8">
        <p className="text-[11px] uppercase tracking-[0.18em] text-brass">
          {config.mode === "staff" ? "Sight-reading drill" : "Find the note"}
        </p>
        <h2 className="display mt-3 text-3xl text-ivory">{config.prompt ?? "Ready?"}</h2>
        <ul className="mt-6 space-y-3 text-sm leading-relaxed text-muted">
          <li className="flex gap-3">
            <span className="text-brass">01</span>
            {config.mode === "staff"
              ? "A note appears on the staff. Work out its name, then play it on your piano."
              : `A note name appears. Find and play that key on your piano.`}
          </li>
          <li className="flex gap-3">
            <span className="text-brass">02</span>
            The app listens through your microphone and tells you what it heard. Wrong notes are
            fine — they&apos;re how the app learns what to drill next.
          </li>
          <li className="flex gap-3">
            <span className="text-brass">03</span>
            {config.length} notes per round. You can stop anytime; progress is saved in this browser.
          </li>
        </ul>
        <div className="mt-8 flex flex-wrap items-center gap-3">
          <button type="button" className="btn btn-primary" onClick={start}>
            Start {config.length} notes
          </button>
          {mic !== "on" ? <EnableMic compact /> : <span className="chip text-sage">Listening</span>}
        </div>
        {mic !== "on" ? (
          <p className="mt-4 text-xs leading-relaxed text-muted">
            Without a microphone you can answer by clicking the on-screen keys, or with{" "}
            <span className="kbd">A</span> <span className="kbd">S</span> <span className="kbd">D</span>{" "}
            <span className="kbd">F</span> <span className="kbd">G</span> on your computer keyboard.
          </p>
        ) : null}
      </div>
    );
  }

  // ------------------------------------------------------------- done
  if (phase === "done") {
    const weak = stats.misses.length > 0 ? stats.misses[stats.misses.length - 1] : null;
    return (
      <div className="card rise mx-auto max-w-2xl p-8">
        <p className="text-[11px] uppercase tracking-[0.18em] text-brass">Round complete</p>
        <h2 className="display mt-3 text-4xl text-ivory">
          {accuracy >= 90 ? "That was clean." : accuracy >= 70 ? "Solid work." : "Good — wrong notes teach more."}
        </h2>
        <div className="mt-8 grid grid-cols-3 gap-4">
          {[
            { label: "Accuracy", value: `${accuracy}%` },
            { label: "Best streak", value: stats.bestStreak },
            { label: "Avg. answer", value: `${avgTime.toFixed(1)}s` },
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
            Weakest note this round: <span className="text-ivory">{prettyNote(weak)}</span>. It has
            been weighted into your next round.
          </p>
        ) : null}
        <div className="mt-8 flex flex-wrap gap-3">
          <button type="button" className="btn btn-primary" onClick={start}>
            Again
          </button>
          {nextHref ? (
            <Link href={nextHref} className="btn btn-ghost">
              {nextLabel ?? "Next lesson"} →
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
            Finish
          </button>
        </div>

        <div className="card relative overflow-hidden p-6 sm:p-8">
          <div className="mb-2 flex items-center justify-between">
            <span className="text-[11px] uppercase tracking-[0.16em] text-muted">
              {config.mode === "staff"
                ? config.clef === "treble"
                  ? "Treble clef"
                  : "Bass clef"
                : "Play this note"}
            </span>
            <button
              type="button"
              className="btn btn-quiet px-2 py-1 text-xs"
              onClick={() => target !== undefined && getEngine().noteOn(target, 1.4)}
            >
              ♪ Hear it
            </button>
          </div>

          {config.mode === "staff" && target !== undefined ? (
            <Staff
              notes={[target]}
              clef={config.clef}
              height={165}
              highlight={status === "correct" ? 0 : undefined}
              names={revealed || status === "correct" ? [midiToName(target)] : undefined}
            />
          ) : (
            <div className="flex min-h-[190px] flex-col items-center justify-center gap-2">
              <span className="display text-6xl text-brass sm:text-7xl">
                {target !== undefined ? prettyNote(target) : "—"}
              </span>
              <span className="text-xs text-muted">Play this key on your piano</span>
            </div>
          )}

          <div className="mt-4 min-h-[52px] text-center" aria-live="polite">
            {feedback ? (
              <p
                className={`rise text-sm ${
                  status === "correct" ? "text-sage" : "text-rose"
                }`}
              >
                {feedback}
              </p>
            ) : (
              <p className="text-sm text-muted">
                {config.mode === "staff"
                  ? "Which note is this? Play it."
                  : "Find it by name — the hint below can help."}
              </p>
            )}
          </div>

          <div className="mt-3 flex flex-wrap items-center justify-center gap-2">
            <button
              type="button"
              className="btn btn-ghost px-3 py-1.5 text-xs"
              onClick={() => setRevealed((value) => !value)}
            >
              {revealed ? "Hide key" : "Show me the key"}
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
              Skip
            </button>
          </div>
        </div>

        <div className="card mx-auto w-full max-w-3xl p-4 sm:p-5">
          <div className="mb-2 flex items-center justify-between text-xs text-muted">
            <span>
              {mic === "on"
                ? "Play your piano — listening"
                : "Microphone off — click a key or use A–K on your keyboard"}
            </span>
            <span className="hidden sm:inline">{config.matchOctave ? "exact octave" : "any octave"}</span>
          </div>
          <Keyboard
            low={low}
            high={high}
            active={wrongPick !== null ? [wrongPick] : []}
            target={revealed ? target ?? null : null}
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
              <div className="text-[11px] uppercase tracking-[0.12em] text-muted">Streak</div>
            </div>
            <div>
              <div className="display text-2xl tabular-nums text-ivory">{accuracy}%</div>
              <div className="text-[11px] uppercase tracking-[0.12em] text-muted">Accuracy</div>
            </div>
            <div>
              <div className="display text-2xl tabular-nums text-ivory">{answered}</div>
              <div className="text-[11px] uppercase tracking-[0.12em] text-muted">Answered</div>
            </div>
            <div>
              <div className="display text-2xl tabular-nums text-ivory">{stats.bestStreak}</div>
              <div className="text-[11px] uppercase tracking-[0.12em] text-muted">Best</div>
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
          <p className="mb-2 text-[11px] uppercase tracking-[0.14em] text-brass">Reading tip</p>
          {config.mode === "staff" ? (
            <p>
              Don&apos;t guess by shape. Anchor on a note you know — middle C, or the nearest line —
              then count up one step for each line or space.
            </p>
          ) : (
            <p>
              Find a group of two black keys. C is the white key just to the left. Then walk up the
              white keys: C, D, E, F, G, A, B.
            </p>
          )}
        </div>

        <div className="card p-5">
          <p className="mb-2 text-[11px] uppercase tracking-[0.14em] text-muted">Your notes</p>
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
                  title={acc === null ? "not practised" : `${Math.round(acc * 100)}% correct`}
                >
                  {midiToName(midi)}
                </span>
              );
            })}
          </div>
        </div>
      </aside>
    </div>
  );
}
