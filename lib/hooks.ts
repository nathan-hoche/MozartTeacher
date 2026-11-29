"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { getEngine, type EngineState, type NoteEvent, type PitchFrame } from "./engine";
import { COMPUTER_KEYS } from "./computer-keys";
import { onMidiNote } from "./midi";
import { midiToName } from "./music";

const SERVER_STATE: EngineState = { mic: "idle", piano: "idle", errorCode: null, sampleRate: 0 };

export function useEngineState(): EngineState {
  const engine = getEngine();
  return useSyncExternalStore(engine.subscribe, engine.getState, () => SERVER_STATE);
}

/** Latest detected note, throttled so a 45 fps stream doesn't wreck React. */
export function useLivePitch(throttleMs = 70): PitchFrame | null {
  const [frame, setFrame] = useState<PitchFrame | null>(null);
  useEffect(() => {
    let last = 0;
    return getEngine().onFrame((next) => {
      const now = performance.now();
      if (next && now - last < throttleMs) return;
      last = now;
      setFrame(next);
    });
  }, [throttleMs]);
  return frame;
}

/** Input level in dBFS, for meters. Updates ~45×/s without re-rendering the page. */
export function useLevel(): number {
  const [level, setLevel] = useState(0);
  useEffect(() => {
    return getEngine().onLevel((rms) => {
      const db = 20 * Math.log10(Math.max(rms, 1e-6));
      setLevel(Math.max(0, Math.min(1, (db + 60) / 55)));
    });
  }, []);
  return level;
}

/** Energy attacks (claps, key presses) — used by the rhythm trainer. */
export function useOnsetListener(handler: (at: number) => void) {
  const ref = useRef(handler);
  useEffect(() => {
    ref.current = handler;
  });
  useEffect(() => getEngine().onOnset((at) => ref.current(at)), []);
}

/** Subscribe to note onsets; the handler can change on every render safely. */
export function useNoteListener(handler: (event: NoteEvent) => void) {
  const ref = useRef(handler);
  useEffect(() => {
    ref.current = handler;
  });
  useEffect(() => getEngine().onNote((event) => ref.current(event)), []);
  // A MIDI keyboard is monophonic for the single-note drills too: each note-on
  // arrives as a note event, so the same exercises work without the mic.
  useEffect(
    () =>
      onMidiNote(({ midi, on }) => {
        if (!on) return;
        ref.current({
          midi,
          name: midiToName(midi),
          freq: 0,
          clarity: 1,
          rms: 1,
          at: performance.now(),
          source: "midi",
        });
      }),
    [],
  );
}

/**
 * Computer-keyboard fallback for when the mic isn't available:
 * A S D F G H J K = C4 D4 E4 F4 G4 A4 B4 C5, W E T Y U = the black keys.
 */
export function useComputerKeyboard(enabled: boolean, onNote: (midi: number) => void) {
  const ref = useRef(onNote);
  useEffect(() => {
    ref.current = onNote;
  });
  useEffect(() => {
    if (!enabled) return;
    const handler = (event: KeyboardEvent) => {
      if (event.metaKey || event.ctrlKey || event.altKey || event.repeat) return;
      const target = event.target as HTMLElement | null;
      if (target && /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName)) return;
      if (target?.isContentEditable) return;
      const midi = COMPUTER_KEYS[event.key.toLowerCase()];
      if (midi === undefined) return;
      event.preventDefault();
      getEngine().noteOn(midi, 0.9);
      ref.current(midi);
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [enabled]);
}
