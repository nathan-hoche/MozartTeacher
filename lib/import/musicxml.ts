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

type RawNote = {
  onset: number;
  midi: number;
  beats: number;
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
  const octave = Number(textOf(block[1], "octave"));
  const alter = Number(textOf(block[1], "alter") || 0);
  const base = LETTER_SEMITONE[step];
  if (base === undefined || !Number.isFinite(octave)) return null;
  return (octave + 1) * 12 + base + (Number.isFinite(alter) ? alter : 0);
}

/**
 * Parse a MusicXML score into one monophonic melody.
 * All parts are read and, where several notes start together, the highest is
 * kept. That is the usual right-hand melody in a piano score.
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
  let meter: ImportMeter = [4, 4];
  let clef: "treble" | "bass" = "treble";
  let polyphonic = false;

  for (const part of parts) {
    let divisions = 1;
    let measureStart = 0;
    const measures = [...part.matchAll(/<measure\b[^>]*>([\s\S]*?)<\/measure>/g)];

    for (const measureMatch of measures) {
      const measure = measureMatch[1];
      let cursor = measureStart;
      let lastOnset = measureStart;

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
          const sign = textOf(body, "sign").toUpperCase();
          if (sign === "F") clef = "bass";
          else if (sign === "G") clef = "treble";
          continue;
        }

        if (kind === "backup" || kind === "forward") {
          const raw = Number(textOf(body, "duration"));
          const beats = Number.isFinite(raw) ? raw / divisions : 0;
          cursor += kind === "forward" ? beats : -beats;
          if (cursor < measureStart) cursor = measureStart;
          continue;
        }

        const isGrace = /<grace\b/.test(body);
        const isChord = /<chord\s*\/>/.test(body);
        const isRest = /<rest\b/.test(body);
        const rawDuration = Number(textOf(body, "duration"));
        const beats =
          Number.isFinite(rawDuration) && rawDuration > 0
            ? rawDuration / divisions
            : durationFromType(body);
        const onset = isChord ? lastOnset : cursor;

        if (isGrace) continue;

        if (isRest) {
          if (!isChord) cursor += beats;
          lastOnset = onset;
          continue;
        }

        const midi = pitchOf(body);
        if (midi === null) continue;
        const tieStart =
          /<tie\b[^>]*type="start"/.test(body) ||
          /<tied\b[^>]*type="start"/.test(body);
        const tieStop =
          /<tie\b[^>]*type="stop"/.test(body) ||
          /<tied\b[^>]*type="stop"/.test(body);

        events.push({ onset, midi, beats, tieStart, tieStop });
        if (!isChord) cursor += beats;
        lastOnset = onset;
      }

      measureStart = Math.max(cursor, measureStart);
    }
  }

  if (events.length === 0) {
    return { ok: false, error: "No notes were found in this MusicXML score." };
  }

  events.sort((a, b) => a.onset - b.onset || b.midi - a.midi);

  const groups: { onset: number; note: RawNote }[] = [];
  for (const event of events) {
    const previous = groups[groups.length - 1];
    if (previous && Math.abs(previous.onset - event.onset) < 0.001) {
      polyphonic = true;
      if (event.midi > previous.note.midi) previous.note = event;
    } else {
      groups.push({ onset: event.onset, note: event });
    }
  }

  const notes: ImportedNote[] = [];
  for (let index = 0; index < groups.length; index++) {
    const current = groups[index].note;
    const nextOnset = groups[index + 1]?.onset ?? current.onset + current.beats;
    let beats = Math.min(current.beats, nextOnset - current.onset);
    if (!Number.isFinite(beats) || beats <= 0) beats = current.beats;

    const previous = notes[notes.length - 1];
    if (
      previous &&
      previous.midi === Math.round(current.midi) &&
      (current.tieStop || groups[index - 1]?.note.tieStart)
    ) {
      previous.beats += beats;
    } else {
      notes.push({ midi: Math.round(current.midi), beats });
    }
  }

  if (notes.length > MAX_IMPORTED_NOTES) {
    return {
      ok: false,
      error: `This score has more than ${MAX_IMPORTED_NOTES} melody notes. Import a shorter excerpt.`,
    };
  }

  const warnings: ImportWarning[] = ["musicxmlRests"];
  if (polyphonic) warnings.push("musicxmlChords");
  if (parts.length > 1) warnings.push("musicxmlParts");

  return {
    ok: true,
    score: {
      format: "musicxml",
      title,
      composer,
      bpm: Math.min(200, Math.max(40, Number.isFinite(bpm) ? bpm : 100)),
      notes,
      meter,
      clef,
      warnings,
    },
  };
}
