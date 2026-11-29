import type { Locale } from "@/lib/i18n/config";

export const NOTE_FORMATS = ["letters", "solfege", "numbers"] as const;
export type NoteFormat = (typeof NOTE_FORMATS)[number];

/** Readable by JS: the settings page writes it, the server reads it. */
export const NOTE_FORMAT_COOKIE = "mozart_notes";

export function isNoteFormat(value: unknown): value is NoteFormat {
  return typeof value === "string" && (NOTE_FORMATS as readonly string[]).includes(value);
}

/**
 * Explicit choice wins. Otherwise French visitors get do-ré-mi and English
 * visitors get C-D-E, which is what each group expects by default.
 */
export function resolveNoteFormat(value: unknown, locale: Locale): NoteFormat {
  if (isNoteFormat(value)) return value;
  return locale === "fr" ? "solfege" : "letters";
}

const LETTERS = ["C", "C♯", "D", "D♯", "E", "F", "F♯", "G", "G♯", "A", "A♯", "B"];
const SOLFEGE = ["do", "do♯", "ré", "ré♯", "mi", "fa", "fa♯", "sol", "sol♯", "la", "la♯", "si"];
const NUMBERS = ["1", "1♯", "2", "2♯", "3", "4", "4♯", "5", "5♯", "6", "6♯", "7"];

const SUPERSCRIPT: Record<string, string> = {
  "0": "⁰",
  "1": "¹",
  "2": "²",
  "3": "³",
  "4": "⁴",
  "5": "⁵",
  "6": "⁶",
  "7": "⁷",
  "8": "⁸",
  "9": "⁹",
  "-": "⁻",
};

export function pitchClassLabel(pitchClass: number, format: NoteFormat): string {
  const index = ((pitchClass % 12) + 12) % 12;
  const names = format === "letters" ? LETTERS : format === "solfege" ? SOLFEGE : NUMBERS;
  return names[index];
}

function octaveLabel(octave: number, format: NoteFormat): string {
  const text = String(octave);
  if (format !== "numbers") return text;
  return text
    .split("")
    .map((char) => SUPERSCRIPT[char] ?? char)
    .join("");
}

/** 60 -> "C4" | "do4" | "1⁴" */
export function formatNote(midi: number, format: NoteFormat): string {
  const pitchClass = ((midi % 12) + 12) % 12;
  const octave = Math.floor(midi / 12) - 1;
  return `${pitchClassLabel(pitchClass, format)}${octaveLabel(octave, format)}`;
}

/** Pitch-class names without octaves: [64, 67] -> "E G" | "mi sol" | "3 5". */
export function formatPitchClasses(
  midis: number[],
  format: NoteFormat,
  separator = " ",
): string {
  return midis.map((midi) => pitchClassLabel(midi, format)).join(separator);
}

/** Note range with octaves: 60, 72 -> "C4–C5" | "do4–do5" | "1⁴–1⁵". */
export function formatRange(
  low: number,
  high: number,
  format: NoteFormat,
  separator = "–",
): string {
  return `${formatNote(low, format)}${separator}${formatNote(high, format)}`;
}

const LETTER_PITCH_CLASS: Record<string, number> = {
  C: 0,
  D: 2,
  E: 4,
  F: 5,
  G: 7,
  A: 9,
  B: 11,
};

/**
 * Convert a written letter name ("C", "C4", "F♯5") to the chosen system.
 * Used for the hand-written labels in lesson material.
 */
export function formatName(name: string, format: NoteFormat): string {
  const match = /^([A-G])([#♯b♭]?)(-?\d{1,2})?$/.exec(name.trim());
  if (!match) return name;

  const accidental = match[2];
  const offset = accidental === "#" || accidental === "♯" ? 1 : accidental === "b" || accidental === "♭" ? -1 : 0;
  const pitchClass = (((LETTER_PITCH_CLASS[match[1]] + offset) % 12) + 12) % 12;
  const base = pitchClassLabel(pitchClass, format);

  return match[3] === undefined ? base : `${base}${octaveLabel(Number(match[3]), format)}`;
}
