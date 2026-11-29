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
import { useMidi, useMidiChord } from "@/lib/midi";
import { transcribeMicrophone } from "@/lib/polyphonic";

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
const CHORDS = [
  { id: "major", semitones: [0, 4, 7] },
  { id: "minor", semitones: [0, 3, 7] },
  { id: "diminished", semitones: [0, 3, 6] },
  { id: "augmented", semitones: [0, 4, 8] },
] as const;
const MELODY_LENGTH = 4;
const MELODY_POOL = [60, 62, 64, 65, 67, 69, 71, 72];

type Mode = "note" | "interval" | "chord" | "melody";
type Phase = "listening" | "correct" | "wrong" | "done";

export default function EarPage() {
  const { t } = useTranslation();
  const format = useNoteFormat();
  const { mic } = useEngineState();
  const midi = useMidi();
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
  const intervalPhaseRef = useRef<Phase>("listening");

  // chord mode
  const [chordId, setChordId] = useState<string | null>(null);
  const [chordPhase, setChordPhase] = useState<Phase>("listening");
  const [chordRound, setChordRound] = useState(1);
  const [chordCorrect, setChordCorrect] = useState(0);
  const [chordFeedback, setChordFeedback] = useState<string | null>(null);
  const [capturing, setCapturing] = useState(false);
  const chordRef = useRef<string | null>(null);
  const chordPhaseRef = useRef<Phase>("listening");
  const chordToken = useRef(0);

  // melody mode
  const [melody, setMelody] = useState<number[]>([]);
  const [melodyIndex, setMelodyIndex] = useState(0);
  const [melodyPhase, setMelodyPhase] = useState<Phase>("listening");
  const [melodyRound, setMelodyRound] = useState(1);
  const [melodyCorrect, setMelodyCorrect] = useState(0);
  const [melodyFeedback, setMelodyFeedback] = useState<string | null>(null);
  const melodyRef = useRef<number[]>([]);
  const melodyIndexRef = useRef(0);
  const melodyPhaseRef = useRef<Phase>("listening");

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
      if (mode !== "note" || phaseRef.current !== "listening" || targetRef.current === null) return;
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
    [format, later, mode, newNoteRound, round, t],
  );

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
    intervalPhaseRef.current = "listening";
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
      if (intervalPhaseRef.current !== "listening" || !intervalRef.current) return;
      if (id === intervalRef.current) {
        intervalPhaseRef.current = "correct";
        setIntervalCorrect((value) => value + 1);
        setIntervalPhase("correct");
        setIntervalFeedback(t("ear.intervalCorrect", { name: t(`ear.${id}`) }));
      } else {
        intervalPhaseRef.current = "wrong";
        setIntervalPhase("wrong");
        setIntervalFeedback(
          t("ear.intervalWrong", { name: t(`ear.${intervalRef.current}`) }),
        );
      }
      if (advanceTimer.current) clearTimeout(advanceTimer.current);
      advanceTimer.current = setTimeout(() => {
        if (intervalRound >= TOTAL) {
          intervalPhaseRef.current = "done";
          setIntervalPhase("done");
        } else {
          setIntervalRound((value) => value + 1);
          newIntervalRound();
        }
      }, 1100);
    },
    [intervalRound, newIntervalRound, t],
  );

  useEffect(() => {
    if (intervalPhase === "done") {
      recordSession("ear-interval", intervalCorrect / TOTAL, { kind: "ear", notes: TOTAL });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [intervalPhase]);

  // ----------------------------------------------------------- chord mode
  const newChordRound = useCallback(() => {
    const choice = CHORDS[Math.floor(Math.random() * CHORDS.length)];
    chordRef.current = choice.id;
    chordToken.current += 1;
    chordPhaseRef.current = "listening";
    setChordId(choice.id);
    setChordPhase("listening");
    setChordFeedback(null);
    later(
      () => getEngine().chordOn(choice.semitones.map((semitones) => 60 + semitones), 1.8),
      400,
    );
  }, [later]);

  const settleChord = useCallback(
    (correct: boolean, target: string) => {
      if (chordPhaseRef.current !== "listening") return;
      chordPhaseRef.current = correct ? "correct" : "wrong";
      setChordPhase(correct ? "correct" : "wrong");
      if (correct) setChordCorrect((value) => value + 1);
      setChordFeedback(
        correct
          ? t("ear.chordCorrect", { name: t(`ear.${target}`) })
          : t("ear.chordWrong", { name: t(`ear.${target}`) }),
      );
      if (advanceTimer.current) clearTimeout(advanceTimer.current);
      advanceTimer.current = setTimeout(() => {
        if (chordRound >= TOTAL) {
          chordPhaseRef.current = "done";
          setChordPhase("done");
        } else {
          setChordRound((value) => value + 1);
          newChordRound();
        }
      }, 1200);
    },
    [chordRound, newChordRound, t],
  );

  const answerChord = useCallback(
    (id: string) => {
      const target = chordRef.current;
      if (!target) return;
      settleChord(id === target, target);
    },
    [settleChord],
  );

  useMidiChord((held) => {
    const targetId = chordRef.current;
    if (mode !== "chord" || chordPhaseRef.current !== "listening" || !targetId) return;
    const target = CHORDS.find((entry) => entry.id === targetId);
    if (!target) return;
    const targetClasses = target.semitones
      .map((semitones) => semitones % 12)
      .sort((a, b) => a - b);
    const heldClasses = [...new Set(held.map((note) => ((note % 12) + 12) % 12))].sort(
      (a, b) => a - b,
    );
    if (
      heldClasses.length === targetClasses.length &&
      heldClasses.every((pitchClass, index) => pitchClass === targetClasses[index])
    ) {
      settleChord(true, targetId);
    }
  });

  useEffect(() => {
    if (chordPhase === "done") {
      recordSession("ear-chord", chordCorrect / TOTAL, { kind: "ear", notes: TOTAL });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [chordPhase]);

  const replayChord = useCallback(() => {
    const id = chordRef.current;
    if (!id) return;
    const choice = CHORDS.find((entry) => entry.id === id);
    if (!choice) return;
    clearPlayback();
    getEngine().chordOn(
      choice.semitones.map((semitones) => 60 + semitones),
      1.8,
    );
  }, [clearPlayback]);

  const captureChord = useCallback(async () => {
    const id = chordRef.current;
    const token = chordToken.current;
    if (!id || capturing) return;
    const choice = CHORDS.find((entry) => entry.id === id);
    if (!choice) return;
    setCapturing(true);
    setChordFeedback(t("ear.listeningChord"));
    try {
      const result = await transcribeMicrophone(1500);
      if (chordToken.current !== token || chordPhaseRef.current !== "listening") return;
      const targetClasses = choice.semitones
        .map((semitones) => semitones % 12)
        .sort((a, b) => a - b);
      const heard = result.pitchClasses;
      if (
        heard.length === targetClasses.length &&
        heard.every((pitchClass, index) => pitchClass === targetClasses[index])
      ) {
        settleChord(true, id);
      } else {
        setChordFeedback(t("ear.chordHeard"));
      }
    } catch {
      setChordFeedback(t("ear.chordCaptureError"));
    } finally {
      setCapturing(false);
    }
  }, [capturing, settleChord, t]);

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

  const startChordGame = () => {
    clearTimers();
    setChordRound(1);
    setChordCorrect(0);
    chordPhaseRef.current = "listening";
    setChordPhase("listening");
    newChordRound();
  };

  // ---------------------------------------------------------- melody mode
  const playMelody = useCallback(
    (sequence: number[]) => {
      clearPlayback();
      sequence.forEach((midi, index) => {
        later(() => getEngine().noteOn(midi, 0.8), 350 + index * 520);
      });
    },
    [clearPlayback, later],
  );

  const newMelodyRound = useCallback(() => {
    const sequence = Array.from(
      { length: MELODY_LENGTH },
      () => MELODY_POOL[Math.floor(Math.random() * MELODY_POOL.length)],
    );
    melodyRef.current = sequence;
    melodyIndexRef.current = 0;
    melodyPhaseRef.current = "listening";
    setMelody(sequence);
    setMelodyIndex(0);
    setMelodyPhase("listening");
    setMelodyFeedback(null);
    playMelody(sequence);
  }, [playMelody]);

  const answerMelody = useCallback(
    (midi: number) => {
      if (mode !== "melody" || melodyPhaseRef.current !== "listening") return;
      const sequence = melodyRef.current;
      const target = sequence[melodyIndexRef.current];
      if (target === undefined) return;
      if (midi !== target) {
        setMelodyFeedback(t("ear.melodyWrong"));
        return;
      }
      const next = melodyIndexRef.current + 1;
      if (next < sequence.length) {
        melodyIndexRef.current = next;
        setMelodyIndex(next);
        setMelodyFeedback(
          t("ear.melodyStep", { current: next, total: sequence.length }),
        );
        return;
      }
      melodyPhaseRef.current = "correct";
      setMelodyPhase("correct");
      setMelodyCorrect((value) => value + 1);
      setMelodyFeedback(t("ear.melodyCorrect"));
      if (advanceTimer.current) clearTimeout(advanceTimer.current);
      advanceTimer.current = setTimeout(() => {
        if (melodyRound >= TOTAL) {
          melodyPhaseRef.current = "done";
          setMelodyPhase("done");
        } else {
          setMelodyRound((value) => value + 1);
          newMelodyRound();
        }
      }, 1200);
    },
    [melodyRound, mode, newMelodyRound, t],
  );

  useEffect(() => {
    if (melodyPhase === "done") {
      recordSession("ear-melody", melodyCorrect / TOTAL, {
        kind: "ear",
        notes: MELODY_LENGTH * TOTAL,
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [melodyPhase]);

  const replayMelody = useCallback(() => {
    playMelody(melodyRef.current);
  }, [playMelody]);

  const startMelodyGame = () => {
    clearTimers();
    setMelodyRound(1);
    setMelodyCorrect(0);
    melodyIndexRef.current = 0;
    melodyPhaseRef.current = "listening";
    setMelodyPhase("listening");
    newMelodyRound();
  };

  useNoteListener((event) => {
    if (mode === "melody") answerMelody(event.midi);
    else answer(event.midi);
  });
  useComputerKeyboard(mic !== "on", (midi) => {
    if (mode === "melody") answerMelody(midi);
    else answer(midi);
  });

  const switchMode = (next: Mode) => {
    clearTimers();
    setMode(next);
    if (next === "note") {
      if (phase !== "done") startNoteGame();
    } else if (next === "interval") {
      if (intervalPhase !== "done") startIntervalGame();
    } else if (next === "chord") {
      if (chordPhase !== "done") startChordGame();
    } else if (melodyPhase !== "done") {
      startMelodyGame();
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
        {(["note", "interval", "chord", "melody"] as const).map((value) => (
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
            {value === "note"
              ? t("ear.tabNote")
              : value === "interval"
                ? t("ear.tabInterval")
                : value === "chord"
                  ? t("ear.tabChord")
                  : t("ear.tabMelody")}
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
      ) : mode === "interval" ? (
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
      ) : mode === "chord" ? (
        <div className="card p-6 sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="text-[11px] uppercase tracking-[0.16em] text-muted">
              {t("ear.round", { current: chordRound, total: TOTAL })}
            </span>
            <span className="font-mono text-xs text-muted">
              {t("ear.score", { correct: chordCorrect, total: TOTAL })}
            </span>
          </div>

          <div className="flex min-h-[150px] flex-col items-center justify-center gap-3">
            <span className="display text-6xl text-line-strong">
              {chordPhase === "correct" || chordPhase === "wrong"
                ? t(`ear.${chordId}`)
                : "?"}
            </span>
            <span className="text-xs text-muted">
              {chordPhase === "done"
                ? t("ear.score", { correct: chordCorrect, total: TOTAL })
                : t("ear.chordPrompt")}
            </span>
          </div>

          <div className="min-h-[40px] text-center" aria-live="polite">
            {chordFeedback ? (
              <p className={`text-sm ${chordPhase === "correct" ? "text-sage" : "text-rose"}`}>
                {chordFeedback}
              </p>
            ) : midi.enabled ? (
              <p className="text-xs text-sage">{t("ear.midiReady")}</p>
            ) : (
              <p className="text-xs text-muted">{t("ear.midiHint")}</p>
            )}
          </div>

          <div className="mt-4 flex flex-wrap justify-center gap-2">
            <button type="button" className="btn btn-ghost px-3 py-1.5 text-xs" onClick={replayChord}>
              {t("ear.hearChord")}
            </button>
            {mic === "on" ? (
              <button
                type="button"
                className="btn btn-ghost px-3 py-1.5 text-xs"
                onClick={() => void captureChord()}
                disabled={capturing}
              >
                {capturing ? t("ear.listeningChord") : t("ear.captureChord")}
              </button>
            ) : (
              <EnableMic compact />
            )}
            {chordPhase === "done" ? (
              <button
                type="button"
                className="btn btn-primary px-3 py-1.5 text-xs"
                onClick={startChordGame}
              >
                {t("ear.restart")}
              </button>
            ) : null}
          </div>

          <div className="mt-6 grid gap-2 sm:grid-cols-2">
            {CHORDS.map((option) => {
              const answered =
                chordPhase === "correct" || chordPhase === "wrong" || chordPhase === "done";
              const isAnswer = chordId === option.id;
              return (
                <button
                  key={option.id}
                  type="button"
                  disabled={answered}
                  onClick={() => answerChord(option.id)}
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
      ) : (
        <div className="space-y-4">
          <div className="card p-6 sm:p-8">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <span className="text-[11px] uppercase tracking-[0.16em] text-muted">
                {t("ear.round", { current: melodyRound, total: TOTAL })}
              </span>
              <span className="font-mono text-xs text-muted">
                {t("ear.score", { correct: melodyCorrect, total: TOTAL })}
              </span>
            </div>

            <div className="flex min-h-[150px] flex-col items-center justify-center gap-3">
              <span className="display text-4xl text-line-strong sm:text-5xl">
                {melodyPhase === "correct" || melodyPhase === "done"
                  ? melody.map((midi) => formatNote(midi, format)).join(" · ")
                  : melody.map((_, index) => (index < melodyIndex ? "●" : "○")).join(" ")}
              </span>
              <span className="text-xs text-muted">
                {melodyPhase === "done"
                  ? t("ear.score", { correct: melodyCorrect, total: TOTAL })
                  : t("ear.melodyPrompt")}
              </span>
            </div>

            <div className="min-h-[40px] text-center" aria-live="polite">
              {melodyFeedback ? (
                <p className={`text-sm ${melodyPhase === "correct" ? "text-sage" : "text-rose"}`}>
                  {melodyFeedback}
                </p>
              ) : null}
            </div>

            <div className="mt-3 flex flex-wrap justify-center gap-2">
              <button type="button" className="btn btn-ghost px-3 py-1.5 text-xs" onClick={replayMelody}>
                {t("ear.hearMelody")}
              </button>
              {melodyPhase === "done" ? (
                <button
                  type="button"
                  className="btn btn-primary px-3 py-1.5 text-xs"
                  onClick={startMelodyGame}
                >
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
              onKey={answerMelody}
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
      )}
    </div>
  );
}
