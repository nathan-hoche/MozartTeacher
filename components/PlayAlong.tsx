"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { Keyboard } from "@/components/Keyboard";
import { Staff } from "@/components/Staff";
import { MicMeter, EnableMic } from "@/components/Mic";
import { getEngine } from "@/lib/engine";
import { useComputerKeyboard, useEngineState, useNoteListener } from "@/lib/hooks";
import { snapToWhiteRange } from "@/lib/music";
import { formatNote, pitchClassLabel } from "@/lib/notes";
import { useNoteFormat } from "@/components/NoteFormatProvider";
import { distanceText } from "@/lib/i18n/format";
import { useLocale } from "@/lib/i18n/client";
import { pick } from "@/lib/i18n/config";
import { recordAnswer, recordSession } from "@/lib/progress";
import type { Piece } from "@/lib/curriculum";

const SYSTEMS = 8;

export function PlayAlong({ piece }: { piece: Piece }) {
  const { mic } = useEngineState();
  const { t } = useTranslation();
  const locale = useLocale();
  const format = useNoteFormat();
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

  const systems: { start: number; midis: number[] }[] = [];
  for (let start = 0; start < midis.length; start += SYSTEMS) {
    systems.push({ start, midis: midis.slice(start, start + SYSTEMS) });
  }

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
    [phase, piece.notes, advance, t, format],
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

  const title = pick(piece.title, locale);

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
              ? system.midis.map((midi) => pitchClassLabel(midi % 12, format))
              : undefined
          }
        />
      ))}
    </div>
  );

  if (phase === "ready") {
    return (
      <div className="card p-7 sm:p-8">
        <p className="text-[11px] uppercase tracking-[0.18em] text-brass">
          {pick(piece.composer, locale)}
        </p>
        <h2 className="display mt-2 text-3xl text-ivory">{title}</h2>
        <p className="mt-3 max-w-lg text-sm leading-relaxed text-muted">
          {pick(piece.hint, locale)}
        </p>
        <div className="mt-6">{renderScore()}</div>
        <div className="mt-5 flex flex-wrap items-center gap-3">
          <button type="button" className="btn btn-primary" onClick={reset}>
            {t("player.start")}
          </button>
          <button type="button" className="btn btn-ghost" onClick={playDemo}>
            {t("player.listenFirst")}
          </button>
          {mic !== "on" ? <EnableMic compact /> : null}
        </div>
        <p className="mt-4 text-xs text-muted">
          {t("player.noteCountBpm", { count: total, bpm: piece.bpm })}
        </p>
      </div>
    );
  }

  if (phase === "done") {
    return (
      <div className="card rise p-8 text-center">
        <p className="text-[11px] uppercase tracking-[0.18em] text-brass">
          {t("player.doneEyebrow")}
        </p>
        <h2 className="display mt-3 text-4xl text-ivory">{title}</h2>
        <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-muted">
          {errors === 0 ? t("player.doneClean") : t("player.doneErrors", { count: errors })}
        </p>
        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <button type="button" className="btn btn-primary" onClick={reset}>
            {t("player.playAgain")}
          </button>
          <button type="button" className="btn btn-ghost" onClick={playDemo}>
            {t("player.hearWhole")}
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
            <p className="text-[11px] uppercase tracking-[0.18em] text-brass">{title}</p>
            <p className="display mt-1 text-2xl text-ivory">
              {t("player.noteOf", { current: index + 1, total })}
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
