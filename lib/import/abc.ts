import {
  MAX_IMPORTED_NOTES,
  type ImportedNote,
  type ImportMeter,
  type ImportWarning,
  type ParseResult,
} from "./types";

const LETTER_SEMITONE: Record<string, number> = {
  C: 0,
  D: 2,
  E: 4,
  F: 5,
  G: 7,
  A: 9,
  B: 11,
};

const SHARP_ORDER = ["F", "C", "G", "D", "A", "E", "B"];
const FLAT_ORDER = ["B", "E", "A", "D", "G", "C", "F"];

const MAJOR_KEY_SIGNATURE: Record<string, number> = {
  C: 0,
  G: 1,
  D: 2,
  A: 3,
  E: 4,
  B: 5,
  "F#": 6,
  "C#": 7,
  F: -1,
  Bb: -2,
  Eb: -3,
  Ab: -4,
  Db: -5,
  Gb: -6,
  Cb: -7,
};

/** Semitones from the mode's tonic to its relative major key. */
const MODE_TO_MAJOR_OFFSET: Record<string, number> = {
  major: 0,
  maj: 0,
  ionian: 0,
  ion: 0,
  minor: 3,
  min: 3,
  m: 3,
  aeolian: 3,
  aeo: 3,
  dorian: 10,
  dor: 10,
  phrygian: 8,
  phr: 8,
  lydian: 7,
  lyd: 7,
  mixolydian: 5,
  mix: 5,
  locrian: 1,
  loc: 1,
};

const PITCH_CLASS_MAJOR = [
  "C",
  "Db",
  "D",
  "Eb",
  "E",
  "F",
  "F#",
  "G",
  "Ab",
  "A",
  "Bb",
  "B",
] as const;

function parseMeter(value: string): ImportMeter {
  const clean = value.trim();
  if (clean.startsWith("C|")) return [2, 2];
  if (clean.startsWith("C")) return [4, 4];
  const match = /^(\d+)\s*\/\s*(\d+)/.exec(clean);
  if (!match) return [4, 4];
  return [Number(match[1]), Number(match[2])];
}

function parseFraction(value: string): [number, number] | null {
  const match = /(\d+)\s*\/\s*(\d+)/.exec(value);
  if (!match) return null;
  const denominator = Number(match[2]);
  if (!denominator) return null;
  return [Number(match[1]), denominator];
}

function parseTempo(value: string): number | null {
  const equals = /=\s*(\d{2,3})/.exec(value);
  if (equals) return Number(equals[1]);
  const bare = /^\s*(\d{2,3})/.exec(value);
  if (bare) return Number(bare[1]);
  return null;
}

type KeySignature = {
  /** letter -> semitone offset (e.g. F -> 1 in G major) */
  accidentals: Map<string, number>;
  name: string;
};

function parseKey(value: string): KeySignature {
  const token = value.trim().split(/\s+/)[0] ?? "C";
  const match = /^([A-G])([#b]?)(.*)$/i.exec(token);
  if (!match) return { accidentals: new Map(), name: "C" };
  const letter = match[1].toUpperCase();
  const tonic = `${letter}${match[2] ?? ""}`;
  const mode = (match[3] ?? "").toLowerCase();
  const modeKey = Object.keys(MODE_TO_MAJOR_OFFSET)
    .sort((a, b) => b.length - a.length)
    .find((key) => mode.startsWith(key));

  const tonicPc =
    (LETTER_SEMITONE[letter] + (tonic.endsWith("#") ? 1 : tonic.endsWith("b") ? -1 : 0) + 12) %
    12;
  const offset = modeKey ? MODE_TO_MAJOR_OFFSET[modeKey] : 0;
  const majorName = PITCH_CLASS_MAJOR[(tonicPc + offset + 12) % 12];
  const count = MAJOR_KEY_SIGNATURE[majorName] ?? 0;
  const accidentals = new Map<string, number>();

  if (count > 0) {
    for (const note of SHARP_ORDER.slice(0, count)) accidentals.set(note, 1);
  } else if (count < 0) {
    for (const note of FLAT_ORDER.slice(0, -count)) accidentals.set(note, -1);
  }

  return { accidentals, name: tonic };
}

function abcPitch(letter: string, marks: string, accidental: number): number {
  let octave = letter === letter.toUpperCase() ? 4 : 5;
  for (const mark of marks) octave += mark === "'" ? 1 : -1;
  return (octave + 1) * 12 + LETTER_SEMITONE[letter.toUpperCase()] + accidental;
}

function readLength(text: string, start: number): { multiplier: number; next: number } {
  let index = start;
  let numerator = "";
  while (index < text.length && /\d/.test(text[index])) {
    numerator += text[index];
    index++;
  }

  let denominator = 1;
  if (text[index] === "/") {
    let slashes = 0;
    let digits = "";
    while (text[index] === "/") {
      slashes++;
      index++;
    }
    while (index < text.length && /\d/.test(text[index])) {
      digits += text[index];
      index++;
    }
    denominator = digits ? Number(digits) : 2 ** slashes;
  }

  const value = (numerator ? Number(numerator) : 1) / (denominator || 1);
  return { multiplier: value, next: index };
}

function explicitAccidental(prefix: string): number | null {
  if (!prefix) return null;
  if (prefix.startsWith("=")) return 0;
  if (prefix.startsWith("^")) return prefix.length;
  if (prefix.startsWith("_")) return -prefix.length;
  return null;
}

function chordPitch(
  inner: string,
  key: KeySignature,
  barAccidentals: Map<string, number>,
): number | null {
  const pitches: number[] = [];
  const notePattern = /([\^_=]*)([A-Ga-g])([,']*)/g;
  let match: RegExpExecArray | null;
  while ((match = notePattern.exec(inner))) {
    const explicit = explicitAccidental(match[1]);
    const letter = match[2].toUpperCase();
    if (explicit !== null) barAccidentals.set(letter, explicit);
    const offset =
      explicit ?? barAccidentals.get(letter) ?? key.accidentals.get(letter) ?? 0;
    pitches.push(abcPitch(match[2], match[3], offset));
  }
  if (pitches.length === 0) return null;
  return Math.max(...pitches);
}

/** Strip fields, lyrics, decorations and repeat markers from tune body text. */
function cleanBody(raw: string): { body: string; hadRepeat: boolean; hadEnding: boolean } {
  const hadRepeat = /:\||\|:|::/.test(raw);
  const hadEnding = /\[\d/.test(raw);
  let body = raw
    .replace(/\\\r?\n/g, " ")
    .replace(/\[[A-Za-z]:[^\]]*\]/g, " ")
    .replace(/"[^"]*"/g, " ")
    .replace(/![^!]*!/g, " ")
    .replace(/\+[^+]*\+/g, " ")
    .replace(/\{[^}]*\}/g, " ")
    .replace(/\[\|/g, "|")
    .replace(/\|\]/g, "|")
    .replace(/:\|/g, "|")
    .replace(/\|:/g, "|")
    .replace(/::/g, "|")
    .replace(/\[\d/g, "|")
    .replace(/[~.HLMOPSTuv]/g, " ")
    .replace(/&/g, " ");

  body = body.replace(/\s+/g, "");
  return { body, hadRepeat, hadEnding };
}

/**
 * Parse the first tune of an ABC file. The subset is deliberately practical:
 * notes, rests, chords (top note only), key signatures, accidentals, ties,
 * tuplets, broken rhythm and tempo. Repeats are imported once.
 */
export function parseAbc(source: string): ParseResult {
  const lines = source.replace(/^\uFEFF/, "").replace(/\r\n?/g, "\n").split("\n");

  let title = "";
  let composer = "";
  let meter: ImportMeter = [4, 4];
  let defaultLength: [number, number] = [1, 8];
  let tempo: number | null = null;
  let key = parseKey("C");
  let bodyRaw = "";
  let inBody = false;
  let voiceSeen = false;

  for (const line of lines) {
    const withoutComment = line.replace(/%.*$/, "");
    if (!withoutComment.trim()) continue;
    if (withoutComment.trimStart().startsWith("%%")) continue;

    const field = /^([A-Za-z]):\s*(.*)$/.exec(withoutComment.trim());
    if (field) {
      const code = field[1].toUpperCase();
      const value = field[2].trim();

      if (code === "X") {
        if (inBody) break;
        continue;
      }
      if (code === "T") {
        if (!title) title = value;
        continue;
      }
      if (code === "C") {
        if (!composer) composer = value;
        continue;
      }
      if (code === "M") {
        meter = parseMeter(value);
        continue;
      }
      if (code === "L") {
        const fraction = parseFraction(value);
        if (fraction) defaultLength = fraction;
        continue;
      }
      if (code === "Q") {
        tempo = parseTempo(value) ?? tempo;
        continue;
      }
      if (code === "K") {
        key = parseKey(value);
        inBody = true;
        continue;
      }
      if (code === "V") {
        if (!inBody) continue;
        if (!voiceSeen) {
          voiceSeen = true;
          continue;
        }
        break;
      }
      continue;
    }

    if (inBody) bodyRaw += ` ${withoutComment}`;
  }

  if (!inBody) {
    return { ok: false, error: "This ABC file has no K: (key) field." };
  }

  const { body, hadRepeat, hadEnding } = cleanBody(bodyRaw);
  if (!body) return { ok: false, error: "This ABC file has no notes." };

  const defaultBeats = (4 * defaultLength[0]) / defaultLength[1];
  const meterBeats = (meter[0] * 4) / meter[1];
  const notes: ImportedNote[] = [];
  const warnings: ImportWarning[] = [];
  const barAccidentals = new Map<string, number>();
  let lastNote: ImportedNote | null = null;
  let tiePending = false;
  let nextScale = 1;
  let tupletRemaining = 0;
  let tupletScale = 1;
  let chordReduced = false;
  let restsMerged = false;
  let index = 0;

  const addBeats = (beats: number) => {
    let value = beats * nextScale;
    if (tupletRemaining > 0) {
      value *= tupletScale;
      tupletRemaining--;
    }
    nextScale = 1;
    return value;
  };

  while (index < body.length && notes.length <= MAX_IMPORTED_NOTES) {
    const char = body[index];

    if (char === "|" || char === ":") {
      barAccidentals.clear();
      index++;
      continue;
    }
    if (/\s/.test(char)) {
      index++;
      continue;
    }
    if (char === "(") {
      const tuplet = /^\((\d+)/.exec(body.slice(index));
      if (tuplet) {
        const count = Number(tuplet[1]);
        tupletRemaining = count;
        tupletScale = count === 2 ? 1.5 : (count - 1) / count;
        index += tuplet[0].length;
      } else {
        index++;
      }
      continue;
    }
    if (char === ")") {
      index++;
      continue;
    }
    if (char === "-") {
      if (lastNote) tiePending = true;
      index++;
      continue;
    }
    if (char === ">" || char === "<") {
      let count = 0;
      while (body[index] === char) {
        count++;
        index++;
      }
      if (lastNote) {
        // A single ">" makes the first note 1.5x and the second 0.5x
        // (their sum stays 2x). ">>" is 1.75/0.25, and so on.
        const short = 1 / 2 ** count;
        const long = 2 - short;
        lastNote.beats *= char === ">" ? long : short;
        nextScale = char === ">" ? short : long;
      }
      continue;
    }
    if (char === "[") {
      const close = body.indexOf("]", index);
      if (close < 0) {
        index++;
        continue;
      }
      const inner = body.slice(index + 1, close);
      const midi = chordPitch(inner, key, barAccidentals);
      const length = readLength(body, close + 1);
      index = length.next;
      if (midi === null) continue;
      const beats = addBeats(length.multiplier * defaultBeats);
      if (inner.replace(/[^A-Ga-g]/g, "").length > 1) chordReduced = true;
      const note: ImportedNote = { midi, beats };
      if (tiePending && lastNote && lastNote.midi === midi) {
        lastNote.beats += beats;
      } else {
        notes.push(note);
        lastNote = note;
      }
      tiePending = false;
      continue;
    }

    const rest = /^([zxZ])/.exec(body.slice(index));
    if (rest) {
      const token = rest[1];
      const length = readLength(body, index + 1);
      index = length.next;
      const beats =
        token === "Z" && length.multiplier === 1
          ? meterBeats
          : length.multiplier * defaultBeats;
      if (lastNote && beats > 0) {
        lastNote.beats += beats;
        restsMerged = true;
      }
      tiePending = false;
      continue;
    }

    const noteMatch = /^([\^_=]*)([A-Ga-g])([,']*)/.exec(body.slice(index));
    if (!noteMatch) {
      index++;
      continue;
    }

    const explicit = explicitAccidental(noteMatch[1]);
    const letter = noteMatch[2].toUpperCase();
    if (explicit !== null) barAccidentals.set(letter, explicit);
    const offset =
      explicit ?? barAccidentals.get(letter) ?? key.accidentals.get(letter) ?? 0;
    const midi = abcPitch(noteMatch[2], noteMatch[3], offset);
    const length = readLength(body, index + noteMatch[0].length);
    index = length.next;
    const beats = addBeats(length.multiplier * defaultBeats);

    if (tiePending && lastNote && lastNote.midi === midi) {
      lastNote.beats += beats;
    } else {
      const note: ImportedNote = { midi, beats };
      notes.push(note);
      lastNote = note;
    }
    tiePending = false;
  }

  if (notes.length === 0) {
    return { ok: false, error: "No playable notes were found in this ABC tune." };
  }
  if (notes.length > MAX_IMPORTED_NOTES) {
    return {
      ok: false,
      error: `This tune has more than ${MAX_IMPORTED_NOTES} notes. Import a shorter excerpt.`,
    };
  }

  if (chordReduced) warnings.push("chords");
  if (restsMerged) warnings.push("rests");
  if (hadRepeat) warnings.push("repeats");
  if (hadEnding) warnings.push("endings");

  return {
    ok: true,
    score: {
      format: "abc",
      title,
      composer,
      bpm: Math.min(200, Math.max(40, tempo ?? 100)),
      notes: notes.map((note) => ({
        midi: Math.round(note.midi),
        beats: Math.round(note.beats * 1000) / 1000,
      })),
      meter,
      clef: "treble",
      warnings,
    },
  };
}
