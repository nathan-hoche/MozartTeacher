export const PITCH_CLASSES = [
  "C",
  "C#",
  "D",
  "D#",
  "E",
  "F",
  "F#",
  "G",
  "G#",
  "A",
  "A#",
  "B",
] as const;

export const PITCH_CLASSES_FLAT = [
  "C",
  "Db",
  "D",
  "Eb",
  "E",
  "F",
  "Gb",
  "G",
  "Ab",
  "A",
  "Bb",
  "B",
] as const;

const BLACK = new Set([1, 3, 6, 8, 10]);

export type Clef = "treble" | "bass";

export function midiToFrequency(midi: number): number {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

export function frequencyToMidi(freq: number): number {
  return 69 + 12 * Math.log2(freq / 440);
}

export function pitchClass(midi: number): number {
  return ((midi % 12) + 12) % 12;
}

export function isBlackKey(midi: number): boolean {
  return BLACK.has(pitchClass(midi));
}

export function octaveOf(midi: number): number {
  return Math.floor(midi / 12) - 1;
}

/** 60 -> "C4" */
export function midiToName(midi: number, flats = false): string {
  const names = flats ? PITCH_CLASSES_FLAT : PITCH_CLASSES;
  return `${names[pitchClass(midi)]}${octaveOf(midi)}`;
}

/** "C#4" | "Db4" | "c4" -> 61 | 61 | 60 */
export function nameToMidi(name: string): number | null {
  const match = /^([A-Ga-g])([#b♯♭]?)(-?\d{1,2})$/.exec(name.trim());
  if (!match) return null;
  const letter = match[1].toUpperCase();
  const accidental = match[2].replace("♯", "#").replace("♭", "b");
  const octave = Number(match[3]);
  const base = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }[letter];
  if (base === undefined) return null;
  const offset = accidental === "#" ? 1 : accidental === "b" ? -1 : 0;
  return (octave + 1) * 12 + base + offset;
}

/** VexFlow key string, e.g. 61 -> "c#/4" */
export function midiToVexKey(midi: number): string {
  const name = PITCH_CLASSES[pitchClass(midi)];
  return `${name[0].toLowerCase()}${name.slice(1)}/${octaveOf(midi)}`;
}

/** Pretty name with real musical symbols: "C♯4" */
export function prettyNote(midi: number): string {
  return midiToName(midi).replace("#", "♯");
}

/** All white keys between two midi notes, inclusive. */
export function whiteKeysBetween(low: number, high: number): number[] {
  const out: number[] = [];
  for (let midi = low; midi <= high; midi++) {
    if (!isBlackKey(midi)) out.push(midi);
  }
  return out;
}

export function noteRange(low: number, high: number): number[] {
  const out: number[] = [];
  for (let midi = low; midi <= high; midi++) out.push(midi);
  return out;
}

export type KeyGeometry = {
  midi: number;
  /** index among white keys, for black keys this is the white key to its left */
  whiteIndex: number;
  black: boolean;
};

/** Piano geometry in abstract units (white key width = 100). */
export function keyboardGeometry(low: number, high: number, whiteWidth = 100) {
  const keys: KeyGeometry[] = [];
  let whiteIndex = -1;
  for (let midi = low; midi <= high; midi++) {
    const black = isBlackKey(midi);
    if (!black) whiteIndex++;
    keys.push({ midi, whiteIndex, black });
  }
  const whiteCount = whiteIndex + 1;
  const blackWidth = whiteWidth * 0.62;
  return {
    keys,
    whiteCount,
    whiteWidth,
    blackWidth,
    width: whiteCount * whiteWidth,
    /** black key x offset, centered on the boundary after its left white key */
    x: (key: KeyGeometry) =>
      key.black
        ? (key.whiteIndex + 1) * whiteWidth - blackWidth / 2
        : key.whiteIndex * whiteWidth,
  };
}

/** Expand a note range to start and end on white keys (a keyboard can't start mid-black). */
export function snapToWhiteRange(low: number, high: number, min = 21, max = 108) {
  let lo = Math.max(min, low);
  let hi = Math.min(max, high);
  while (lo < hi && isBlackKey(lo)) lo++;
  while (hi > lo && isBlackKey(hi)) hi--;
  return { low: lo, high: hi };
}

/** Semitone distance as a human sentence, used for feedback. */
export function describeDistance(from: number, to: number): string {
  const diff = to - from;
  if (diff === 0) return "the same note";
  const steps = Math.abs(diff);
  const direction = diff > 0 ? "higher" : "lower";
  if (steps === 12) return `an octave ${direction}`;
  if (steps === 1) return `one key ${direction}`;
  return `${steps} keys ${direction}`;
}

export const SOLFEGE: Record<string, string> = {
  C: "do",
  D: "re",
  E: "mi",
  F: "fa",
  G: "sol",
  A: "la",
  B: "ti",
};
