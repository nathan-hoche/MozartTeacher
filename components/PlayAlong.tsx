"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { Keyboard } from "@/components/Keyboard";
import { Staff } from "@/components/Staff";
import { MicMeter, EnableMic } from "@/components/Mic";
import { useNoteFormat } from "@/components/NoteFormatProvider";
import { getEngine } from "@/lib/engine";
import { useComputerKeyboard, useEngineState, useNoteListener } from "@/lib/hooks";
import { snapToWhiteRange } from "@/lib/music";
import type { Clef } from "@/lib/music";
import { formatNote, pitchClassLabel } from "@/lib/notes";
import { distanceText } from "@/lib/i18n/format";
import { useLocale } from "@/lib/i18n/client";
import { pick } from "@/lib/i18n/config";
import { loadPracticeBpm, savePracticeBpm } from "@/lib/practice-prefs";
import { recordAnswer, recordSession } from "@/lib/progress";
import type { Piece } from "@/lib/curriculum";

type Note = { midi: number; beats: number };
type Hand = "right" | "left";
type Mode = "wait" | "tempo";
type Phase = "ready" | "playing" | "done";
type Loop = { start: number; end: number };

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
}: {
  piece: Piece;
  showHeading?: boolean;
}) {
  const { mic } = useEngineState();
  const { t } = useTranslation();
  const locale = useLocale();
  const format = useNoteFormat();

  const [hand, setHand] = useState<Hand>("right");
  const [mode, setMode] = useState<Mode>("wait");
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
  const [loop, setLoop] = useState<Loop | null>(null);
  const [demoing, setDemoing] = useState(false);

  const indexRef = useRef(0);
  const hitRef = useRef(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const tempoTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const demoTimers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const demoToken = useRef(0);

  const hasLeft = Boolean(piece.left && piece.left.length > 0);
  const activeNotes = useMemo<Note[]>(
    () => (hand === "left" && piece.left ? piece.left : piece.notes),
    [hand, piece],
  );
  const activeClef: Clef = hand === "left" ? "bass" : "treble";
  const total = activeNotes.length;
  const note = activeNotes[index] ?? activeNotes[0];
  const title = pick(piece.title, locale);
  const hint = piece.slug.startsWith("local-")
    ? t("importPiece.hint")
    : pick(piece.hint, locale);
  const midis = activeNotes.map((entry) => entry.midi);

  const [meterNumerator, meterDenominator] = piece.meter ?? [4, 4];
  const beatsPerBar = Math.max(1, (meterNumerator * 4) / meterDenominator);
  const systems = useMemo(
    () => buildSystems(activeNotes, beatsPerBar),
    [activeNotes, beatsPerBar],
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
    },
    [clearTimers],
  );

  useEffect(() => {
    // Deferred so the server render and the first client render agree.
    const id = setTimeout(() => {
      const saved = loadPracticeBpm(piece.slug);
      if (saved) setPracticeBpm(saved);
    }, 0);
    return () => clearTimeout(id);
  }, [piece.slug]);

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
    setIndex(start);
    setHits(0);
    setErrors(0);
    setFeedback(null);
    setWrong(null);
    setCountIn(false);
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
    }, 380);
  }, [activeNotes.length, loop]);

  const startTempo = useCallback(() => {
    clearTimers();
    const beatMs = 60000 / practiceBpm;
    const notes = activeNotes;
    const start = loop?.start ?? 0;
    const end = loop?.end ?? notes.length;
    setCountIn(true);
    getEngine().startMetronome(practiceBpm, 4, () => {});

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
      setFeedback(null);
      const ms = Math.max(220, notes[i].beats * beatMs);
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
      step(start);
    }, 4 * beatMs);
  }, [activeNotes, clearTimers, format, loop, practiceBpm, t]);

  const playDemo = useCallback(async () => {
    const token = ++demoToken.current;
    clearTimers();
    setDemoing(true);
    const tracks = loop
      ? [activeNotes.slice(loop.start, loop.end)]
      : [piece.notes, ...(piece.left ? [piece.left] : [])];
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
  }, [activeNotes, clearTimers, loop, piece, practiceBpm]);

  const answer = useCallback(
    (midi: number) => {
      if (phase !== "playing" || !note) return;
      const target = activeNotes[indexRef.current];
      if (!target) return;

      if (mode === "tempo") {
        if (midi === target.midi) {
          if (!hitRef.current) {
            hitRef.current = true;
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

  useNoteListener((event) => answer(event.midi));
  useComputerKeyboard(mic !== "on", answer);

  useEffect(() => {
    if (phase !== "done") return;
    const answered = hits + errors;
    const accuracy = answered > 0 ? hits / answered : 0;
    recordSession(piece.slug, accuracy, {
      kind: "piece",
      notes: practiceTotal,
      label: title,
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
    setFeedback(null);
    setWrong(null);
    indexRef.current = loop?.start ?? 0;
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
              clef={activeClef}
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
                  ? system.notes.map((entry) => pitchClassLabel(entry.midi % 12, format))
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
              {pick(piece.composer, locale)}
            </p>
            <h2 className="display mt-2 text-3xl text-ivory">{title}</h2>
            <p className="mt-3 max-w-lg text-sm leading-relaxed text-muted">
              {hint}
            </p>
          </>
        ) : null}

        <div className="mt-6 flex flex-wrap items-center gap-2">
          {hasLeft ? (
            <div className="flex rounded-full border border-line p-0.5">
              {(["right", "left"] as const).map((option) => (
                <button
                  key={option}
                  type="button"
                  onClick={() => changeHand(option)}
                  aria-pressed={hand === option}
                  className={`rounded-full px-3 py-1.5 text-xs transition-colors ${
                    hand === option ? "bg-white/10 text-ivory" : "text-muted hover:text-ivory"
                  }`}
                >
                  {option === "right" ? t("player.handRight") : t("player.handLeft")}
                </button>
              ))}
            </div>
          ) : null}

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
        </div>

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

        <div className={showHeading ? "mt-6" : "mt-4"}>{renderScore()}</div>

        <div className="mt-5 flex flex-wrap items-center gap-3">
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => {
              reset();
              if (mode === "tempo") startTempo();
            }}
          >
            {mode === "tempo" ? t("player.startTempo") : t("player.start")}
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
                : hasLeft
                  ? t("player.listenBoth")
                  : t("player.listenFirst")}
          </button>
          {mic !== "on" ? <EnableMic compact /> : null}
        </div>
        <p className="mt-4 text-xs text-muted">
          {t("player.noteCountBpm", { count: practiceTotal, bpm: practiceBpm })}
          {mode === "tempo" ? ` · ${t("player.tempoHint")}` : ""}
          {loop && loopLabel ? ` · ${t("player.loopOn", { range: loopLabel })}` : ""}
          {hasLeft && hand === "left" ? ` · ${t("player.leftSimplified")}` : ""}
        </p>
      </div>
    );
  }

  // ------------------------------------------------------------- done
  if (phase === "done") {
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
        <div className="mt-6 flex items-center justify-center gap-6 text-sm">
          <span className="text-sage">
            {t("player.hits", { count: hits })}
          </span>
          <span className="text-muted">{Math.round(accuracy * 100)} %</span>
        </div>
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
              clearTimers();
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
              {title} · {hand === "left" ? t("player.handLeft") : t("player.handRight")}
              {loop && loopLabel ? ` · ${t("player.loopOn", { range: loopLabel })}` : ""}
            </p>
            <p className="display mt-1 text-2xl text-ivory">
              {countIn
                ? t("player.countIn")
                : t("player.noteOf", { current: practiceIndex, total: practiceTotal })}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              className="btn btn-ghost px-3 py-1.5 text-xs"
              onClick={() => setShowNames((value) => !value)}
            >
              {showNames ? t("player.hideNames") : t("player.showNames")}
            </button>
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

        <div className="mt-4">{renderScore(index)}</div>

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
          <button
            type="button"
            className="btn btn-ghost px-3 py-1.5 text-xs"
            onClick={() => getEngine().noteOn(note.midi, 1.4)}
          >
            {t("player.hearThisNote")}
          </button>
          <button
            type="button"
            className="btn btn-ghost px-3 py-1.5 text-xs"
            onClick={() => setShowKey((value) => !value)}
          >
            {showKey ? t("common.hideKey") : t("common.showKey")}
          </button>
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
