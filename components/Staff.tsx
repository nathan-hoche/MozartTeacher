"use client";

import { useEffect, useRef } from "react";
import {
  Accidental,
  Annotation,
  Articulation,
  Barline,
  BarlineType,
  Curve,
  Dot,
  Formatter,
  GhostNote,
  Modifier,
  Ornament,
  PedalMarking,
  Renderer,
  Repetition,
  Stave,
  StaveNote,
  StaveTie,
  Tuplet,
  Voice,
} from "vexflow/bravura";
import { keyUsesFlats, midiToVexKey, type Clef } from "@/lib/music";

type Rest = { after: number; beats: number };
type Dynamic = { index: number; mark: string };
type ArticulationMark = "staccato" | "accent" | "tenuto";
type ArticulationSpec = { index: number; mark: ArticulationMark };
type OrnamentMark = "tr" | "mordent" | "mordentInverted" | "turn";
type TupletSpec = { from: number; to: number; numNotes: number; notesOccupied: number };
type TextSpec = { index: number; text: string; position?: "above" | "below" };

type Props = {
  notes: number[];
  clef?: Clef;
  /** pixel height of the drawing area */
  height?: number;
  /** index of a note to draw in brass */
  highlight?: number;
  /** letter labels printed under each note */
  names?: string[];
  caption?: string;
  /** cap the horizontal step between notes (px); keeps short systems from stretching */
  maxNoteWidth?: number;
  /** length of each note in beats (4 = whole note); omit for straight quarter notes */
  durations?: number[];
  /** chord tones aligned with notes; a single-element array is a normal note */
  chords?: number[][];
  /** key signature, e.g. "G", "D", "F", "Am". */
  keySignature?: string;
  /** time signature, e.g. "4/4", "3/4", "6/8". */
  timeSignature?: string;
  /** rests inserted after a note index; use -1 for a rest before the first note. */
  rests?: Rest[];
  /** tie pairs, as note indexes. */
  ties?: [number, number][];
  /** slur pairs, as note indexes. */
  slurs?: [number, number][];
  /** dynamic marks attached below a note. */
  dynamics?: Dynamic[];
  /** articulation marks attached to a note. */
  articulations?: ArticulationSpec[];
  /** ornaments attached to a note. */
  ornaments?: { index: number; mark: OrnamentMark }[];
  /** piano fingerings attached above a note. */
  fingerings?: { index: number; finger: string }[];
  /** free text above/below a note: 8va, tempo, expression. */
  texts?: TextSpec[];
  /** tuplet brackets, by note index range. */
  tuplets?: TupletSpec[];
  /** sustain pedal marking across the notes. */
  pedal?: boolean;
  /** coda/segno symbols at the right of the stave. */
  coda?: boolean;
  segno?: boolean;
  /** draw a barline every N quarter-note beats. */
  beatsPerBar?: number;
  /** repeat barlines at the start/end of the stave. */
  repeat?: "start" | "end" | "both";
  className?: string;
};

/** Beats -> VexFlow duration. Values are the simplified ones used by the songbook. */
function durationFor(beats: number): { duration: string; dotted: boolean } {
  if (beats >= 4) return { duration: "w", dotted: false };
  if (beats >= 3) return { duration: "h", dotted: true };
  if (beats >= 2) return { duration: "h", dotted: false };
  if (beats >= 1.5) return { duration: "q", dotted: true };
  if (beats >= 1) return { duration: "q", dotted: false };
  if (beats >= 0.75) return { duration: "8", dotted: true };
  return { duration: "8", dotted: false };
}

const ARTICULATION_CODE: Record<ArticulationMark, string> = {
  staccato: "a.",
  accent: "a>",
  tenuto: "a-",
};

function usesFlats(keySignature?: string): boolean {
  return keyUsesFlats(keySignature);
}

export function Staff({
  notes,
  clef = "treble",
  height = 155,
  highlight,
  names,
  caption,
  maxNoteWidth,
  durations,
  chords,
  keySignature,
  timeSignature,
  rests = [],
  ties = [],
  slurs = [],
  dynamics = [],
  articulations = [],
  ornaments = [],
  fingerings = [],
  texts = [],
  tuplets = [],
  pedal = false,
  coda = false,
  segno = false,
  beatsPerBar,
  repeat,
  className = "",
}: Props) {
  const host = useRef<HTMLDivElement>(null);
  const key = notes.join(",");
  const namesKey = names?.join(",") ?? "";
  const durationsKey = durations?.join(",") ?? "";
  const chordsKey = JSON.stringify(chords ?? []);
  const restsKey = JSON.stringify(rests);
  const tiesKey = JSON.stringify(ties);
  const slursKey = JSON.stringify(slurs);
  const dynamicsKey = JSON.stringify(dynamics);
  const articulationsKey = JSON.stringify(articulations);
  const ornamentsKey = JSON.stringify(ornaments);
  const fingeringsKey = JSON.stringify(fingerings);
  const textsKey = JSON.stringify(texts);
  const tupletsKey = JSON.stringify(tuplets);

  useEffect(() => {
    const element = host.current;
    if (!element) return;
    let frame = 0;
    const noteList = key ? key.split(",").map(Number) : [];
    const nameList = namesKey ? namesKey.split(",") : undefined;
    const durationList = durationsKey ? durationsKey.split(",").map(Number) : undefined;
    const chordList = JSON.parse(chordsKey) as number[][];
    const restList = JSON.parse(restsKey) as Rest[];
    const tieList = JSON.parse(tiesKey) as [number, number][];
    const slurList = JSON.parse(slursKey) as [number, number][];
    const dynamicList = JSON.parse(dynamicsKey) as Dynamic[];
    const articulationList = JSON.parse(articulationsKey) as ArticulationSpec[];
    const ornamentList = JSON.parse(ornamentsKey) as { index: number; mark: OrnamentMark }[];
    const fingeringList = JSON.parse(fingeringsKey) as { index: number; finger: string }[];
    const textList = JSON.parse(textsKey) as TextSpec[];
    const tupletList = JSON.parse(tupletsKey) as TupletSpec[];
    const flatSpelling = usesFlats(keySignature);

    const draw = () => {
      // Cap the drawing width so a single note doesn't stretch across a huge card.
      const width = Math.min(880, Math.max(300, Math.round(element.clientWidth)));
      element.innerHTML = "";

      const renderer = new Renderer(element, Renderer.Backends.SVG);
      renderer.resize(width, height);
      const context = renderer.getContext();
      context.setFillStyle("#e9e3d8");
      context.setStrokeStyle("#aab2bb");
      context.setLineWidth(1.15);

      const stave = new Stave(10, 14, width - 20);
      stave.addClef(clef);
      if (keySignature) stave.addKeySignature(keySignature);
      if (timeSignature) stave.addTimeSignature(timeSignature);
      if (repeat === "start") stave.setBegBarType(BarlineType.REPEAT_BEGIN);
      if (repeat === "both") stave.setBegBarType(BarlineType.REPEAT_BEGIN);
      if (repeat === "end" || repeat === "both") {
        stave.setEndBarType(BarlineType.REPEAT_END);
      }
      if (coda) stave.setRepetitionType(Repetition.type.CODA_RIGHT, 12);
      if (segno) stave.setRepetitionType(Repetition.type.SEGNO_RIGHT, 12);
      stave.setContext(context).draw();

      const tickables: (StaveNote | GhostNote)[] = [];
      const noteRefs: StaveNote[] = [];
      // A single note looks stranded on the left; a ghost half-note pushes it
      // to roughly the middle of the bar, which also reads better as a prompt.
      if (noteList.length === 1 && restList.length === 0) {
        tickables.push(new GhostNote("h"));
      }

      const restsBefore = new Map<number, Rest[]>();
      const restsAfter = new Map<number, Rest[]>();
      restList.forEach((rest) => {
        const map = rest.after < 0 ? restsBefore : restsAfter;
        const bucket = map.get(rest.after) ?? [];
        bucket.push(rest);
        map.set(rest.after, bucket);
      });

      const addRest = (rest: Rest) => {
        const { duration, dotted } = durationFor(rest.beats);
        const note = new StaveNote({
          keys: ["b/4"],
          duration: `${duration}r`,
          clef,
          autoStem: false,
        });
        if (dotted) Dot.buildAndAttach([note], { all: true });
        tickables.push(note);
      };

      (restsBefore.get(-1) ?? []).forEach(addRest);

      noteList.forEach((midi, index) => {
        const beats = durationList?.[index] ?? 1;
        const { duration, dotted } = durationFor(beats);
        const chord = chordList?.[index];
        const keys =
          chord && chord.length > 1
            ? chord.map((tone) => midiToVexKey(tone, flatSpelling))
            : [midiToVexKey(midi, flatSpelling)];
        const note = new StaveNote({
          keys,
          duration,
          clef,
          autoStem: true,
        });

        if (dotted) Dot.buildAndAttach([note], { all: true });

        if (index === highlight) {
          note.setStyle({ fillStyle: "#e6b566", strokeStyle: "#e6b566" });
        }
        const label = nameList?.[index];
        if (label) {
          const annotation = new Annotation(label)
            .setVerticalJustification(Annotation.VerticalJustify.BOTTOM)
            .setFont("Arial", 13, "normal")
            .setStyle({ fillStyle: "#98a0a9" });
          note.addModifier(annotation, 0);
        }

        dynamicList
          .filter((entry) => entry.index === index)
          .forEach((entry) => {
            const mark = new Annotation(entry.mark)
              .setVerticalJustification(Annotation.VerticalJustify.BOTTOM)
              .setFont("Arial", 14, "bold italic")
              .setStyle({ fillStyle: "#e6b566" });
            note.addModifier(mark, 0);
          });

        articulationList
          .filter((entry) => entry.index === index)
          .forEach((entry) => {
            const art = new Articulation(ARTICULATION_CODE[entry.mark]).setPosition(
              Modifier.Position.ABOVE,
            );
            note.addModifier(art, 0);
          });

        ornamentList
          .filter((entry) => entry.index === index)
          .forEach((entry) => {
            const ornament = new Ornament(entry.mark).setPosition(Modifier.Position.ABOVE);
            note.addModifier(ornament, 0);
          });

        fingeringList
          .filter((entry) => entry.index === index)
          .forEach((entry) => {
            const fingering = new Annotation(entry.finger)
              .setVerticalJustification(Annotation.VerticalJustify.TOP)
              .setFont("Arial", 11, "normal")
              .setStyle({ fillStyle: "#98a0a9" });
            note.addModifier(fingering, 0);
          });

        textList
          .filter((entry) => entry.index === index)
          .forEach((entry) => {
            const text = new Annotation(entry.text)
              .setVerticalJustification(
                entry.position === "below"
                  ? Annotation.VerticalJustify.BOTTOM
                  : Annotation.VerticalJustify.TOP,
              )
              .setFont("Arial", 11, "italic")
              .setStyle({ fillStyle: "#e6b566" });
            note.addModifier(text, 0);
          });

        tickables.push(note);
        noteRefs.push(note);

        (restsAfter.get(index) ?? []).forEach(addRest);
      });

      const totalBeats =
        (durationList ? durationList.reduce((sum, beats) => sum + beats, 0) : tickables.length) +
        restList.reduce((sum, rest) => sum + rest.beats, 0);
      const voice = new Voice({ numBeats: Math.max(4, Math.ceil(totalBeats)), beatValue: 4 });
      voice.setMode(Voice.Mode.SOFT);
      voice.addTickables(tickables);

      // Always resolve accidentals, even without a written key signature:
      // VexFlow otherwise draws F♯/B♭ as a bare note head.
      Accidental.applyAccidentals([voice], keySignature ?? "C");

      const available = width - (noteList.length === 1 ? 190 : 130);
      const justified = maxNoteWidth
        ? Math.min(available, Math.max(1, noteList.length) * maxNoteWidth)
        : available;
      new Formatter()
        .joinVoices([voice])
        .format([voice], Math.max(140, justified));
      voice.draw(context, stave);

      tieList.forEach(([from, to]) => {
        const firstNote = noteRefs[from];
        const lastNote = noteRefs[to];
        if (!firstNote || !lastNote) return;
        new StaveTie({ firstNote, lastNote })
          .setContext(context)
          .draw();
      });

      slurList.forEach(([from, to]) => {
        const firstNote = noteRefs[from];
        const lastNote = noteRefs[to];
        if (!firstNote || !lastNote) return;
        new Curve(firstNote, lastNote, { thickness: 1.6 })
          .setContext(context)
          .draw();
      });

      tupletList.forEach((entry) => {
        const notes = noteRefs.slice(entry.from, entry.to + 1);
        if (notes.length < 2) return;
        new Tuplet(notes, {
          numNotes: entry.numNotes,
          notesOccupied: entry.notesOccupied,
          bracketed: true,
        })
          .setContext(context)
          .draw();
      });

      if (pedal && noteRefs.length > 0) {
        PedalMarking.createSustain(noteRefs).setContext(context).draw();
      }

      if (beatsPerBar && beatsPerBar > 0 && noteRefs.length > 1) {
        let elapsed = 0;
        noteList.forEach((_, index) => {
          const duration = durationList?.[index] ?? 1;
          const before = Math.floor((elapsed + 1e-6) / beatsPerBar);
          elapsed += duration;
          const after = Math.floor((elapsed + 1e-6) / beatsPerBar);
          if (after > before && index < noteList.length - 1) {
            const note = noteRefs[index];
            if (!note) return;
            const x = note.getAbsoluteX() + note.getBoundingBox().getW() + 10;
            new Barline(BarlineType.SINGLE)
              .setStave(stave)
              .setX(x)
              .setContext(context)
              .draw();
          }
        });
      }
    };

    draw();
    const observer = new ResizeObserver(() => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(draw);
    });
    observer.observe(element);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [
    key,
    clef,
    height,
    highlight,
    namesKey,
    maxNoteWidth,
    durationsKey,
    chordsKey,
    keySignature,
    timeSignature,
    restsKey,
    tiesKey,
    slursKey,
    dynamicsKey,
    articulationsKey,
    ornamentsKey,
    fingeringsKey,
    textsKey,
    tupletsKey,
    pedal,
    coda,
    segno,
    beatsPerBar,
    repeat,
  ]);

  return (
    <figure className={className}>
      <div
        ref={host}
        className="flex w-full justify-center overflow-hidden"
        style={{ minHeight: height }}
        aria-hidden="true"
      />
      {caption ? (
        <figcaption className="mt-1 text-center text-xs text-muted">{caption}</figcaption>
      ) : null}
    </figure>
  );
}
