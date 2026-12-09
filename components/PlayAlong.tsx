"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { Keyboard } from "@/components/Keyboard";
import { Recorder } from "@/components/Recorder";
import { Staff } from "@/components/Staff";
import { MicMeter, EnableMic } from "@/components/Mic";
import { useNoteFormat } from "@/components/NoteFormatProvider";
import { getEngine } from "@/lib/engine";
import { useComputerKeyboard, useEngineState, useNoteListener } from "@/lib/hooks";
import { useMidiChord } from "@/lib/midi";
import { snapToWhiteRange, keyUsesFlats } from "@/lib/music";
import type { Clef } from "@/lib/music";
import { formatNote, pitchClassLabel, renderNoteText } from "@/lib/notes";
import { distanceText } from "@/lib/i18n/format";
import { useLocale } from "@/lib/i18n/client";
import { pick } from "@/lib/i18n/config";
import { loadPracticeBpm, savePracticeBpm } from "@/lib/practice-prefs";
import { transcribeMicrophone } from "@/lib/polyphonic";
import { recordAnswer, recordSession } from "@/lib/progress";
import type { Piece } from "@/lib/curriculum";

type Note = { midi: number; beats: number; midis?: number[] };
type Hand = "right" | "left" | "both";
type CombinedNote = Note & { rightIndex?: number; leftIndex?: number };
type Mode = "wait" | "tempo";
type Phase = "ready" | "playing" | "done";
type Loop = { start: number; end: number };
type Timing = { count: number; sumAbs: number; onTime: number; early: number; late: number };

export type PlayAlongResult = {
  hits: number;
  errors: number;
  answered: number;
  total: number;
  /** Hits over notes + wrong attempts, so both misses and early stops count. */
  accuracy: number;
  /** Average absolute timing error, when a tempo run produced one. */
  timing?: number;
};

/** Expand `[from, to]` repeat sections once, keeping the written order. */
function expandRepeats(notes: Note[], repeats?: [number, number][]): Note[] {
  if (!repeats || repeats.length === 0) return notes;
  const starts = new Map<number, number>();
  repeats.forEach(([from, to]) => {
    if (from >= 0 && to >= from && to < notes.length) starts.set(from, to);
  });
  if (starts.size === 0) return notes;

  const out: Note[] = [];
  let index = 0;
  while (index < notes.length) {
    const end = starts.get(index);
    if (end !== undefined) {
      const section = notes.slice(index, end + 1);
      out.push(...section, ...section);
      index = end + 1;
    } else {
      out.push(notes[index]);
      index++;
    }
  }
  return out;
}

const EMPTY_TIMING: Timing = { count: 0, sumAbs: 0, onTime: 0, early: 0, late: 0 };
const TIMING_WINDOW_MS = 120;

function pitchClassSet(midis: number[]): number[] {
  return [...new Set(midis.map((midi) => ((midi % 12) + 12) % 12))].sort((a, b) => a - b);
}

function timedNotes(notes: Note[]) {
  let onset = 0;
  return notes.map((note, index) => {
    const event = {
      onset,
      index,
      beats: note.beats,
      midis: note.midis && note.midis.length > 0 ? note.midis : [note.midi],
    };
    onset += note.beats;
    return event;
  });
}

/**
 * Merge right and left hands onto one onset timeline. Sustained notes are
 * checked when struck, not re-checked on every right-hand note underneath them.
 */
function mergeHands(right: Note[], left: Note[]): CombinedNote[] {
  type Bucket = { midis: number[]; beats: number; rightIndex?: number; leftIndex?: number };
  const buckets = new Map<number, Bucket>();
  const add = (event: ReturnType<typeof timedNotes>[number], side: "right" | "left") => {
    const key = Math.round(event.onset * 1000) / 1000;
    const bucket = buckets.get(key) ?? { midis: [], beats: event.beats };
    bucket.midis.push(...event.midis);
    bucket.beats = Math.max(bucket.beats, event.beats);
    if (side === "right") bucket.rightIndex = event.index;
    else bucket.leftIndex = event.index;
    buckets.set(key, bucket);
  };
  timedNotes(right).forEach((event) => add(event, "right"));
  timedNotes(left).forEach((event) => add(event, "left"));

  const onsets = [...buckets.keys()].sort((a, b) => a - b);
  return onsets.map((onset, index) => {
    const bucket = buckets.get(onset)!;
    const next = onsets[index + 1];
    const midis = [...new Set(bucket.midis)].sort((a, b) => a - b);
    return {
      midi: midis[midis.length - 1],
      beats:
        next !== undefined
          ? Math.max(bucket.beats, Math.max(0.25, next - onset))
          : Math.max(0.25, bucket.beats),
      midis,
      rightIndex: bucket.rightIndex,
      leftIndex: bucket.leftIndex,
    };
  });
}

function buildSystems(notes: Note[], beatsPerBar: number) {
  const systemBeats = Math.max(4, beatsPerBar * 2);
  const systems: { start: number; notes: Note[]; beats: number }[] = [];
  let current: { start: number; notes: Note[]; beats: number } = { start: 0, notes: [], beats: 0 };
  let beats = 0;
  notes.forEach((entry, noteIndex) => {
    current.notes.push(entry);
    current.beats += entry.beats;
    beats += entry.beats;
    if (beats >= systemBeats && noteIndex < notes.length - 1) {
      systems.push(current);
      current = { start: noteIndex + 1, notes: [], beats: 0 };
      beats = 0;
    }
  });
  if (current.notes.length > 0) systems.push(current);
  return systems;
}

export function PlayAlong({
  piece,
  showHeading = true,
  examMode = false,
  initialMode = "wait",
  onResult,
}: {
  piece: Piece;
  showHeading?: boolean;
  examMode?: boolean;
  initialMode?: Mode;
  onResult?: (result: PlayAlongResult) => void;
}) {
  const { mic } = useEngineState();
  const { t } = useTranslation();
  const locale = useLocale();
  const format = useNoteFormat();

  const [hand, setHand] = useState<Hand>("right");
  const [mode, setMode] = useState<Mode>(initialMode);
  const [phase, setPhase] = useState<Phase>("ready");
  const [index, setIndex] = useState(0);
  const [hits, setHits] = useState(0);
  const [errors, setErrors] = useState(0);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [wrong, setWrong] = useState<number | null>(null);
  const [showNames, setShowNames] = useState(false);
  const [showKey, setShowKey] = useState(false);
  const [countIn, setCountIn] = useState(false);
  const [practiceBpm, setPracticeBpm] = useState(piece.bpm);
  const practiceBpmRef = useRef(practiceBpm);
  useEffect(() => {
    practiceBpmRef.current = practiceBpm;
  }, [practiceBpm]);
  const [loop, setLoop] = useState<Loop | null>(null);
  const [demoing, setDemoing] = useState(false);
  const [timing, setTiming] = useState<Timing>(EMPTY_TIMING);
  const [capturingChord, setCapturingChord] = useState(false);

  const indexRef = useRef(0);
  const hitRef = useRef(false);
  const noteStartedAt = useRef(0);
  /** False during the tempo count-in, so warm-up notes are not graded. */
  const tempoReady = useRef(true);
  const capturingRef = useRef(false);
  const phaseRef = useRef(phase);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const tempoTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const demoTimers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const demoToken = useRef(0);
  const reported = useRef(false);

  const hasLeft = Boolean(piece.left && piece.left.length > 0);
  const spellFlats = keyUsesFlats(piece.keySignature);
  const rightNotes = useMemo(
    () => expandRepeats(piece.notes, piece.repeats),
    [piece],
  );
  const leftNotes = useMemo<Note[]>(
    () =>
      piece.left
        ? expandRepeats(
            piece.left,
            piece.repeats && piece.left.length === piece.notes.length ? piece.repeats : undefined,
          )
        : [],
    [piece],
  );
  const activeNotes = useMemo<CombinedNote[]>(() => {
    if (hand === "both" && leftNotes.length > 0) {
      return mergeHands(rightNotes, leftNotes);
    }
    if (hand === "left") return leftNotes;
    return rightNotes;
  }, [hand, leftNotes, rightNotes]);
  const activeClef: Clef = hand === "left" ? "bass" : "treble";
  const total = activeNotes.length;
  const note = activeNotes[index] ?? activeNotes[0];
  const title = renderNoteText(pick(piece.title, locale), format);
  const hint = piece.slug.startsWith("local-")
    ? t("importPiece.hint")
    : renderNoteText(pick(piece.hint, locale), format);
  const midis = activeNotes.flatMap((entry) =>
    entry.midis && entry.midis.length > 0 ? entry.midis : [entry.midi],
  );

  const [meterNumerator, meterDenominator] = piece.meter ?? [4, 4];
  const beatsPerBar = Math.max(1, (meterNumerator * 4) / meterDenominator);
  const systems = useMemo(
    () => buildSystems(activeNotes, beatsPerBar),
    [activeNotes, beatsPerBar],
  );
  const rightSystems = useMemo(
    () => buildSystems(rightNotes, beatsPerBar),
    [rightNotes, beatsPerBar],
  );
  const leftSystems = useMemo(
    () => buildSystems(leftNotes, beatsPerBar),
    [leftNotes, beatsPerBar],
  );

  const sectionLabel = useCallback(
    (system: { start: number; notes: Note[] }) =>
      `${system.start + 1}–${system.start + system.notes.length}`,
    [],
  );

  const loopLabel = loop ? `${loop.start + 1}–${loop.end}` : null;

  const practiceTotal = loop ? loop.end - loop.start : total;
  const practiceIndex = loop ? index - loop.start + 1 : index + 1;
  const maxTempo = Math.max(120, Math.round(piece.bpm * 1.4));

  const range = snapToWhiteRange(
    Math.min(...midis) - 2,
    Math.max(...midis) + 2,
  );

  const clearTimers = useCallback(() => {
    if (timer.current) clearTimeout(timer.current);
    if (tempoTimer.current) clearTimeout(tempoTimer.current);
    timer.current = null;
    tempoTimer.current = null;
    demoTimers.current.forEach(clearTimeout);
    demoTimers.current = [];
    getEngine().stopSequence();
    getEngine().stopMetronome();
  }, []);

  useEffect(
    () => () => {
      // A demo still unlocking when the page goes away must not start later.
      demoToken.current += 1;
      clearTimers();
      savePracticeBpm(piece.slug, practiceBpmRef.current);
    },
    [clearTimers, piece.slug],
  );

  useEffect(() => {
    // Deferred so the server render and the first client render agree.
    const id = setTimeout(() => {
      const saved = loadPracticeBpm(piece.slug);
      setPracticeBpm(saved ? Math.min(saved, maxTempo) : piece.bpm);
    }, 0);
    return () => clearTimeout(id);
  }, [piece.slug, piece.bpm, maxTempo]);

  useEffect(() => {
    const id = setTimeout(() => savePracticeBpm(piece.slug, practiceBpm), 400);
    return () => clearTimeout(id);
  }, [piece.slug, practiceBpm]);

  const cancelDemo = useCallback(() => {
    demoToken.current += 1;
    clearTimers();
    setDemoing(false);
  }, [clearTimers]);

  const reset = useCallback(() => {
    cancelDemo();
    const start = loop?.start ?? 0;
    indexRef.current = start;
    hitRef.current = false;
    tempoReady.current = true;
    setIndex(start);
    setHits(0);
    setErrors(0);
    setFeedback(null);
    setWrong(null);
    setCountIn(false);
    setTiming(EMPTY_TIMING);
    setPhase("playing");
  }, [cancelDemo, loop]);

  const advance = useCallback(() => {
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      timer.current = null;
      const next = indexRef.current + 1;
      const end = loop?.end ?? activeNotes.length;
      if (next >= end) {
        if (loop && loop.end > loop.start) {
          indexRef.current = loop.start;
          setIndex(loop.start);
          setFeedback(null);
          setWrong(null);
        } else {
          setPhase("done");
        }
      } else {
        indexRef.current = next;
        setIndex(next);
        setFeedback(null);
        setWrong(null);
      }
      hitRef.current = false;
    }, 380);
  }, [activeNotes.length, loop]);

  const startTempo = useCallback(() => {
    clearTimers();
    const beatMs = 60000 / practiceBpm;
    const notes = activeNotes;
    const start = loop?.start ?? 0;
    const end = loop?.end ?? notes.length;
    setCountIn(true);
    setTiming(EMPTY_TIMING);
    tempoReady.current = false;
    getEngine().startMetronome(practiceBpm, beatsPerBar, () => {});

    const step = (i: number) => {
      if (i >= end) {
        if (loop && loop.end > loop.start) {
          step(loop.start);
          return;
        }
        getEngine().stopMetronome();
        setCountIn(false);
        setPhase("done");
        return;
      }
      indexRef.current = i;
      setIndex(i);
      hitRef.current = false;
      noteStartedAt.current = performance.now();
      setFeedback(null);
      setWrong(null);
      const ms = Math.max(120, notes[i].beats * beatMs);
      tempoTimer.current = setTimeout(() => {
        const hit = hitRef.current;
        if (hit) {
          setHits((value) => value + 1);
        } else {
          setErrors((value) => value + 1);
          recordAnswer(notes[i].midi, false);
        }
        // step() clears the feedback for the next note, so set the "missed"
        // message after it — otherwise it is never visible.
        step(i + 1);
        if (!hit) {
          setFeedback(t("player.missed", { note: formatNote(notes[i].midi, format) }));
        }
      }, ms);
    };

    // One bar of count-in, then follow the written rhythm.
    tempoTimer.current = setTimeout(() => {
      setCountIn(false);
      tempoReady.current = true;
      step(start);
    }, beatsPerBar * beatMs);
  }, [activeNotes, beatsPerBar, clearTimers, format, loop, practiceBpm, t]);

  const playDemo = useCallback(async () => {
    const token = ++demoToken.current;
    clearTimers();
    setDemoing(true);
    const tracks = loop
      ? [activeNotes.slice(loop.start, loop.end)]
      : [rightNotes, ...(leftNotes.length > 0 ? [leftNotes] : [])];
    let seconds = 0;
    try {
      seconds = await getEngine().playSequence(
        tracks,
        practiceBpm,
        () => token !== demoToken.current,
      );
    } catch {
      // Audio can refuse to start (device gone, context closed): leave the
      // button usable instead of sticking on “stop”.
      if (token === demoToken.current) setDemoing(false);
      return;
    }
    if (token !== demoToken.current) return;
    if (seconds === 0) {
      setDemoing(false);
      return;
    }
    demoTimers.current.push(
      setTimeout(() => {
        setDemoing(false);
        getEngine().stopSequence();
      }, seconds * 1000 + 250),
    );
  }, [activeNotes, clearTimers, leftNotes, loop, practiceBpm, rightNotes]);

  const answer = useCallback(
    (midi: number, source?: "mic" | "midi") => {
      if (capturingRef.current) return;
      if (phase !== "playing" || !note) return;
      if (mode === "tempo" && !tempoReady.current) return;
      const target = activeNotes[indexRef.current];
      if (!target) return;

      // A chord target needs all tones; the MIDI chord listener below decides.
      // The mic and on-screen keys still grade the written top note.
      if (target.midis && target.midis.length > 1 && source === "midi") return;

      if (mode === "tempo") {
        if (midi === target.midi) {
          if (!hitRef.current) {
            hitRef.current = true;
            const offset = performance.now() - noteStartedAt.current;
            setTiming((prev) => ({
              count: prev.count + 1,
              sumAbs: prev.sumAbs + Math.abs(offset),
              onTime: prev.onTime + (Math.abs(offset) <= TIMING_WINDOW_MS ? 1 : 0),
              early: prev.early + (offset < -TIMING_WINDOW_MS ? 1 : 0),
              late: prev.late + (offset > TIMING_WINDOW_MS ? 1 : 0),
            }));
            recordAnswer(target.midi, true);
            setFeedback(t("player.correct"));
            setWrong(null);
          }
        } else {
          setWrong(midi);
        }
        return;
      }

      // A correct answer starts a short transition; ignore stray retriggers
      // until the next note is shown, so one note cannot be counted twice.
      if (timer.current) return;

      if (midi === target.midi) {
        recordAnswer(target.midi, true);
        setHits((value) => value + 1);
        setFeedback(t("player.correct"));
        setWrong(null);
        advance();
      } else {
        recordAnswer(target.midi, false);
        setErrors((value) => value + 1);
        setWrong(midi);
        setFeedback(
          t("drill.wrong", {
            played: formatNote(midi, format),
            target: formatNote(target.midi, format),
            distance: distanceText(midi, target.midi, t),
          }),
        );
      }
    },
    [phase, note, activeNotes, mode, advance, t, format],
  );

  useNoteListener((event) => answer(event.midi, event.source));
  useComputerKeyboard(mic !== "on", (midi) => answer(midi));

  const acceptChordTarget = useCallback(
    (target: Note) => {
      if (mode === "tempo" && !tempoReady.current) return;
      if (mode === "tempo") {
        if (hitRef.current) return;
        hitRef.current = true;
        const offset = performance.now() - noteStartedAt.current;
        setTiming((prev) => ({
          count: prev.count + 1,
          sumAbs: prev.sumAbs + Math.abs(offset),
          onTime: prev.onTime + (Math.abs(offset) <= TIMING_WINDOW_MS ? 1 : 0),
          early: prev.early + (offset < -TIMING_WINDOW_MS ? 1 : 0),
          late: prev.late + (offset > TIMING_WINDOW_MS ? 1 : 0),
        }));
        recordAnswer(target.midi, true);
        setFeedback(t("player.correct"));
        setWrong(null);
        return;
      }

      if (timer.current) return;
      recordAnswer(target.midi, true);
      setHits((value) => value + 1);
      setFeedback(t("player.correct"));
      setWrong(null);
      advance();
    },
    [advance, mode, t],
  );

  useMidiChord((held) => {
    if (capturingRef.current) return;
    if (phase !== "playing") return;
    const target = activeNotes[indexRef.current];
    if (!target?.midis || target.midis.length < 2) return;
    const targetClasses = pitchClassSet(target.midis);
    const heldClasses = pitchClassSet(held);
    if (
      heldClasses.length !== targetClasses.length ||
      heldClasses.some((pitchClass, index) => pitchClass !== targetClasses[index])
    ) {
      return;
    }
    acceptChordTarget(target);
  });

  const captureChord = useCallback(async () => {
    const at = indexRef.current;
    const target = activeNotes[at];
    if (!target?.midis || target.midis.length < 2 || capturingChord) return;
    capturingRef.current = true;
    setCapturingChord(true);
    try {
      const result = await transcribeMicrophone(1600);
      if (indexRef.current !== at || phaseRef.current !== "playing") return;
      const targetClasses = pitchClassSet(target.midis);
      const heard = result.pitchClasses;
      if (
        heard.length === targetClasses.length &&
        heard.every((pitchClass, index) => pitchClass === targetClasses[index])
      ) {
        acceptChordTarget(target);
      } else {
        setFeedback(t("player.chordNotHeard"));
      }
    } catch {
      setFeedback(t("player.chordCaptureError"));
    } finally {
      capturingRef.current = false;
      setCapturingChord(false);
    }
  }, [acceptChordTarget, activeNotes, capturingChord, t]);

  useEffect(() => {
    phaseRef.current = phase;
  }, [phase]);

  useEffect(() => {
    if (phase === "ready") reported.current = false;
  }, [phase]);

  useEffect(() => {
    if (phase !== "done" || reported.current) return;
    reported.current = true;
    const answered = hits + errors;
    const accuracy = practiceTotal > 0 ? hits / practiceTotal : 0;
    const timingAverage = timing.count > 0 ? timing.sumAbs / timing.count : undefined;
    if (!examMode) {
      recordSession(piece.slug, accuracy, {
        kind: "piece",
        notes: practiceTotal,
        label: title,
        timing: timingAverage,
        complete: loop === null && answered >= practiceTotal,
      });
    }
    onResult?.({
      hits,
      errors,
      answered,
      total: practiceTotal,
      accuracy:
        practiceTotal > 0 ? Math.min(1, hits / (practiceTotal + errors)) : 0,
      timing: timingAverage,
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase]);

  const changeHand = (next: Hand) => {
    cancelDemo();
    setHand(next);
    setLoop(null);
    setPhase("ready");
    setIndex(0);
    setHits(0);
    setErrors(0);
    setTiming(EMPTY_TIMING);
    setFeedback(null);
    setWrong(null);
    indexRef.current = 0;
  };

  const changeMode = (next: Mode) => {
    cancelDemo();
    setMode(next);
    setIndex(loop?.start ?? 0);
    setHits(0);
    setErrors(0);
    setTiming(EMPTY_TIMING);
    setFeedback(null);
    setWrong(null);
    indexRef.current = loop?.start ?? 0;
  };

  const renderGrandScore = (highlight?: number) => {
    const current = highlight !== undefined ? activeNotes[highlight] : undefined;
    const rightTarget = current?.rightIndex;
    const leftTarget = current?.leftIndex;

    const staff = (
      clef: Clef,
      systemsForHand: ReturnType<typeof buildSystems>,
      target?: number,
      key?: string,
    ) => (
      <div>
        {systemsForHand.map((system, systemIndex) => (
          <Staff
            key={systemIndex}
            notes={system.notes.map((entry) => entry.midi)}
            durations={system.notes.map((entry) => entry.beats)}
            chords={
              system.notes.some((entry) => entry.midis)
                ? system.notes.map((entry) => entry.midis ?? [entry.midi])
                : undefined
            }
            clef={clef}
            keySignature={key}
            timeSignature={`${meterNumerator}/${meterDenominator}`}
            beatsPerBar={beatsPerBar}
            height={110}
            maxNoteWidth={95}
            highlight={
              target !== undefined &&
              target >= system.start &&
              target < system.start + system.notes.length
                ? target - system.start
                : undefined
            }
            names={
              showNames
                ? system.notes.map((entry) =>
                    pitchClassLabel(entry.midi % 12, format, spellFlats),
                  )
                : undefined
            }
          />
        ))}
      </div>
    );

    return (
      <div className="space-y-2">
        <div>
          <p className="mb-1 text-[10px] uppercase tracking-[0.14em] text-muted">
            {t("player.handRight")}
          </p>
          {staff("treble", rightSystems, rightTarget, piece.keySignature)}
        </div>
        <div>
          <p className="mb-1 text-[10px] uppercase tracking-[0.14em] text-muted">
            {t("player.handLeft")}
          </p>
          {staff("bass", leftSystems, leftTarget, piece.keySignature)}
        </div>
      </div>
    );
  };

  const renderScore = (highlight?: number) => (
    <div>
      {systems.map((system, systemIndex) => {
        const selected =
          loop !== null &&
          loop.start === system.start &&
          loop.end === system.start + system.notes.length;
        return (
          <div
            key={systemIndex}
            className={
              selected
                ? "rounded-lg bg-brass/[0.03] ring-1 ring-brass/40"
                : undefined
            }
          >
            <Staff
              notes={system.notes.map((entry) => entry.midi)}
              durations={system.notes.map((entry) => entry.beats)}
              chords={
                system.notes.some((entry) => entry.midis)
                  ? system.notes.map((entry) => entry.midis ?? [entry.midi])
                  : undefined
              }
              clef={activeClef}
              keySignature={piece.keySignature}
              timeSignature={`${meterNumerator}/${meterDenominator}`}
              beatsPerBar={beatsPerBar}
              height={125}
              maxNoteWidth={95}
              highlight={
                highlight !== undefined &&
                highlight >= system.start &&
                highlight < system.start + system.notes.length
                  ? highlight - system.start
                  : undefined
              }
              names={
                showNames
                  ? system.notes.map((entry) =>
                      pitchClassLabel(entry.midi % 12, format, spellFlats),
                    )
                  : undefined
              }
            />
          </div>
        );
      })}
    </div>
  );

  // ------------------------------------------------------------- ready
  if (phase === "ready") {
    return (
      <div className="card p-7 sm:p-8">
        {showHeading ? (
          <>
            <p className="text-[11px] uppercase tracking-[0.18em] text-brass">
              {renderNoteText(pick(piece.composer, locale), format)}
            </p>
            <h2 className="display mt-2 text-3xl text-ivory">{title}</h2>
            <p className="mt-3 max-w-lg text-sm leading-relaxed text-muted">
              {hint}
            </p>
          </>
        ) : null}

        {!examMode && piece.practice && piece.practice.length > 0 ? (
          <div className="mt-4 rounded-xl border border-brass/20 bg-brass/[0.03] p-4">
            <p className="text-[10px] uppercase tracking-[0.14em] text-brass">
              {t("player.practicePlan")}
            </p>
            <ol className="mt-2 space-y-1 text-xs leading-relaxed text-muted">
              {piece.practice.map((step) => (
                <li key={pick(step, locale)}>· {renderNoteText(pick(step, locale), format)}</li>
              ))}
            </ol>
          </div>
        ) : null}

        <div className="mt-6 flex flex-wrap items-center gap-2">
          {hasLeft ? (
            <div className="flex rounded-full border border-line p-0.5">
              {(["right", "left", "both"] as const).map((option) => (
                <button
                  key={option}
                  type="button"
                  onClick={() => changeHand(option)}
                  aria-pressed={hand === option}
                  className={`rounded-full px-3 py-1.5 text-xs transition-colors ${
                    hand === option ? "bg-white/10 text-ivory" : "text-muted hover:text-ivory"
                  }`}
                >
                  {option === "right"
                    ? t("player.handRight")
                    : option === "left"
                      ? t("player.handLeft")
                      : t("player.handBoth")}
                </button>
              ))}
            </div>
          ) : null}

          {!examMode ? (
            <div className="flex rounded-full border border-line p-0.5">
              {(["wait", "tempo"] as const).map((option) => (
                <button
                  key={option}
                  type="button"
                  onClick={() => changeMode(option)}
                  aria-pressed={mode === option}
                  className={`rounded-full px-3 py-1.5 text-xs transition-colors ${
                    mode === option ? "bg-white/10 text-ivory" : "text-muted hover:text-ivory"
                  }`}
                >
                  {option === "wait" ? t("player.modeWait") : t("player.modeTempo")}
                </button>
              ))}
            </div>
          ) : null}
        </div>

        {!examMode ? (
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <div className="rounded-xl border border-line bg-ink-2/40 p-3">
              <div className="flex items-center justify-between gap-3">
                <span className="text-xs text-muted">{t("player.practiceTempo")}</span>
                <span className="font-mono text-xs text-ivory">{practiceBpm} bpm</span>
              </div>
              <input
                type="range"
                min={40}
                max={maxTempo}
                step={2}
                value={practiceBpm}
                onChange={(event) => setPracticeBpm(Number(event.target.value))}
                aria-label={t("player.practiceTempo")}
                className="mt-2 w-full accent-[#e6b566]"
              />
              <p className="mt-1 text-[10px] leading-relaxed text-muted">
                {t("player.practiceTempoHint")}
              </p>
            </div>

            <div className="rounded-xl border border-line bg-ink-2/40 p-3">
              <div className="flex items-center justify-between gap-3">
                <span className="text-xs text-muted">{t("player.practiceSection")}</span>
                {loop ? (
                  <button
                    type="button"
                    onClick={() => setLoop(null)}
                    className="text-[11px] text-brass hover:underline"
                  >
                    {t("player.wholePiece")}
                  </button>
                ) : null}
              </div>
              <div className="mt-2 flex flex-wrap gap-1.5">
                <button
                  type="button"
                  onClick={() => setLoop(null)}
                  aria-pressed={!loop}
                  className={`rounded-full border px-2.5 py-1 text-[11px] transition-colors ${
                    !loop
                      ? "border-brass/60 bg-brass/10 text-ivory"
                      : "border-line text-muted hover:border-line-strong hover:text-ivory"
                  }`}
                >
                  {t("player.wholePiece")}
                </button>
                {systems.map((system, systemIndex) => {
                  const value = {
                    start: system.start,
                    end: system.start + system.notes.length,
                  };
                  const active = loop?.start === value.start && loop?.end === value.end;
                  return (
                    <button
                      key={systemIndex}
                      type="button"
                      onClick={() => setLoop(active ? null : value)}
                      aria-pressed={active}
                      className={`rounded-full border px-2.5 py-1 text-[11px] transition-colors ${
                        active
                          ? "border-brass/60 bg-brass/10 text-ivory"
                          : "border-line text-muted hover:border-line-strong hover:text-ivory"
                      }`}
                    >
                      {t("player.notesRange", { range: sectionLabel(system) })}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        ) : null}

        <div className={showHeading ? "mt-6" : "mt-4"}>
          {hand === "both" && hasLeft ? renderGrandScore() : renderScore()}
        </div>

        <div className="mt-5 flex flex-wrap items-center gap-3">
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => {
              reset();
              if (mode === "tempo") startTempo();
            }}
          >
            {examMode
              ? t("exam.startStation")
              : mode === "tempo"
                ? t("player.startTempo")
                : t("player.start")}
          </button>
          {!examMode ? (
            <button
              type="button"
              className="btn btn-ghost"
              onClick={() => (demoing ? cancelDemo() : void playDemo())}
            >
              {demoing
                ? t("player.stopDemo")
                : loop
                  ? t("player.listenSection")
                  : hasLeft
                    ? t("player.listenBoth")
                    : t("player.listenFirst")}
            </button>
          ) : null}
          {mic !== "on" ? <EnableMic compact /> : null}
        </div>
        <p className="mt-4 text-xs text-muted">
          {t("player.noteCountBpm", { count: practiceTotal, bpm: practiceBpm })}
          {mode === "tempo" ? ` · ${t("player.tempoHint")}` : ""}
          {loop && loopLabel ? ` · ${t("player.loopOn", { range: loopLabel })}` : ""}
          {hasLeft && hand === "left" ? ` · ${t("player.leftSimplified")}` : ""}
        </p>
        {!examMode ? <Recorder className="mt-4" /> : null}
      </div>
    );
  }

  // ------------------------------------------------------------- done
  if (phase === "done") {
    if (examMode) {
      return (
        <div className="card p-8 text-center text-sm text-muted">{t("exam.analysing")}</div>
      );
    }
    const answered = hits + errors;
    const accuracy = answered > 0 ? hits / answered : 0;
    return (
      <div className="card rise p-8 text-center">
        <p className="text-[11px] uppercase tracking-[0.18em] text-brass">
          {t("player.doneEyebrow")}
        </p>
        <h2 className="display mt-3 text-4xl text-ivory">{title}</h2>
        {loop && loopLabel ? (
          <p className="mt-1 text-xs text-muted">
            {t("player.loopOn", { range: loopLabel })}
          </p>
        ) : null}
        <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-muted">
          {errors === 0
            ? t("player.doneClean")
            : t("player.doneErrors", { count: errors })}
        </p>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-6 text-sm">
          <span className="text-sage">
            {t("player.hits", { count: hits })}
          </span>
          <span className="text-muted">{Math.round(accuracy * 100)} %</span>
          {timing.count > 0 ? (
            <span className="text-muted">
              {t("player.timingScore", {
                ms: Math.round(timing.sumAbs / timing.count),
                onTime: timing.onTime,
                count: timing.count,
              })}
            </span>
          ) : null}
        </div>
        {timing.count > 0 ? (
          <p className="mt-2 text-xs text-muted">
            {t("player.timingDetail", {
              early: timing.early,
              late: timing.late,
            })}
          </p>
        ) : null}
        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => {
              reset();
              if (mode === "tempo") startTempo();
            }}
          >
            {t("player.playAgain")}
          </button>
          <button
            type="button"
            className="btn btn-ghost"
            onClick={() => {
              cancelDemo();
              setPhase("ready");
            }}
          >
            {t("player.changeSettings")}
          </button>
          <button
            type="button"
            className="btn btn-ghost"
            onClick={() => (demoing ? cancelDemo() : void playDemo())}
          >
            {demoing
              ? t("player.stopDemo")
              : loop
                ? t("player.listenSection")
                : t("player.hearWhole")}
          </button>
        </div>
        <Recorder className="mt-6 text-left" />
      </div>
    );
  }

  // ------------------------------------------------------------- playing
  return (
    <div className="space-y-4">
      <div className="card p-6 sm:p-7">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-[11px] uppercase tracking-[0.18em] text-brass">
              {title} ·{" "}
              {hand === "left"
                ? t("player.handLeft")
                : hand === "both"
                  ? t("player.handBoth")
                  : t("player.handRight")}
              {loop && loopLabel ? ` · ${t("player.loopOn", { range: loopLabel })}` : ""}
            </p>
            <p className="display mt-1 text-2xl text-ivory">
              {countIn
                ? t("player.countIn")
                : t("player.noteOf", { current: practiceIndex, total: practiceTotal })}
            </p>
          </div>
          <div className="flex items-center gap-2">
            {!examMode ? (
              <button
                type="button"
                className="btn btn-ghost px-3 py-1.5 text-xs"
                onClick={() => setShowNames((value) => !value)}
              >
                {showNames ? t("player.hideNames") : t("player.showNames")}
              </button>
            ) : null}
            <button
              type="button"
              className="btn btn-quiet px-3 py-1.5 text-xs"
              onClick={() => {
                clearTimers();
                setPhase("done");
              }}
            >
              {t("common.finish")}
            </button>
          </div>
        </div>

        <div className="mt-4">
          {hand === "both" && hasLeft ? renderGrandScore(index) : renderScore(index)}
        </div>

        <div className="mt-2 min-h-[46px] text-center" aria-live="polite">
          {feedback ? (
            <p className={`rise text-sm ${wrong === null ? "text-sage" : "text-rose"}`}>
              {feedback}
            </p>
          ) : countIn ? (
            <p className="text-sm text-brass">{t("player.countInHint")}</p>
          ) : (
            <p className="text-sm text-muted">
              {t("player.playNote", { note: formatNote(note.midi, format) })}
            </p>
          )}
        </div>

        <div className="mt-2 flex flex-wrap justify-center gap-2">
          {!examMode ? (
            <>
              <button
                type="button"
                className="btn btn-ghost px-3 py-1.5 text-xs"
                onClick={() =>
                  note.midis && note.midis.length > 1
                    ? getEngine().chordOn(note.midis, 1.6)
                    : getEngine().noteOn(note.midi, 1.4)
                }
              >
                {t("player.hearThisNote")}
              </button>
              {note.midis && note.midis.length > 1 && mic === "on" ? (
                <button
                  type="button"
                  className="btn btn-ghost px-3 py-1.5 text-xs"
                  onClick={() => void captureChord()}
                  disabled={capturingChord}
                >
                  {capturingChord ? t("player.listeningChord") : t("player.captureChord")}
                </button>
              ) : null}
              <button
                type="button"
                className="btn btn-ghost px-3 py-1.5 text-xs"
                onClick={() => setShowKey((value) => !value)}
              >
                {showKey ? t("common.hideKey") : t("common.showKey")}
              </button>
            </>
          ) : null}
        </div>
      </div>

      <div className="card mx-auto w-full max-w-3xl p-4 sm:p-5">
        <Keyboard
          low={range.low}
          high={range.high}
          active={wrong !== null ? [wrong] : []}
          target={showKey ? note.midi : null}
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
  );
}
