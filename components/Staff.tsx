"use client";

import { useEffect, useRef } from "react";
import {
  Annotation,
  Dot,
  Formatter,
  GhostNote,
  Renderer,
  Stave,
  StaveNote,
  Voice,
} from "vexflow/bravura";
import { midiToVexKey, type Clef } from "@/lib/music";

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

export function Staff({
  notes,
  clef = "treble",
  height = 155,
  highlight,
  names,
  caption,
  maxNoteWidth,
  durations,
  className = "",
}: Props) {
  const host = useRef<HTMLDivElement>(null);
  const key = notes.join(",");
  const namesKey = names?.join(",") ?? "";
  const durationsKey = durations?.join(",") ?? "";

  useEffect(() => {
    const element = host.current;
    if (!element) return;
    let frame = 0;
    const noteList = key ? key.split(",").map(Number) : [];
    const nameList = namesKey ? namesKey.split(",") : undefined;
    const durationList = durationsKey ? durationsKey.split(",").map(Number) : undefined;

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
      stave.setContext(context).draw();

      const tickables: (StaveNote | GhostNote)[] = [];
      // A single note looks stranded on the left; a ghost half-note pushes it
      // to roughly the middle of the bar, which also reads better as a prompt.
      if (noteList.length === 1) tickables.push(new GhostNote("h"));

      noteList.forEach((midi, index) => {
        const beats = durationList?.[index] ?? 1;
        const { duration, dotted } = durationFor(beats);
        const note = new StaveNote({
          keys: [midiToVexKey(midi)],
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
        tickables.push(note);
      });

      const totalBeats = durationList
        ? durationList.reduce((sum, beats) => sum + beats, 0)
        : tickables.length;
      const voice = new Voice({ numBeats: Math.max(4, Math.ceil(totalBeats)), beatValue: 4 });
      voice.setMode(Voice.Mode.SOFT);
      voice.addTickables(tickables);
      const available = width - (noteList.length === 1 ? 190 : 130);
      const justified = maxNoteWidth
        ? Math.min(available, Math.max(1, noteList.length) * maxNoteWidth)
        : available;
      new Formatter()
        .joinVoices([voice])
        .format([voice], Math.max(140, justified));
      voice.draw(context, stave);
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
  }, [key, clef, height, highlight, namesKey, maxNoteWidth, durationsKey]);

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
