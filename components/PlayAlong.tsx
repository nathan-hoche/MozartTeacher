"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Keyboard } from "@/components/Keyboard";
import { Staff } from "@/components/Staff";
import { MicMeter, EnableMic } from "@/components/Mic";
import { getEngine } from "@/lib/engine";
import { useComputerKeyboard, useEngineState, useNoteListener } from "@/lib/hooks";
import { describeDistance, midiToName, prettyNote, snapToWhiteRange } from "@/lib/music";
import { recordAnswer, recordSession } from "@/lib/progress";
import type { Piece } from "@/lib/curriculum";

export function PlayAlong({ piece }: { piece: Piece }) {
  const { mic } = useEngineState();
  const [phase, setPhase] = useState<"ready" | "playing" | "done">("ready");
  const [index, setIndex] = useState(0);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [wrong, setWrong] = useState<number | null>(null);
  const [showNames, setShowNames] = useState(false);
  const [showKey, setShowKey] = useState(false);
  const [errors, setErrors] = useState(0);

  const indexRef = useRef(0);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const demoTimers = useRef<ReturnType<typeof setTimeout>[]>([]);

  const note = piece.notes[index];
  const total = piece.notes.length;

  const midis = piece.notes.map((entry) => entry.midi);

  // Long melodies get split into systems, like real sheet music — otherwise
  // 18 notes are squeezed into a single unreadable row on a phone.
  const SYSTEMS = 8;
  const systems: { start: number; midis: number[] }[] = [];
  for (let start = 0; start < midis.length; start += SYSTEMS) {
    systems.push({ start, midis: midis.slice(start, start + SYSTEMS) });
  }
  const renderScore = (highlight?: number) => (
    <div>
      {systems.map((system, systemIndex) => (
        <Staff
          key={systemIndex}
          notes={system.midis}
          clef="treble"
          height={125}
          maxNoteWidth={95}
          highlight={
            highlight !== undefined &&
            highlight >= system.start &&
            highlight < system.start + system.midis.length
              ? highlight - system.start
              : undefined
          }
          names={
            showNames
              ? system.midis.map((midi) => midiToName(midi).replace(/\d/, ""))
              : undefined
          }
        />
      ))}
    </div>
  );

  const range = snapToWhiteRange(Math.min(...midis) - 2, Math.max(...midis) + 2);

  const clearTimers = useCallback(() => {
    if (timer.current) clearTimeout(timer.current);
    timer.current = null;
    demoTimers.current.forEach(clearTimeout);
    demoTimers.current = [];
  }, []);

  useEffect(() => clearTimers, [clearTimers]);

  const reset = useCallback(() => {
    clearTimers();
    indexRef.current = 0;
    setIndex(0);
    setFeedback(null);
    setWrong(null);
    setErrors(0);
    setPhase("playing");
  }, [clearTimers]);

  const advance = useCallback(() => {
    timer.current = setTimeout(() => {
      const next = indexRef.current + 1;
      if (next >= total) {
        setPhase("done");
      } else {
        indexRef.current = next;
        setIndex(next);
        setFeedback(null);
        setWrong(null);
      }
    }, 380);
  }, [total]);

  const answer = useCallback(
    (midi: number) => {
      if (phase !== "playing") return;
      const target = piece.notes[indexRef.current];
      if (!target) return;

      if (midi === target.midi) {
        recordAnswer(target.midi, true);
        setFeedback("Yes");
        setWrong(null);
        advance();
      } else {
        recordAnswer(target.midi, false);
        setErrors((value) => value + 1);
        setWrong(midi);
        setFeedback(
          `Heard ${prettyNote(midi)} — the next note is ${prettyNote(target.midi)} (${describeDistance(midi, target.midi)}).`,
        );
      }
    },
    [phase, piece.notes, advance],
  );

  useNoteListener((event) => answer(event.midi));
  useComputerKeyboard(mic !== "on", answer);

  const playDemo = () => {
    demoTimers.current.forEach(clearTimeout);
    demoTimers.current = [];
    const beat = 60 / piece.bpm;
    let offset = 0;
    for (const entry of piece.notes) {
      const at = offset;
      demoTimers.current.push(
        setTimeout(
          () => getEngine().noteOn(entry.midi, Math.max(0.6, entry.beats * beat * 0.95)),
          at * 1000,
        ),
      );
      offset += entry.beats * beat;
    }
  };

  useEffect(() => {
    if (phase === "done") recordSession(piece.slug, Math.max(0, 1 - errors / Math.max(total, 1)));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase]);

  if (phase === "ready") {
    return (
      <div className="card p-7 sm:p-8">
        <p className="text-[11px] uppercase tracking-[0.18em] text-brass">{piece.composer}</p>
        <h2 className="display mt-2 text-3xl text-ivory">{piece.title}</h2>
        <p className="mt-3 max-w-lg text-sm leading-relaxed text-muted">{piece.hint}</p>
        <div className="mt-6">{renderScore()}</div>
        <div className="mt-5 flex flex-wrap items-center gap-3">
          <button type="button" className="btn btn-primary" onClick={reset}>
            Start — the music waits for you
          </button>
          <button type="button" className="btn btn-ghost" onClick={playDemo}>
            ♪ Listen first
          </button>
          {mic !== "on" ? <EnableMic compact /> : null}
        </div>
        <p className="mt-4 text-xs text-muted">
          {total} notes · {piece.bpm} bpm when you&apos;re ready for the pulse
        </p>
      </div>
    );
  }

  if (phase === "done") {
    return (
      <div className="card rise p-8 text-center">
        <p className="text-[11px] uppercase tracking-[0.18em] text-brass">You played it</p>
        <h2 className="display mt-3 text-4xl text-ivory">{piece.title}</h2>
        <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-muted">
          {errors === 0
            ? "Every note, first time. Now try it with the metronome at a slow tempo — even playing is the next skill."
            : `${errors} wrong ${errors === 1 ? "note" : "notes"} on the way. That's normal; play it twice more and they'll disappear.`}
        </p>
        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <button type="button" className="btn btn-primary" onClick={reset}>
            Play again
          </button>
          <button type="button" className="btn btn-ghost" onClick={playDemo}>
            ♪ Hear the whole piece
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="card p-6 sm:p-7">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-[11px] uppercase tracking-[0.18em] text-brass">{piece.title}</p>
            <p className="display mt-1 text-2xl text-ivory">
              Note {index + 1} of {total}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              className="btn btn-ghost px-3 py-1.5 text-xs"
              onClick={() => setShowNames((value) => !value)}
            >
              {showNames ? "Hide names" : "Show names"}
            </button>
            <button
              type="button"
              className="btn btn-quiet px-3 py-1.5 text-xs"
              onClick={() => {
                clearTimers();
                setPhase("done");
              }}
            >
              Finish
            </button>
          </div>
        </div>

        <div className="mt-4">{renderScore(index)}</div>

        <div className="mt-2 min-h-[46px] text-center" aria-live="polite">
          {feedback === "Yes" ? (
            <p className="rise text-sm text-sage">Yes — keep going</p>
          ) : feedback ? (
            <p className="rise text-sm text-rose">{feedback}</p>
          ) : (
            <p className="text-sm text-muted">
              Play <span className="text-ivory">{prettyNote(note.midi)}</span> — the highlighted note.
            </p>
          )}
        </div>

        <div className="mt-2 flex flex-wrap justify-center gap-2">
          <button
            type="button"
            className="btn btn-ghost px-3 py-1.5 text-xs"
            onClick={() => getEngine().noteOn(note.midi, 1.4)}
          >
            ♪ Hear this note
          </button>
          <button
            type="button"
            className="btn btn-ghost px-3 py-1.5 text-xs"
            onClick={() => setShowKey((value) => !value)}
          >
            {showKey ? "Hide key" : "Show me the key"}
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
