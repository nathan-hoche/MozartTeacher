"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { Keyboard } from "@/components/Keyboard";
import { EnableMic, MicMeter } from "@/components/Mic";
import { getEngine } from "@/lib/engine";
import { useComputerKeyboard, useEngineState, useNoteListener } from "@/lib/hooks";
import { useNoteFormat } from "@/components/NoteFormatProvider";
import { formatNote } from "@/lib/notes";
import { recordSession } from "@/lib/progress";

const TOTAL = 10;
const NOTE_POOL = [60, 62, 64, 65, 67, 69, 71, 72];
const INTERVALS = [
  { id: "M2", semitones: 2 },
  { id: "M3", semitones: 4 },
  { id: "P4", semitones: 5 },
  { id: "P5", semitones: 7 },
  { id: "M6", semitones: 9 },
  { id: "P8", semitones: 12 },
] as const;

type Mode = "note" | "interval";
type Phase = "listening" | "correct" | "wrong" | "done";

export default function EarPage() {
  const { t } = useTranslation();
  const format = useNoteFormat();
  const { mic } = useEngineState();
  const [mode, setMode] = useState<Mode>("note");

  // note mode
  const [target, setTarget] = useState<number | null>(null);
  const [phase, setPhase] = useState<Phase>("listening");
  const [round, setRound] = useState(1);
  const [correct, setCorrect] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const targetRef = useRef<number | null>(null);
  const phaseRef = useRef<Phase>("listening");
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const advanceTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // interval mode
  const [intervalId, setIntervalId] = useState<string | null>(null);
  const [intervalPhase, setIntervalPhase] = useState<Phase>("listening");
  const [intervalRound, setIntervalRound] = useState(1);
  const [intervalCorrect, setIntervalCorrect] = useState(0);
  const [intervalFeedback, setIntervalFeedback] = useState<string | null>(null);
  const intervalRef = useRef<string | null>(null);

  const later = useCallback((fn: () => void, ms: number) => {
    timers.current.push(setTimeout(fn, ms));
  }, []);

  const clearPlayback = useCallback(() => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
  }, []);

  const clearTimers = useCallback(() => {
    clearPlayback();
    if (advanceTimer.current) clearTimeout(advanceTimer.current);
    advanceTimer.current = null;
  }, [clearPlayback]);

  useEffect(() => () => clearTimers(), [clearTimers]);

  const playMidi = useCallback((midi: number) => {
    getEngine().noteOn(midi, 1.1);
  }, []);

  // ------------------------------------------------------------- note mode
  const newNoteRound = useCallback(() => {
    const midi = NOTE_POOL[Math.floor(Math.random() * NOTE_POOL.length)];
    targetRef.current = midi;
    phaseRef.current = "listening";
    setTarget(midi);
    setPhase("listening");
    setRevealed(false);
    setFeedback(null);
    later(() => playMidi(midi), 450);
  }, [later, playMidi]);

  const answer = useCallback(
    (midi: number) => {
      if (phaseRef.current !== "listening" || targetRef.current === null) return;
      if (midi === targetRef.current) {
        phaseRef.current = "correct";
        setPhase("correct");
        setRevealed(true);
        setCorrect((value) => value + 1);
        setFeedback(t("ear.noteCorrect", { note: formatNote(targetRef.current, format) }));
        later(() => {
          if (round >= TOTAL) {
            setPhase("done");
          } else {
            setRound((value) => value + 1);
            newNoteRound();
          }
        }, 1000);
      } else {
        phaseRef.current = "wrong";
        setPhase("wrong");
        setFeedback(t("ear.noteWrong"));
        later(() => {
          if (phaseRef.current === "wrong") {
            phaseRef.current = "listening";
            setPhase("listening");
          }
        }, 1200);
      }
    },
    [format, later, newNoteRound, round, t],
  );

  useNoteListener((event) => answer(event.midi));
  useComputerKeyboard(mic !== "on", answer);

  useEffect(() => {
    if (phase === "done") {
      recordSession("ear-note", correct / TOTAL, { kind: "ear", notes: TOTAL });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase]);

  // --------------------------------------------------------- interval mode
  const newIntervalRound = useCallback(() => {
    const choice = INTERVALS[Math.floor(Math.random() * INTERVALS.length)];
    intervalRef.current = choice.id;
    setIntervalId(choice.id);
    setIntervalPhase("listening");
    setIntervalFeedback(null);
    later(() => {
      getEngine().noteOn(60, 0.9);
      later(() => getEngine().noteOn(60 + choice.semitones, 1.2), 720);
    }, 350);
  }, [later]);

  const replayInterval = useCallback(() => {
    const id = intervalRef.current;
    if (!id) return;
    const choice = INTERVALS.find((entry) => entry.id === id);
    if (!choice) return;
    clearPlayback();
    getEngine().noteOn(60, 0.9);
    later(() => getEngine().noteOn(60 + choice.semitones, 1.2), 720);
  }, [clearPlayback, later]);

  const answerInterval = useCallback(
    (id: string) => {
      if (intervalPhase !== "listening" || !intervalRef.current) return;
      if (id === intervalRef.current) {
        setIntervalCorrect((value) => value + 1);
        setIntervalPhase("correct");
        setIntervalFeedback(t("ear.intervalCorrect", { name: t(`ear.${id}`) }));
      } else {
        setIntervalPhase("wrong");
        setIntervalFeedback(
          t("ear.intervalWrong", { name: t(`ear.${intervalRef.current}`) }),
        );
      }
      if (advanceTimer.current) clearTimeout(advanceTimer.current);
      advanceTimer.current = setTimeout(() => {
        if (intervalRound >= TOTAL) {
          setIntervalPhase("done");
        } else {
          setIntervalRound((value) => value + 1);
          newIntervalRound();
        }
      }, 1100);
    },
    [intervalPhase, intervalRound, newIntervalRound, t],
  );

  useEffect(() => {
    if (intervalPhase === "done") {
      recordSession("ear-interval", intervalCorrect / TOTAL, { kind: "ear", notes: TOTAL });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [intervalPhase]);

  const startNoteGame = () => {
    clearTimers();
    setRound(1);
    setCorrect(0);
    setPhase("listening");
    newNoteRound();
  };

  const startIntervalGame = () => {
    clearTimers();
    setIntervalRound(1);
    setIntervalCorrect(0);
    setIntervalPhase("listening");
    newIntervalRound();
  };

  const switchMode = (next: Mode) => {
    clearTimers();
    setMode(next);
    if (next === "note") {
      if (phase !== "done") startNoteGame();
    } else if (intervalPhase !== "done") {
      startIntervalGame();
    }
  };

  // First round on mount (deferred so the initial HTML and hydration match).
  useEffect(() => {
    const id = setTimeout(() => newNoteRound(), 0);
    return () => clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="space-y-8">
      <header>
        <p className="text-[11px] uppercase tracking-[0.2em] text-brass">{t("ear.eyebrow")}</p>
        <h1 className="display mt-2 text-4xl text-ivory sm:text-5xl">{t("ear.title")}</h1>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted">{t("ear.intro")}</p>
      </header>

      <div className="flex flex-wrap gap-2">
        {(["note", "interval"] as const).map((value) => (
          <button
            key={value}
            type="button"
            onClick={() => switchMode(value)}
            aria-pressed={mode === value}
            className={`rounded-full border px-3 py-1.5 text-xs transition-colors ${
              mode === value
                ? "border-brass/60 bg-brass/10 text-ivory"
                : "border-line text-muted hover:border-line-strong hover:text-ivory"
            }`}
          >
            {value === "note" ? t("ear.tabNote") : t("ear.tabInterval")}
          </button>
        ))}
      </div>

      {mode === "note" ? (
        <div className="space-y-4">
          <div className="card p-6 sm:p-8">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <span className="text-[11px] uppercase tracking-[0.16em] text-muted">
                {t("ear.round", { current: round, total: TOTAL })}
              </span>
              <span className="font-mono text-xs text-muted">
                {t("ear.score", { correct, total: TOTAL })}
              </span>
            </div>

            <div className="flex min-h-[150px] flex-col items-center justify-center gap-3">
              <span className={`display text-6xl ${revealed ? "text-brass" : "text-line-strong"}`}>
                {revealed && target !== null ? formatNote(target, format) : "?"}
              </span>
              <span className="text-xs text-muted">
                {phase === "done" ? t("ear.score", { correct, total: TOTAL }) : t("ear.notePrompt")}
              </span>
            </div>

            <div className="min-h-[40px] text-center" aria-live="polite">
              {feedback ? (
                <p className={`text-sm ${phase === "correct" ? "text-sage" : "text-rose"}`}>
                  {feedback}
                </p>
              ) : null}
            </div>

            <div className="mt-3 flex flex-wrap justify-center gap-2">
              <button
                type="button"
                className="btn btn-ghost px-3 py-1.5 text-xs"
                onClick={() => target !== null && playMidi(target)}
              >
                {t("ear.hearNote")}
              </button>
              <button
                type="button"
                className="btn btn-quiet px-3 py-1.5 text-xs"
                onClick={() => {
                  if (phase !== "done") {
                    clearTimers();
                    setRevealed(true);
                    if (round >= TOTAL) setPhase("done");
                    else {
                      setRound((value) => value + 1);
                      newNoteRound();
                    }
                  }
                }}
              >
                {t("common.skip")}
              </button>
              {phase === "done" ? (
                <button type="button" className="btn btn-primary px-3 py-1.5 text-xs" onClick={startNoteGame}>
                  {t("ear.restart")}
                </button>
              ) : null}
            </div>
          </div>

          <div className="card p-4 sm:p-5">
            <Keyboard
              low={57}
              high={74}
              labels="c"
              keyHints={mic !== "on"}
              keyWidth={64}
              onKey={answer}
            />
          </div>

          <div className="card p-5">
            <MicMeter />
            {mic !== "on" ? (
              <div className="mt-4">
                <EnableMic compact />
              </div>
            ) : null}
          </div>
        </div>
      ) : (
        <div className="card p-6 sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="text-[11px] uppercase tracking-[0.16em] text-muted">
              {t("ear.round", { current: intervalRound, total: TOTAL })}
            </span>
            <span className="font-mono text-xs text-muted">
              {t("ear.score", { correct: intervalCorrect, total: TOTAL })}
            </span>
          </div>

          <div className="flex min-h-[150px] flex-col items-center justify-center gap-3">
            <span className="display text-6xl text-line-strong">
              {intervalPhase === "correct" || intervalPhase === "wrong"
                ? t(`ear.${intervalId}`)
                : "?"}
            </span>
            <span className="text-xs text-muted">
              {intervalPhase === "done"
                ? t("ear.score", { correct: intervalCorrect, total: TOTAL })
                : t("ear.intervalPrompt")}
            </span>
          </div>

          <div className="min-h-[40px] text-center" aria-live="polite">
            {intervalFeedback ? (
              <p className={`text-sm ${intervalPhase === "correct" ? "text-sage" : "text-rose"}`}>
                {intervalFeedback}
              </p>
            ) : null}
          </div>

          <div className="mt-4 flex flex-wrap justify-center gap-2">
            <button type="button" className="btn btn-ghost px-3 py-1.5 text-xs" onClick={replayInterval}>
              {t("ear.hearInterval")}
            </button>
            {intervalPhase === "done" ? (
              <button type="button" className="btn btn-primary px-3 py-1.5 text-xs" onClick={startIntervalGame}>
                {t("ear.restart")}
              </button>
            ) : null}
          </div>

          <div className="mt-6 grid gap-2 sm:grid-cols-3">
            {INTERVALS.map((option) => {
              const answered = intervalPhase === "correct" || intervalPhase === "wrong" || intervalPhase === "done";
              const isAnswer = intervalId === option.id;
              return (
                <button
                  key={option.id}
                  type="button"
                  disabled={answered}
                  onClick={() => answerInterval(option.id)}
                  className={`rounded-lg border px-4 py-2.5 text-left text-sm transition-colors ${
                    answered && isAnswer
                      ? "border-sage/60 bg-sage/5 text-sage"
                      : "border-line text-muted hover:border-line-strong hover:text-ivory"
                  }`}
                >
                  {t(`ear.${option.id}`)}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
