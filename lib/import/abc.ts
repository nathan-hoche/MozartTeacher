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

/** Position on the circle of fifths for a written tonic. */
const TONIC_FIFTHS: Record<string, number> = {
  C: 0,
  G: 1,
  D: 2,
  A: 3,
  E: 4,
  B: 5,
  "F#": 6,
  "C#": 7,
  "G#": 8,
  "D#": 9,
  "A#": 10,
  F: -1,
  Bb: -2,
  Eb: -3,
  Ab: -4,
  Db: -5,
  Gb: -6,
  Cb: -7,
  Fb: -8,
};

/** Mode offset on the circle of fifths relative to the major scale. */
const MODE_FIFTHS: Record<string, number> = {
  major: 0,
  maj: 0,
  ionian: 0,
  ion: 0,
  lydian: 1,
  lyd: 1,
  mixolydian: -1,
  mix: -1,
  dorian: -2,
  dor: -2,
  minor: -3,
  min: -3,
  m: -3,
  aeolian: -3,
  aeo: -3,
  phrygian: -4,
  phr: -4,
  locrian: -5,
  loc: -5,
};

const MAJOR_BY_FIFTHS: Record<number, string> = {
  0: "C",
  1: "G",
  2: "D",
  3: "A",
  4: "E",
  5: "B",
  6: "F#",
  7: "C#",
  [-1]: "F",
  [-2]: "Bb",
  [-3]: "Eb",
  [-4]: "Ab",
  [-5]: "Db",
  [-6]: "Gb",
  [-7]: "Cb",
};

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
  if (match) {
    const denominator = Number(match[2]);
    if (!denominator) return null;
    return [Number(match[1]), denominator];
  }
  const whole = /^\s*(\d+)\s*$/.exec(value);
  return whole ? [Number(whole[1]), 1] : null;
}

function parseTempo(value: string): number | null {
  const equals = value.indexOf("=");
  if (equals >= 0) {
    const left = value.slice(0, equals);
    const right = value.slice(equals + 1);
    const bpmMatch = /(\d{2,3})/.exec(right);
    if (!bpmMatch) return null;
    const bpm = Number(bpmMatch[1]);
    // Q:3/8=50 means 50 dotted-quarter beats per minute. The player works in
    // quarter-note BPM, so multiply by the note-unit length.
    const fractions = [...left.matchAll(/(\d+)\s*\/\s*(\d+)/g)];
    if (fractions.length === 0) return bpm;
    const quarterBeats = fractions.reduce(
      (sum, [, numerator, denominator]) =>
        sum + Number(numerator) / Number(denominator),
      0,
    );
    return Math.round(bpm * 4 * quarterBeats);
  }
  const bare = /^\s*(\d{2,3})/.exec(value);
  if (bare) return Number(bare[1]);
  return null;
}

type KeySignature = {
  /** letter -> semitone offset (e.g. F -> 1 in G major) */
  accidentals: Map<string, number>;
  name: string;
  /** VexFlow-compatible key signature, e.g. "G", "Bb", "Am", "Dm". */
  signature: string;
};

function parseKey(value: string): KeySignature {
  const token = value.trim().split(/\s+/)[0] ?? "C";
  const match = /^([A-G])([#b]?)(.*)$/i.exec(token);
  if (!match) return { accidentals: new Map(), name: "C", signature: "C" };
  const letter = match[1].toUpperCase();
  const tonic = `${letter}${match[2] ?? ""}`;
  const mode = (match[3] ?? "").toLowerCase();
  const modeKey = Object.keys(MODE_FIFTHS)
    .sort((a, b) => b.length - a.length)
    .find((key) => mode.startsWith(key));

  const count =
    (TONIC_FIFTHS[tonic] ?? 0) + (modeKey ? MODE_FIFTHS[modeKey] : 0);
  const accidentals = new Map<string, number>();

  if (count > 0) {
    for (const note of SHARP_ORDER.slice(0, Math.min(count, 7))) accidentals.set(note, 1);
  } else if (count < 0) {
    for (const note of FLAT_ORDER.slice(0, Math.min(-count, 7))) accidentals.set(note, -1);
  }

  const minor = Boolean(modeKey && ["minor", "min", "m", "aeolian", "aeo"].includes(modeKey));
  const signature = minor
    ? `${tonic}m`
    : MAJOR_BY_FIFTHS[count] ?? tonic;

  return { accidentals, name: tonic, signature };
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
  let sawLength = false;
  let tempo: number | null = null;
  let key = parseKey("C");
  let bodyRaw = "";
  let inBody = false;
  let firstVoice: string | null = null;

  for (const line of lines) {
    if (!line.trim()) {
      // In ABC an empty line ends the tune. It must not be mistaken for prose
      // that follows a complete tune.
      if (inBody) break;
      continue;
    }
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
        if (fraction) {
          defaultLength = fraction;
          sawLength = true;
        }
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
        const voice = value.split(/\s+/)[0] || "";
        if (!firstVoice) {
          firstVoice = voice;
          continue;
        }
        if (inBody && voice !== firstVoice) break;
        continue;
      }
      continue;
    }

    if (inBody) bodyRaw += ` ${withoutComment}`;
  }

  if (!inBody) {
    return { ok: false, error: "This ABC file has no K: (key) field." };
  }
  if (!sawLength) {
    const meterDecimal = meter[0] / meter[1];
    defaultLength = meterDecimal < 0.75 ? [1, 16] : [1, 8];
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
        const compound = meter[1] === 8 && meter[0] % 3 === 0;
        const occupied =
          count === 2
            ? 3
            : count === 3
              ? 2
              : count === 4
                ? 3
                : count === 6
                  ? 2
                  : count === 8
                    ? 3
                    : compound
                      ? 3
                      : 2;
        tupletRemaining = count;
        tupletScale = occupied / count;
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
      const rawBeats =
        token === "Z"
          ? length.multiplier * meterBeats
          : length.multiplier * defaultBeats;
      const beats = addBeats(rawBeats);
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
      keySignature: key.signature,
      warnings,
    },
  };
}
