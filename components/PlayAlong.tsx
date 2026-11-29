"use client";

import { useCallback, useEffect, useRef, useState } from "react";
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
import { recordAnswer, recordSession } from "@/lib/progress";
import type { Piece } from "@/lib/curriculum";

type Note = { midi: number; beats: number };
type Hand = "right" | "left";
type Mode = "wait" | "tempo";
type Phase = "ready" | "playing" | "done";

function buildSystems(notes: Note[]) {
  const systems: { start: number; notes: Note[] }[] = [];
  let current: { start: number; notes: Note[] } = { start: 0, notes: [] };
  let beats = 0;
  notes.forEach((entry, noteIndex) => {
    current.notes.push(entry);
    beats += entry.beats;
    if (beats >= 8 && noteIndex < notes.length - 1) {
      systems.push(current);
      current = { start: noteIndex + 1, notes: [] };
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

  const indexRef = useRef(0);
  const hitRef = useRef(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const tempoTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const demoTimers = useRef<ReturnType<typeof setTimeout>[]>([]);

  const hasLeft = Boolean(piece.left && piece.left.length > 0);
  const activeNotes: Note[] = hand === "left" && piece.left ? piece.left : piece.notes;
  const activeClef: Clef = hand === "left" ? "bass" : "treble";
  const total = activeNotes.length;
  const note = activeNotes[index] ?? activeNotes[0];
  const title = pick(piece.title, locale);
  const hint = piece.slug.startsWith("local-")
    ? t("importPiece.hint")
    : pick(piece.hint, locale);
  const midis = activeNotes.map((entry) => entry.midi);
  const systems = buildSystems(activeNotes);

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
    getEngine().stopMetronome();
  }, []);

  useEffect(() => clearTimers, [clearTimers]);

  const reset = useCallback(() => {
    clearTimers();
    indexRef.current = 0;
    hitRef.current = false;
    setIndex(0);
    setHits(0);
    setErrors(0);
    setFeedback(null);
    setWrong(null);
    setCountIn(false);
    setPhase("playing");
  }, [clearTimers]);

  const advance = useCallback(() => {
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      timer.current = null;
      const next = indexRef.current + 1;
      if (next >= activeNotes.length) {
        setPhase("done");
      } else {
        indexRef.current = next;
        setIndex(next);
        setFeedback(null);
        setWrong(null);
      }
    }, 380);
  }, [activeNotes.length]);

  const startTempo = useCallback(() => {
    clearTimers();
    const beatMs = 60000 / piece.bpm;
    const notes = activeNotes;
    setCountIn(true);
    getEngine().startMetronome(piece.bpm, 4, () => {});

    const step = (i: number) => {
      if (i >= notes.length) {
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
      step(0);
    }, 4 * beatMs);
  }, [activeNotes, clearTimers, format, piece.bpm, t]);

  const playDemo = useCallback(() => {
    clearTimers();
    const beat = 60 / piece.bpm;
    const tracks = [piece.notes, ...(piece.left ? [piece.left] : [])];
    for (const track of tracks) {
      let offset = 0;
      for (const entry of track) {
        demoTimers.current.push(
          setTimeout(
            () => getEngine().noteOn(entry.midi, Math.max(0.5, entry.beats * beat * 0.95)),
            offset * 1000,
          ),
        );
        offset += entry.beats * beat;
      }
    }
  }, [clearTimers, piece]);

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
    const accuracy = mode === "tempo" ? (total > 0 ? hits / total : 0) : answered > 0 ? hits / answered : 0;
    recordSession(piece.slug, accuracy, {
      kind: "piece",
      notes: total,
      label: title,
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase]);

  const changeHand = (next: Hand) => {
    clearTimers();
    setHand(next);
    setPhase("ready");
    setIndex(0);
    setHits(0);
    setErrors(0);
    setFeedback(null);
    setWrong(null);
    indexRef.current = 0;
  };

  const changeMode = (next: Mode) => {
    clearTimers();
    setMode(next);
    setIndex(0);
    setHits(0);
    setErrors(0);
    setFeedback(null);
    setWrong(null);
    indexRef.current = 0;
  };

  const renderScore = (highlight?: number) => (
    <div>
      {systems.map((system, systemIndex) => (
        <Staff
          key={systemIndex}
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
      ))}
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
          <button type="button" className="btn btn-ghost" onClick={playDemo}>
            {hasLeft ? t("player.listenBoth") : t("player.listenFirst")}
          </button>
          {mic !== "on" ? <EnableMic compact /> : null}
        </div>
        <p className="mt-4 text-xs text-muted">
          {t("player.noteCountBpm", { count: total, bpm: piece.bpm })}
          {mode === "tempo" ? ` · ${t("player.tempoHint")}` : ""}
          {hasLeft && hand === "left" ? ` · ${t("player.leftSimplified")}` : ""}
        </p>
      </div>
    );
  }

  // ------------------------------------------------------------- done
  if (phase === "done") {
    const answered = hits + errors;
    const accuracy =
      mode === "tempo"
        ? total > 0
          ? hits / total
          : 0
        : answered > 0
          ? hits / answered
          : 0;
    return (
      <div className="card rise p-8 text-center">
        <p className="text-[11px] uppercase tracking-[0.18em] text-brass">
          {t("player.doneEyebrow")}
        </p>
        <h2 className="display mt-3 text-4xl text-ivory">{title}</h2>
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
          <button type="button" className="btn btn-ghost" onClick={playDemo}>
            {t("player.hearWhole")}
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
            </p>
            <p className="display mt-1 text-2xl text-ivory">
              {countIn ? t("player.countIn") : t("player.noteOf", { current: index + 1, total })}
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
