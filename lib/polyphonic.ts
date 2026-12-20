"use client";

import { getEngine } from "./engine";
import { withBasePath } from "./base-path";

export type TranscribedNote = {
  midi: number;
  start: number;
  duration: number;
  amplitude: number;
};

export type PolyphonicResult = {
  notes: TranscribedNote[];
  midis: number[];
  pitchClasses: number[];
};

let modelPromise: Promise<unknown> | null = null;

/**
 * Basic Pitch is a ~700 KB TensorFlow GraphModel bundled in `public/models`.
 * It is loaded only when the learner asks for a polyphonic capture, so the
 * normal single-note path never pays the TensorFlow download cost.
 */
async function loadBasicPitch() {
  if (!modelPromise) {
    modelPromise = (async () => {
      const { BasicPitch } = await import("@spotify/basic-pitch");
      return new BasicPitch(withBasePath("/models/basic-pitch/model.json"));
    })().catch((error) => {
      // Do not cache a failed load forever: a transient network error should
      // be retryable on the next capture.
      modelPromise = null;
      throw error;
    });
  }
  return (await modelPromise) as InstanceType<
    typeof import("@spotify/basic-pitch").BasicPitch
  >;
}

/** Basic Pitch accepts 22.05 kHz mono only; resample and downmix first. */
async function toModelInput(buffer: AudioBuffer): Promise<AudioBuffer> {
  if (buffer.sampleRate === 22050 && buffer.numberOfChannels === 1) return buffer;
  const length = Math.max(1, Math.ceil(buffer.duration * 22050));
  const offline = new OfflineAudioContext(1, length, 22050);
  const source = offline.createBufferSource();
  source.buffer = buffer;
  source.connect(offline.destination);
  source.start(0);
  return offline.startRendering();
}

export async function transcribeBuffer(buffer: AudioBuffer): Promise<PolyphonicResult> {
  const { outputToNotesPoly, noteFramesToTime } = await import("@spotify/basic-pitch");
  const basicPitch = await loadBasicPitch();
  const input = await toModelInput(buffer);
  const frames: number[][] = [];
  const onsets: number[][] = [];
  const contours: number[][] = [];

  await basicPitch.evaluateModel(
    input,
    (frame, onset, contour) => {
      frames.push(...frame);
      onsets.push(...onset);
      contours.push(...contour);
    },
    () => {
      // Progress is intentionally quiet; the UI shows a single listening state.
    },
  );

  const events = noteFramesToTime(
    outputToNotesPoly(frames, onsets, 0.3, 0.3, 5, true),
  ).filter((note) => note.amplitude > 0.05);

  const notes: TranscribedNote[] = events.map((note) => ({
    midi: Math.round(note.pitchMidi),
    start: note.startTimeSeconds,
    duration: note.durationSeconds,
    amplitude: note.amplitude,
  }));
  const midis = [...new Set(notes.map((note) => note.midi))].sort((a, b) => a - b);
  const pitchClasses = [
    ...new Set(midis.map((midi) => ((midi % 12) + 12) % 12)),
  ].sort((a, b) => a - b);

  return { notes, midis, pitchClasses };
}

/** Record a short clip from the shared microphone and transcribe it. */
export async function transcribeMicrophone(durationMs = 1400): Promise<PolyphonicResult> {
  const buffer = await getEngine().recordClip(durationMs);
  return transcribeBuffer(buffer);
}
