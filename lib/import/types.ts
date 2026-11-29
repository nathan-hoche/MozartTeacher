export type ImportedNote = { midi: number; beats: number; midis?: number[] };

export type ImportFormat = "abc" | "musicxml" | "midi" | "notes";

export type ImportMeter = [number, number];

export type ImportWarning =
  | "shortNotes"
  | "longNotes"
  | "chords"
  | "rests"
  | "repeats"
  | "endings"
  | "musicxmlRests"
  | "musicxmlChords"
  | "musicxmlParts"
  | "midiRests"
  | "midiTrack"
  | "midiOverlap";

export type ParsedScore = {
  format: ImportFormat;
  title: string;
  composer: string;
  bpm: number;
  notes: ImportedNote[];
  /** simplified left-hand line, when the source has a second staff or part */
  left?: ImportedNote[];
  meter: ImportMeter;
  clef: "treble" | "bass";
  /** Written key signature when the source provides one, e.g. "G", "Bb", "Am". */
  keySignature?: string;
  warnings: ImportWarning[];
};

export type ParseSuccess = { ok: true; score: ParsedScore };
export type ParseFailure = { ok: false; error: string };
export type ParseResult = ParseSuccess | ParseFailure;

export const MAX_IMPORTED_NOTES = 500;

/** Quarter-note beats in one bar of the given meter. */
export function beatsPerBar([numerator, denominator]: ImportMeter): number {
  return (numerator * 4) / denominator;
}

export function isBlackMidi(midi: number): boolean {
  return [1, 3, 6, 8, 10].includes(((midi % 12) + 12) % 12);
}

const LETTER_SEMITONE: Record<string, number> = {
  C: 0,
  D: 2,
  E: 4,
  F: 5,
  G: 7,
  A: 9,
  B: 11,
};

/** "C4" / "Db3" / "F#5" -> midi. Used by the plain-text importer. */
export function noteNameToMidi(name: string): number | null {
  const match = /^([A-Ga-g])([#b♯♭]?)(-?\d{1,2})$/.exec(name.trim());
  if (!match) return null;
  const letter = match[1].toUpperCase();
  const accidental = match[2].replace("♯", "#").replace("♭", "b");
  const octave = Number(match[3]);
  const base = LETTER_SEMITONE[letter];
  if (base === undefined) return null;
  const offset = accidental === "#" ? 1 : accidental === "b" ? -1 : 0;
  return (octave + 1) * 12 + base + offset;
}

export function roundBeats(beats: number): number {
  return Math.round(beats * 1000) / 1000;
}

/**
 * Keep imported rhythms inside the range the score renderer understands.
 * Long holds are capped (a 6-beat note is still timed correctly by the player,
 * it just draws as a whole note); very short values are raised to a 16th.
 */
export function normaliseNotes(
  notes: ImportedNote[],
  warnings: ImportWarning[],
): ImportedNote[] {
  let tooShort = false;
  let tooLong = false;
  const out = notes
    .filter((note) => Number.isFinite(note.midi) && note.midi >= 21 && note.midi <= 108)
    .map((note) => {
      let beats = roundBeats(note.beats);
      if (beats < 0.125) {
        beats = 0.125;
        tooShort = true;
      }
      if (beats > 8) {
        beats = 8;
        tooLong = true;
      }
      const midis =
        note.midis && note.midis.length > 1
          ? [...new Set(note.midis)]
              .filter((midi) => Number.isFinite(midi) && midi >= 21 && midi <= 108)
              .map((midi) => Math.round(midi))
              .sort((a, b) => a - b)
          : undefined;
      return {
        midi: Math.round(note.midi),
        beats,
        ...(midis && midis.length > 1 ? { midis } : {}),
      };
    });
  if (tooShort) warnings.push("shortNotes");
  if (tooLong) warnings.push("longNotes");
  return out;
}

/** A beginner-friendly guess from range, accidentals, rhythm and length. */
export function suggestLevel(notes: ImportedNote[]): 1 | 2 | 3 | 4 | 5 | 6 {
  if (notes.length === 0) return 1;
  const pitches = [...new Set(notes.map((note) => note.midi))];
  const low = Math.min(...pitches);
  const high = Math.max(...pitches);
  const range = high - low;
  const blacks = pitches.filter(isBlackMidi).length;
  const shortNotes = notes.filter((note) => note.beats < 0.5).length;
  const rhythms = new Set(notes.map((note) => note.beats)).size;

  let score = 0;
  if (range > 12) score++;
  if (range > 19) score++;
  if (blacks > 0) score++;
  if (blacks > 3) score++;
  if (shortNotes > 4) score++;
  if (rhythms > 3) score++;
  if (notes.length > 48) score++;
  if (range > 26) score++;
  if (blacks > 6) score++;
  if (rhythms > 5) score++;
  if (notes.length > 120) score++;

  if (score >= 9) return 6;
  if (score >= 7) return 5;
  if (score >= 5) return 4;
  if (score >= 4) return 3;
  if (score >= 2) return 2;
  return 1;
}
