"use client";

import { useEffect, useRef, useSyncExternalStore } from "react";

export type MidiError = "unsupported" | "denied" | "generic" | null;

export type MidiState = {
  supported: boolean;
  enabled: boolean;
  error: MidiError;
  inputs: string[];
  held: number[];
};

const INITIAL: MidiState = {
  supported: false,
  enabled: false,
  error: null,
  inputs: [],
  held: [],
};

type NoteHandler = (event: { midi: number; on: boolean }) => void;
type ChordHandler = (midis: number[]) => void;

let state: MidiState = INITIAL;
const stateSubs = new Set<() => void>();
const noteSubs = new Set<NoteHandler>();
const chordSubs = new Set<ChordHandler>();
let access: MIDIAccess | null = null;

function setState(patch: Partial<MidiState>) {
  state = { ...state, ...patch };
  stateSubs.forEach((fn) => fn());
}

function emitHeld() {
  const held = [...state.held].sort((a, b) => a - b);
  chordSubs.forEach((fn) => fn(held));
}

function updateInputs() {
  if (!access) return;
  const names: string[] = [];
  access.inputs.forEach((input) => {
    names.push(input.name ?? "MIDI input");
  });
  setState({ inputs: names });
}

function handleMessage(event: MIDIMessageEvent) {
  const data = event.data;
  if (!data || data.length < 3) return;
  const status = data[0] & 0xf0;
  const note = data[1];
  const velocity = data[2];

  if (status === 0x90 && velocity > 0) {
    noteSubs.forEach((fn) => fn({ midi: note, on: true }));
    if (!state.held.includes(note)) setState({ held: [...state.held, note] });
    emitHeld();
  } else if (status === 0x80 || (status === 0x90 && velocity === 0)) {
    noteSubs.forEach((fn) => fn({ midi: note, on: false }));
    setState({ held: state.held.filter((value) => value !== note) });
    emitHeld();
  }
}

export function getMidiState(): MidiState {
  return state;
}

export function subscribeMidi(cb: () => void) {
  stateSubs.add(cb);
  return () => {
    stateSubs.delete(cb);
  };
}

export async function enableMidi(): Promise<boolean> {
  if (typeof navigator === "undefined" || !navigator.requestMIDIAccess) {
    setState({ supported: false, error: "unsupported" });
    return false;
  }
  if (state.enabled) return true;
  setState({ supported: true, error: null });
  try {
    access = await navigator.requestMIDIAccess({ sysex: false });
    access.inputs.forEach((input) => {
      input.onmidimessage = handleMessage;
    });
    access.onstatechange = () => {
      access?.inputs.forEach((input) => {
        input.onmidimessage = handleMessage;
      });
      // A disconnect can swallow the note-off messages. Drop held notes so a
      // phantom chord cannot block later chord matching.
      if (state.held.length > 0) setState({ held: [] });
      emitHeld();
      updateInputs();
    };
    updateInputs();
    setState({ enabled: true, error: null });
    return true;
  } catch (error) {
    const name = (error as DOMException)?.name ?? "";
    setState({
      error: name === "NotAllowedError" || name === "SecurityError" ? "denied" : "generic",
    });
    return false;
  }
}

export function onMidiNote(handler: NoteHandler) {
  noteSubs.add(handler);
  return () => {
    noteSubs.delete(handler);
  };
}

export function onMidiChord(handler: ChordHandler) {
  chordSubs.add(handler);
  return () => {
    chordSubs.delete(handler);
  };
}

export function useMidi(): MidiState {
  return useSyncExternalStore(subscribeMidi, getMidiState, () => INITIAL);
}

/** Calls the latest handler with every note-on / note-off from a MIDI device. */
export function useMidiNote(handler: NoteHandler) {
  const ref = useRef(handler);
  useEffect(() => {
    ref.current = handler;
  });
  useEffect(() => onMidiNote((event) => ref.current(event)), []);
}

/** Calls the latest handler with the sorted set of currently held MIDI notes. */
export function useMidiChord(handler: ChordHandler) {
  const ref = useRef(handler);
  useEffect(() => {
    ref.current = handler;
  });
  useEffect(() => onMidiChord((midis) => ref.current(midis)), []);
}
