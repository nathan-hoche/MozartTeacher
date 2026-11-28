"use client";

import { useState } from "react";
import { Metronome } from "@/components/Metronome";
import { PlayAlong } from "@/components/PlayAlong";
import { PIECES, pieceBySlug } from "@/lib/curriculum";

export default function PlayPage() {
  const [slug, setSlug] = useState(PIECES[0].slug);
  const piece = pieceBySlug(slug) ?? PIECES[0];

  return (
    <div className="space-y-8">
      <header>
        <p className="text-[11px] uppercase tracking-[0.2em] text-brass">Repertoire</p>
        <h1 className="display mt-2 text-4xl text-ivory sm:text-5xl">Play a real piece</h1>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted">
          In wait mode the music stops at every note until you play it. Nothing runs away from you,
          so you can hunt for the key, read the staff, and keep the shape of the melody in your ear.
        </p>
      </header>

      <div className="flex flex-wrap gap-2">
        {PIECES.map((item) => {
          const active = item.slug === slug;
          return (
            <button
              key={item.slug}
              type="button"
              onClick={() => setSlug(item.slug)}
              className={`rounded-lg border px-4 py-2.5 text-left text-xs transition-colors ${
                active
                  ? "border-brass/60 bg-brass/10 text-ivory"
                  : "border-line text-muted hover:border-line-strong hover:text-ivory"
              }`}
            >
              <span className="block text-sm">{item.title}</span>
              <span className="mt-0.5 block text-[10px] text-muted">{item.composer}</span>
            </button>
          );
        })}
      </div>

      <PlayAlong key={piece.slug} piece={piece} />

      <div className="space-y-3 border-t border-line pt-8">
        <div>
          <h2 className="display text-xl text-ivory">Then add the pulse</h2>
          <p className="mt-1 max-w-2xl text-sm text-muted">
            Once the notes are under your fingers, play them with the metronome — one note per
            click to start, then two clicks per note, then the real rhythm.
          </p>
        </div>
        <Metronome initialBpm={piece.bpm > 120 ? 80 : piece.bpm} />
      </div>
    </div>
  );
}
