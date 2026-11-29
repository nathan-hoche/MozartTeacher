import {
  MAX_IMPORTED_NOTES,
  noteNameToMidi,
  roundBeats,
  type ImportedNote,
} from "./types";

type Parsed = { notes: ImportedNote[] } | { error: string };

/**
 * "C4:1 D4:1 E4:2" (or comma separated) -> notes. Bare notes default to 1 beat.
 * This is the original hand-written song format, kept as the simplest importer.
 */
export function parseNoteList(text: string): Parsed {
  const tokens = text
    .split(/[\s,;]+/)
    .map((token) => token.trim())
    .filter(Boolean);

  const notes: ImportedNote[] = [];
  for (const token of tokens) {
    const match = /^([A-Ga-g][#b♯♭]?-?\d{1,2})(?::(\d+(?:\.\d+)?))?$/.exec(token);
    if (!match) return { error: token };
    const midi = noteNameToMidi(match[1]);
    if (midi === null) return { error: token };
    const beats = match[2] ? Number(match[2]) : 1;
    if (!Number.isFinite(beats) || beats <= 0 || beats > 8) {
      return { error: token };
    }
    notes.push({ midi, beats: roundBeats(beats) });
    if (notes.length > MAX_IMPORTED_NOTES) {
      return { error: "tooMany" };
    }
  }

  if (notes.length === 0) return { error: "empty" };
  return { notes };
}

export function isNoteList(text: string): boolean {
  const first = text.trim().split(/[\s,;]+/)[0] ?? "";
  return /^[A-Ga-g][#b♯♭]?-?\d{1,2}(?::\d+(?:\.\d+)?)?$/.test(first);
}
