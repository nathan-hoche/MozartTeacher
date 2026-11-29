import {
  MAX_IMPORTED_NOTES,
  type ImportedNote,
  type ImportMeter,
  type ImportWarning,
  type ParseResult,
} from "./types";

type MidiNote = {
  start: number;
  end: number;
  midi: number;
  channel: number;
};

type Track = {
  name: string;
  notes: MidiNote[];
};

class MidiReader {
  private view: DataView;
  offset = 0;

  constructor(buffer: ArrayBuffer) {
    this.view = new DataView(buffer);
  }

  get length(): number {
    return this.view.byteLength;
  }

  done(): boolean {
    return this.offset >= this.length;
  }

  u8(): number {
    return this.view.getUint8(this.offset++);
  }

  u16(): number {
    const value = this.view.getUint16(this.offset);
    this.offset += 2;
    return value;
  }

  u32(): number {
    const value = this.view.getUint32(this.offset);
    this.offset += 4;
    return value;
  }

  ascii(length: number): string {
    let value = "";
    for (let index = 0; index < length; index++) {
      value += String.fromCharCode(this.u8());
    }
    return value;
  }

  skip(length: number) {
    this.offset += length;
  }

  varLength(): number {
    let value = 0;
    for (let index = 0; index < 4; index++) {
      const byte = this.u8();
      value = (value << 7) | (byte & 0x7f);
      if ((byte & 0x80) === 0) break;
    }
    return value;
  }
}

function readTrack(reader: MidiReader, end: number): {
  notes: MidiNote[];
  name: string;
  tempo: number | null;
  meter: ImportMeter | null;
} {
  const notes: MidiNote[] = [];
  const open = new Map<string, { start: number; midi: number; channel: number }>();
  let name = "";
  let tempo: number | null = null;
  let meter: ImportMeter | null = null;
  let tick = 0;
  let runningStatus = 0;

  const closeNote = (channel: number, midi: number, at: number) => {
    const key = `${channel}:${midi}`;
    const note = open.get(key);
    if (!note) return;
    open.delete(key);
    if (at > note.start) {
      notes.push({ start: note.start, end: at, midi: note.midi, channel: note.channel });
    }
  };

  while (reader.offset < end && !reader.done()) {
    tick += reader.varLength();
    if (reader.offset >= end) break;

    let status = reader.u8();
    if (status < 0x80) {
      if (!runningStatus) break;
      reader.offset--;
      status = runningStatus;
    } else if (status < 0xf0) {
      runningStatus = status;
    }

    if (status === 0xff) {
      const type = reader.u8();
      const length = reader.varLength();
      const start = reader.offset;
      if (type === 0x03) {
        name = reader.ascii(length);
      } else if (type === 0x51 && length === 3) {
        const microseconds = (reader.u8() << 16) | (reader.u8() << 8) | reader.u8();
        if (microseconds > 0 && tempo === null) tempo = 60000000 / microseconds;
      } else if (type === 0x58 && length >= 2) {
        const numerator = reader.u8();
        const denominator = 2 ** reader.u8();
        if (numerator > 0 && denominator > 0) meter = [numerator, denominator];
      }
      reader.offset = start + length;
      if (type === 0x2f) break;
      continue;
    }

    if (status === 0xf0 || status === 0xf7) {
      reader.skip(reader.varLength());
      continue;
    }

    const command = status & 0xf0;
    const channel = status & 0x0f;

    if (command === 0x80 || command === 0x90) {
      const midi = reader.u8();
      const velocity = reader.u8();
      if (command === 0x90 && velocity > 0) {
        const key = `${channel}:${midi}`;
        if (open.has(key)) closeNote(channel, midi, tick);
        open.set(key, { start: tick, midi, channel });
      } else {
        closeNote(channel, midi, tick);
      }
      continue;
    }

    if (command === 0xa0) {
      reader.skip(2);
      continue;
    }
    if (command === 0xb0) {
      reader.skip(2);
      continue;
    }
    if (command === 0xc0 || command === 0xd0) {
      reader.skip(1);
      continue;
    }
    if (command === 0xe0) {
      reader.skip(2);
      continue;
    }

    // Unknown status: stop cleanly rather than reading garbage.
    break;
  }

  for (const note of open.values()) {
    if (tick > note.start) {
      notes.push({ start: note.start, end: tick, midi: note.midi, channel: note.channel });
    }
  }

  return { notes, name, tempo, meter };
}

/** A practical Standard MIDI File reader that extracts one melody line. */
export function parseMidi(buffer: ArrayBuffer): ParseResult {
  const reader = new MidiReader(buffer);
  if (reader.length < 14 || reader.ascii(4) !== "MThd") {
    return { ok: false, error: "This is not a Standard MIDI File." };
  }
  const headerLength = reader.u32();
  const headerEnd = reader.offset + headerLength;
  reader.u16(); // format
  const trackCount = reader.u16();
  const division = reader.u16();
  reader.offset = headerEnd;

  if (division & 0x8000) {
    return { ok: false, error: "SMPTE-timed MIDI files are not supported." };
  }
  if (!division) return { ok: false, error: "The MIDI file has no timing division." };

  const tracks: Track[] = [];
  let tempo: number | null = null;
  let meter: ImportMeter = [4, 4];
  let meterFound = false;

  for (let index = 0; index < trackCount && !reader.done(); index++) {
    if (reader.offset + 8 > reader.length) break;
    const id = reader.ascii(4);
    const length = reader.u32();
    const end = Math.min(reader.offset + length, reader.length);
    if (id !== "MTrk") {
      reader.offset = end;
      continue;
    }
    const track = readTrack(reader, end);
    reader.offset = end;
    tracks.push({ name: track.name, notes: track.notes });
    if (tempo === null && track.tempo !== null) tempo = track.tempo;
    if (!meterFound && track.meter) {
      meter = track.meter;
      meterFound = true;
    }
  }

  const melodic = tracks.filter((track) =>
    track.notes.some((note) => note.channel !== 9),
  );
  if (melodic.length === 0) {
    return { ok: false, error: "No pitched notes were found in this MIDI file." };
  }

  // Prefer the track whose notes sit highest on average: in a typical
  // multi-track file that is the melody, not the accompaniment.
  const scored = melodic.map((track) => {
    const notes = track.notes.filter((note) => note.channel !== 9);
    const average = notes.reduce((sum, note) => sum + note.midi, 0) / notes.length;
    return { track, average, notes };
  });
  scored.sort((a, b) => b.average - a.average || b.notes.length - a.notes.length);
  const chosen = scored[0];

  const notes = chosen.notes
    .slice()
    .sort((a, b) => a.start - b.start || b.midi - a.midi);

  const groups: { start: number; notes: MidiNote[] }[] = [];
  for (const note of notes) {
    const previous = groups[groups.length - 1];
    if (previous && previous.start === note.start) {
      previous.notes.push(note);
    } else {
      groups.push({ start: note.start, notes: [note] });
    }
  }

  const mono: ImportedNote[] = [];
  let polyphonic = false;
  for (let index = 0; index < groups.length; index++) {
    const group = groups[index];
    const nextStart = groups[index + 1]?.start ?? Math.max(...group.notes.map((note) => note.end));
    const end = Math.max(...group.notes.map((note) => note.end));
    const beats = Math.min(end - group.start, nextStart - group.start) / division;
    if (beats <= 0) continue;
    if (end - group.start > nextStart - group.start) polyphonic = true;
    const midis = [...new Set(group.notes.map((note) => note.midi))].sort((a, b) => a - b);
    mono.push({
      midi: midis[midis.length - 1],
      beats,
      ...(midis.length > 1 ? { midis } : {}),
    });
  }

  if (mono.length === 0) {
    return { ok: false, error: "The MIDI file contains no usable melody notes." };
  }
  if (mono.length > MAX_IMPORTED_NOTES) {
    return {
      ok: false,
      error: `This MIDI file has more than ${MAX_IMPORTED_NOTES} melody notes. Import a shorter excerpt.`,
    };
  }

  const warnings: ImportWarning[] = ["midiRests"];
  if (tracks.length > 1) {
    warnings.push("midiTrack");
  }
  if (polyphonic) warnings.push("midiOverlap");

  return {
    ok: true,
    score: {
      format: "midi",
      title: chosen.track.name,
      composer: "",
      bpm: Math.min(200, Math.max(40, Math.round(tempo ?? 120))),
      notes: mono,
      meter,
      clef: "treble",
      warnings,
    },
  };
}
