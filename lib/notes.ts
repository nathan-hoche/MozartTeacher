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

const LETTERS_FLAT = ["C", "D♭", "D", "E♭", "E", "F", "G♭", "G", "A♭", "A", "B♭", "B"];
const SOLFEGE_FLAT = ["do", "ré♭", "ré", "mi♭", "mi", "fa", "sol♭", "sol", "la♭", "la", "si♭", "si"];
const NUMBERS_FLAT = ["1", "2♭", "2", "3♭", "3", "4", "5♭", "5", "6♭", "6", "7♭", "7"];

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

export function pitchClassLabel(
  pitchClass: number,
  format: NoteFormat,
  preferFlats = false,
): string {
  const index = ((pitchClass % 12) + 12) % 12;
  const names = preferFlats
    ? format === "letters"
      ? LETTERS_FLAT
      : format === "solfege"
        ? SOLFEGE_FLAT
        : NUMBERS_FLAT
    : format === "letters"
      ? LETTERS
      : format === "solfege"
        ? SOLFEGE
        : NUMBERS;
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
 * Convert a written letter name ("C", "C4", "F♯5", "B♭") to the chosen
 * system. Used for the hand-written labels and note tokens in lesson material.
 */
export function formatName(name: string, format: NoteFormat): string {
  const match = /^([A-G])([#♯b♭]?)(-?\d{1,2})?$/.exec(name.trim());
  if (!match) return name;

  const accidental = match[2];
  const flat = accidental === "b" || accidental === "♭";
  const sharp = accidental === "#" || accidental === "♯";
  const base = pitchClassLabel(LETTER_PITCH_CLASS[match[1]], format);
  const spelled = `${base}${sharp ? "♯" : flat ? "♭" : ""}`;

  return match[3] === undefined ? spelled : `${spelled}${octaveLabel(Number(match[3]), format)}`;
}

const NOTE_TOKEN = /\{\{([^{}]+)\}\}/g;
const NOTE_TOKEN_NAME = /^[A-G][#♯b♭]?-?\d{0,2}$/;
const SENTENCE_START = /(^|[.!?«“‘]\s*)$/;

/**
 * Render `{{C4}}`-style note tokens in lesson and piece copy with the chosen
 * naming system. Content stays written in letters; this is what makes the
 * prose follow the same setting as the keyboard, staff and drills.
 * A token at the start of a sentence is capitalised ("Do", "Ré", "1").
 */
export function renderNoteText(text: string, format: NoteFormat): string {
  if (!text.includes("{{")) return text;
  return text.replace(NOTE_TOKEN, (token, name: string, offset: number, whole: string) => {
    if (!NOTE_TOKEN_NAME.test(name.trim())) return token;
    const formatted = formatName(name, format);
    const prefix = whole.slice(0, offset);
    return SENTENCE_START.test(prefix)
      ? formatted.charAt(0).toUpperCase() + formatted.slice(1)
      : formatted;
  });
}
