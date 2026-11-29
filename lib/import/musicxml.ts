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

const TYPE_BEATS: Record<string, number> = {
  breve: 8,
  whole: 4,
  half: 2,
  quarter: 1,
  eighth: 0.5,
  "16th": 0.25,
  "32nd": 0.125,
  "64th": 0.0625,
};

const FIFTHS_TO_MAJOR: Record<number, string> = {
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

type RawNote = {
  onset: number;
  midi: number;
  beats: number;
  staff: number;
  part: number;
  voice: string;
  tieStart: boolean;
  tieStop: boolean;
};

function decodeXml(value: string): string {
  return value
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&#(\d+);/g, (_, code: string) => String.fromCharCode(Number(code)));
}

function textOf(xml: string, tag: string): string {
  const match = new RegExp(`<${tag}\\b[^>]*>([\\s\\S]*?)</${tag}>`).exec(xml);
  return match ? decodeXml(match[1].replace(/<[^>]+>/g, "")).trim() : "";
}

function stripTags(xml: string): string {
  return decodeXml(xml.replace(/<[^>]+>/g, "")).trim();
}

function durationFromType(body: string): number {
  const type = textOf(body, "type");
  const base = TYPE_BEATS[type] ?? 1;
  const dots = (body.match(/<dot\s*\/>/g) ?? []).length;
  let beats = base * (2 - 1 / 2 ** dots);
  const timeMod = /<time-modification>[\s\S]*?<actual-notes>(\d+)<\/actual-notes>[\s\S]*?<normal-notes>(\d+)<\/normal-notes>/.exec(
    body,
  );
  if (timeMod) beats *= Number(timeMod[2]) / Number(timeMod[1]);
  return beats;
}

function pitchOf(body: string): number | null {
  const block = /<pitch>([\s\S]*?)<\/pitch>/.exec(body);
  if (!block) return null;
  const step = textOf(block[1], "step").toUpperCase();
  const octaveText = textOf(block[1], "octave");
  if (!octaveText) return null;
  const octave = Number(octaveText);
  const alter = Number(textOf(block[1], "alter") || 0);
  const base = LETTER_SEMITONE[step];
  if (base === undefined || !Number.isFinite(octave)) return null;
  return (octave + 1) * 12 + base + (Number.isFinite(alter) ? alter : 0);
}

function clefsFromAttributes(
  body: string,
  clefs: Map<string, "treble" | "bass">,
  partIndex: number,
) {
  const clefBlocks = [...body.matchAll(/<clef\b([^>]*)>([\s\S]*?)<\/clef>/g)];
  for (const [, attrs, inner] of clefBlocks) {
    const numberMatch = /number="(\d+)"/.exec(attrs);
    const staff = numberMatch ? Number(numberMatch[1]) : 1;
    const sign = textOf(inner, "sign").toUpperCase();
    if (sign === "F") clefs.set(`${partIndex}:${staff}`, "bass");
    else if (sign === "G") clefs.set(`${partIndex}:${staff}`, "treble");
  }
}

function groupToNotes(events: RawNote[]): ImportedNote[] {
  events.sort((a, b) => a.onset - b.onset || b.midi - a.midi);
  const groups: { onset: number; notes: RawNote[] }[] = [];
  for (const event of events) {
    const previous = groups[groups.length - 1];
    if (previous && Math.abs(previous.onset - event.onset) < 0.001) {
      previous.notes.push(event);
    } else {
      groups.push({ onset: event.onset, notes: [event] });
    }
  }

  const notes: ImportedNote[] = [];
  for (let index = 0; index < groups.length; index++) {
    const group = groups[index];
    const nextOnset = groups[index + 1]?.onset ?? group.onset + Math.max(...group.notes.map((n) => n.beats));
    const rawBeats = Math.max(...group.notes.map((n) => n.beats));
    let beats = Math.min(rawBeats, nextOnset - group.onset);
    if (!Number.isFinite(beats) || beats <= 0) beats = rawBeats;

    const midis = [...new Set(group.notes.map((note) => Math.round(note.midi)))].sort(
      (a, b) => a - b,
    );
    const previous = notes[notes.length - 1];
    const tied = group.notes.some((note) => note.tieStop);
    const previousMidis = previous
      ? previous.midis && previous.midis.length > 0
        ? previous.midis
        : [previous.midi]
      : [];
    if (
      previous &&
      tied &&
      previousMidis.length === midis.length &&
      previousMidis.every((value, index) => value === midis[index])
    ) {
      previous.beats += beats;
      continue;
    }
    notes.push({
      midi: midis[midis.length - 1],
      beats,
      ...(midis.length > 1 ? { midis } : {}),
    });
  }
  return notes;
}

/**
 * Parse a MusicXML score into a right-hand line and an optional left-hand line.
 * Chords are preserved as `midis`; simultaneous voices in one staff are folded
 * into chords. This is a two-hand model, not a full engraving parser.
 */
export function parseMusicXml(source: string): ParseResult {
  const xml = source.replace(/^\uFEFF/, "");
  if (!/<score-(partwise|timewise)/.test(xml)) {
    return { ok: false, error: "This does not look like a MusicXML score." };
  }

  const title =
    stripTags(/<work-title>([\s\S]*?)<\/work-title>/.exec(xml)?.[1] ?? "") ||
    stripTags(/<movement-title>([\s\S]*?)<\/movement-title>/.exec(xml)?.[1] ?? "") ||
    stripTags(/<credit-words[^>]*>([\s\S]*?)<\/credit-words>/.exec(xml)?.[1] ?? "");
  const composer = stripTags(
    /<creator[^>]*type="composer"[^>]*>([\s\S]*?)<\/creator>/.exec(xml)?.[1] ?? "",
  );

  const tempoMatch =
    /<sound\b[^>]*tempo="([\d.]+)"/.exec(xml) ??
    /<per-minute>([\d.]+)<\/per-minute>/.exec(xml);
  const bpm = tempoMatch ? Number(tempoMatch[1]) : 100;

  const partMatches = [...xml.matchAll(/<part\b[^>]*>([\s\S]*?)<\/part>/g)];
  const parts = partMatches.length > 0 ? partMatches.map((match) => match[1]) : [xml];

  const events: RawNote[] = [];
  const clefs = new Map<string, "treble" | "bass">();
  let meter: ImportMeter = [4, 4];
  let keySignature: string | undefined;
  let sawRest = false;

  parts.forEach((part, partIndex) => {
    let divisions = 1;
    let measureStart = 0;
    const measures = [...part.matchAll(/<measure\b[^>]*>([\s\S]*?)<\/measure>/g)];

    for (const measureMatch of measures) {
      const measure = measureMatch[1];
      let cursor = measureStart;
      // A measure can contain <backup>; the next measure starts after the
      // furthest point reached, not after the last (rewound) cursor.
      let measureEnd = measureStart;
      const lastOnset = new Map<string, number>();

      const tokens = [
        ...measure.matchAll(/<(note|backup|forward|attributes)\b[^>]*>([\s\S]*?)<\/\1>/g),
      ];

      for (const token of tokens) {
        const kind = token[1];
        const body = token[2];

        if (kind === "attributes") {
          const nextDivisions = Number(textOf(body, "divisions"));
          if (Number.isFinite(nextDivisions) && nextDivisions > 0) divisions = nextDivisions;
          const beats = Number(textOf(body, "beats").split("+")[0]);
          const beatType = Number(textOf(body, "beat-type"));
          if (beats > 0 && beatType > 0) meter = [beats, beatType];
          const fifthsText = textOf(body, "fifths");
          const fifths = Number(fifthsText);
          if (fifthsText && Number.isFinite(fifths)) {
            keySignature = FIFTHS_TO_MAJOR[fifths];
          }
          clefsFromAttributes(body, clefs, partIndex);
          continue;
        }

        if (kind === "backup" || kind === "forward") {
          const raw = Number(textOf(body, "duration"));
          const beats = Number.isFinite(raw) ? raw / divisions : 0;
          cursor += kind === "forward" ? beats : -beats;
          if (cursor < measureStart) cursor = measureStart;
          measureEnd = Math.max(measureEnd, cursor);
          continue;
        }

        const staffText = textOf(body, "staff");
        const staff = staffText ? Number(staffText) : 1;
        const voice = textOf(body, "voice") || "1";
        const isGrace = /<grace\b/.test(body);
        const isChord = /<chord\s*\/>/.test(body);
        const isRest = /<rest\b/.test(body);
        const rawDuration = Number(textOf(body, "duration"));
        const beats =
          Number.isFinite(rawDuration) && rawDuration > 0
            ? rawDuration / divisions
            : durationFromType(body);
        const voiceKey = `${staff}:${voice}`;
        const onset = isChord ? (lastOnset.get(voiceKey) ?? cursor) : cursor;

        if (isGrace) continue;

        if (isRest) {
          sawRest = true;
          if (!isChord) cursor += beats;
          measureEnd = Math.max(measureEnd, cursor);
          lastOnset.set(voiceKey, onset);
          continue;
        }

        const midi = pitchOf(body);
        if (midi === null) {
          // Unpitched/percussion notes still occupy time in the bar.
          if (!isChord) cursor += beats;
          measureEnd = Math.max(measureEnd, cursor);
          continue;
        }
        const tieStart =
          /<tie\b[^>]*type="start"/.test(body) ||
          /<tied\b[^>]*type="start"/.test(body);
        const tieStop =
          /<tie\b[^>]*type="(?:stop|continue)"/.test(body) ||
          /<tied\b[^>]*type="(?:stop|continue)"/.test(body);

        events.push({ onset, midi, beats, staff, part: partIndex, voice, tieStart, tieStop });
        if (!isChord) cursor += beats;
        measureEnd = Math.max(measureEnd, cursor);
        lastOnset.set(voiceKey, onset);
      }

      measureStart = measureEnd;
    }
  });

  if (events.length === 0) {
    return { ok: false, error: "No notes were found in this MusicXML score." };
  }

  const hasSecondStaff = events.some((event) => event.staff >= 2);
  let rightEvents = events;
  let leftEvents: RawNote[] = [];

  if (hasSecondStaff) {
    rightEvents = events.filter((event) => event.staff < 2);
    leftEvents = events.filter((event) => event.staff >= 2);
  } else if (parts.length > 1) {
    rightEvents = events.filter((event) => event.part === 0);
    leftEvents = events.filter((event) => event.part > 0);
  }

  // A click/percussion/tacet first part should not hide a full second part.
  if (rightEvents.length === 0 && leftEvents.length > 0) {
    rightEvents = leftEvents;
    leftEvents = [];
  }

  const rightPart = rightEvents[0]?.part ?? 0;
  const rightClef = clefs.get(`${rightPart}:1`) ?? "treble";
  const notes = groupToNotes(rightEvents);
  const left = leftEvents.length > 0 ? groupToNotes(leftEvents) : undefined;

  const totalNotes = notes.length + (left?.length ?? 0);
  if (totalNotes > MAX_IMPORTED_NOTES) {
    return {
      ok: false,
      error: `This score has more than ${MAX_IMPORTED_NOTES} melody notes. Import a shorter excerpt.`,
    };
  }

  const warnings: ImportWarning[] = [];
  if (sawRest) warnings.push("musicxmlRests");
  if ([...notes, ...(left ?? [])].some((note) => note.midis && note.midis.length > 1)) {
    warnings.push("musicxmlChords");
  }
  if (left && left.length > 0) warnings.push("musicxmlParts");

  return {
    ok: true,
    score: {
      format: "musicxml",
      title,
      composer,
      bpm: Math.min(200, Math.max(40, Number.isFinite(bpm) ? bpm : 100)),
      notes,
      left,
      meter,
      clef: rightClef,
      keySignature,
      warnings,
    },
  };
}
