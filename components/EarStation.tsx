"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { Keyboard } from "@/components/Keyboard";
import { EnableMic, MicMeter } from "@/components/Mic";
import { useNoteFormat } from "@/components/NoteFormatProvider";
import { getEngine } from "@/lib/engine";
import { useComputerKeyboard, useEngineState, useNoteListener } from "@/lib/hooks";
import { snapToWhiteRange } from "@/lib/music";
import { formatNote } from "@/lib/notes";

const SEMITONES: Record<string, number> = {
  m2: 1,
  M2: 2,
  m3: 3,
  M3: 4,
  P4: 5,
  P5: 7,
  M6: 9,
  M7: 11,
  P8: 12,
};

const DEFAULT_POOL = [60, 62, 64, 65, 67, 69, 71, 72];
const DEFAULT_INTERVALS = ["M2", "M3", "P4", "P5", "M6", "P8"];

export type EarStationResult = {
  correct: number;
  total: number;
  accuracy: number;
};

type Phase = "ready" | "playing" | "done";
type Status = "listening" | "correct" | "wrong";

export function EarStation({
  mode,
  length,
  pool = DEFAULT_POOL,
  intervals = DEFAULT_INTERVALS,
  onResult,
}: {
  mode: "note" | "interval";
  length: number;
  pool?: number[];
  intervals?: string[];
  onResult?: (result: EarStationResult) => void;
}) {
  const { t } = useTranslation();
  const format = useNoteFormat();
  const { mic } = useEngineState();

  const [phase, setPhase] = useState<Phase>("ready");
  const [index, setIndex] = useState(0);
  const [correct, setCorrect] = useState(0);
  const [target, setTarget] = useState<number | null>(null);
  const [status, setStatus] = useState<Status>("listening");
  const [feedback, setFeedback] = useState<string | null>(null);
  const [revealed, setRevealed] = useState(false);

  const answeredRef = useRef(false);
  const indexRef = useRef(0);
  const targetRef = useRef<number | null>(null);
  const intervalRef = useRef<string | null>(null);
  const previousRef = useRef<number | null>(null);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const reported = useRef(false);

  const later = useCallback((fn: () => void, ms: number) => {
    timers.current.push(setTimeout(fn, ms));
  }, []);

  const clearTimers = useCallback(() => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
  }, []);

  useEffect(() => () => clearTimers(), [clearTimers]);

  const pickNote = useCallback(() => {
    if (pool.length === 1) return pool[0];
    let choice = pool[Math.floor(Math.random() * pool.length)];
    let guard = 0;
    while (choice === previousRef.current && guard < 12) {
      choice = pool[Math.floor(Math.random() * pool.length)];
      guard++;
    }
    previousRef.current = choice;
    return choice;
  }, [pool]);

  const newQuestion = useCallback(
    (nextIndex: number) => {
      clearTimers();
      if (nextIndex >= length) {
        setPhase("done");
        return;
      }
      indexRef.current = nextIndex;
      setIndex(nextIndex);
      answeredRef.current = false;
      setStatus("listening");
      setFeedback(null);
      setRevealed(false);

      if (mode === "note") {
        const choice = pickNote();
        targetRef.current = choice;
        setTarget(choice);
        later(() => getEngine().noteOn(choice, 1.2), 450);
      } else {
        const choice = intervals[Math.floor(Math.random() * intervals.length)];
        intervalRef.current = choice;
        setTarget(null);
        later(() => {
          getEngine().noteOn(60, 0.9);
          later(() => getEngine().noteOn(60 + SEMITONES[choice], 1.2), 720);
        }, 450);
      }
    },
    [clearTimers, intervals, later, length, mode, pickNote],
  );

  const start = useCallback(() => {
    clearTimers();
    reported.current = false;
    setCorrect(0);
    setPhase("playing");
    newQuestion(0);
  }, [clearTimers, newQuestion]);

  const answerNote = useCallback(
    (midi: number) => {
      if (phase !== "playing" || mode !== "note" || answeredRef.current) return;
      const expected = targetRef.current;
      if (expected === null) return;
      answeredRef.current = true;
      const hit = midi === expected;
      if (hit) {
        setStatus("correct");
        setCorrect((value) => value + 1);
        setFeedback(t("exam.noteCorrect", { note: formatNote(expected, format) }));
      } else {
        setStatus("wrong");
        setRevealed(true);
        setFeedback(t("exam.noteWrong", { note: formatNote(expected, format) }));
      }
      later(() => newQuestion(indexRef.current + 1), hit ? 900 : 1400);
    },
    [format, later, mode, newQuestion, phase, t],
  );

  const answerInterval = useCallback(
    (id: string) => {
      if (phase !== "playing" || mode !== "interval" || answeredRef.current) return;
      const expected = intervalRef.current;
      if (!expected) return;
      answeredRef.current = true;
      const hit = id === expected;
      if (hit) {
        setStatus("correct");
        setCorrect((value) => value + 1);
        setFeedback(t("exam.intervalCorrect", { name: t(`ear.${expected}`) }));
      } else {
        setStatus("wrong");
        setFeedback(t("exam.intervalWrong", { name: t(`ear.${expected}`) }));
      }
      later(() => newQuestion(indexRef.current + 1), 1200);
    },
    [later, mode, newQuestion, phase, t],
  );

  const replay = useCallback(() => {
    if (mode === "note" && targetRef.current !== null) {
      getEngine().noteOn(targetRef.current, 1.2);
      return;
    }
    const id = intervalRef.current;
    if (!id) return;
    getEngine().noteOn(60, 0.9);
    later(() => getEngine().noteOn(60 + SEMITONES[id], 1.2), 720);
  }, [later, mode]);

  useNoteListener((event) => answerNote(event.midi));
  useComputerKeyboard(mic !== "on", answerNote);

  useEffect(() => {
    if (phase !== "done" || reported.current) return;
    reported.current = true;
    onResult?.({
      correct,
      total: length,
      accuracy: length > 0 ? correct / length : 0,
    });
  }, [correct, length, onResult, phase]);

  if (phase === "ready") {
    return (
      <div className="card p-7 sm:p-8">
        <p className="text-[11px] uppercase tracking-[0.18em] text-brass">
          {t("exam.ear")}
        </p>
        <h2 className="display mt-2 text-2xl text-ivory">
          {mode === "note" ? t("exam.notePrompt") : t("exam.intervalPrompt")}
        </h2>
        <p className="mt-3 max-w-lg text-sm leading-relaxed text-muted">
          {mode === "note" ? t("exam.earNoteDetail") : t("exam.earIntervalDetail")}
        </p>
        <div className="mt-6 flex flex-wrap items-center gap-3">
          <button type="button" className="btn btn-primary" onClick={start}>
            {t("exam.startStation")}
          </button>
          {mode === "note" && mic !== "on" ? <EnableMic compact /> : null}
        </div>
      </div>
    );
  }

  if (phase === "done") {
    return (
      <div className="card p-8 text-center text-sm text-muted">{t("exam.analysing")}</div>
    );
  }

  const range = snapToWhiteRange(Math.min(...pool) - 2, Math.max(...pool) + 2);
  const color =
    status === "correct" ? "text-sage" : status === "wrong" ? "text-rose" : "text-muted";

  return (
    <div className="card p-6 sm:p-8">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-[11px] uppercase tracking-[0.18em] text-brass">
          {t("exam.ear")}
        </p>
        <span className="font-mono text-xs text-muted">
          {t("ear.round", { current: index + 1, total: length })}
        </span>
      </div>

      <h2 className="display mt-3 text-2xl text-ivory">
        {mode === "note" ? t("exam.notePrompt") : t("exam.intervalPrompt")}
      </h2>

      <div className="mt-3 min-h-[28px]" aria-live="polite">
        {feedback ? (
          <p className={`rise text-sm ${color}`}>{feedback}</p>
        ) : (
          <p className="text-sm text-muted">{t("exam.listenPrompt")}</p>
        )}
      </div>

      {mode === "interval" ? (
        <div className="mt-5 grid gap-2 sm:grid-cols-3">
          {intervals.map((id) => (
            <button
              key={id}
              type="button"
              disabled={status !== "listening"}
              onClick={() => answerInterval(id)}
              className={`rounded-lg border px-4 py-3 text-sm transition-colors ${
                status !== "listening"
                  ? "border-line text-muted opacity-60"
                  : "border-line text-ivory hover:border-brass/60 hover:bg-brass/[0.04]"
              }`}
            >
              {t(`ear.${id}`)}
            </button>
          ))}
        </div>
      ) : (
        <div className="mt-5">
          <Keyboard
            low={range.low}
            high={range.high}
            target={revealed ? target : null}
            labels="c"
            keyHints={mic !== "on"}
            keyWidth={64}
            onKey={answerNote}
          />
        </div>
      )}

      <div className="mt-4 flex flex-wrap items-center gap-2">
        <button type="button" className="btn btn-ghost px-3 py-1.5 text-xs" onClick={replay}>
          {t("exam.hearAgain")}
        </button>
        {mode === "note" && mic !== "on" ? <EnableMic compact /> : null}
      </div>

      {mode === "note" && mic === "on" ? (
        <div className="mt-4 border-t border-line pt-4">
          <MicMeter />
        </div>
      ) : null}
    </div>
  );
}
