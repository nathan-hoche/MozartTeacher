"use client";

import { useMemo, useState } from "react";
import { ReadingDrill } from "@/components/ReadingDrill";
import { whiteKeysBetween } from "@/lib/music";

const PRESETS = [
  {
    id: "treble-octave",
    label: "Treble · C4–C5",
    note: "the beginner range",
    clef: "treble" as const,
    pool: whiteKeysBetween(60, 72),
  },
  {
    id: "treble-lines",
    label: "Treble · lines",
    note: "E G B D F",
    clef: "treble" as const,
    pool: [64, 67, 71, 74, 77],
  },
  {
    id: "treble-spaces",
    label: "Treble · spaces",
    note: "F A C E",
    clef: "treble" as const,
    pool: [65, 69, 72, 76],
  },
  {
    id: "bass-octave",
    label: "Bass · C3–C4",
    note: "left-hand range",
    clef: "bass" as const,
    pool: whiteKeysBetween(48, 60),
  },
  {
    id: "bass-lines",
    label: "Bass · lines",
    note: "G B D F A",
    clef: "bass" as const,
    pool: [43, 47, 50, 53, 57],
  },
];

export default function ReadingPage() {
  const [presetId, setPresetId] = useState(PRESETS[0].id);
  const [exactOctave, setExactOctave] = useState(true);
  const [length, setLength] = useState(10);

  const preset = PRESETS.find((item) => item.id === presetId) ?? PRESETS[0];

  const config = useMemo(
    () => ({
      mode: "staff" as const,
      clef: preset.clef,
      pool: preset.pool,
      matchOctave: exactOctave,
      length,
      prompt: "Which note is this?",
    }),
    [preset, exactOctave, length],
  );

  return (
    <div className="space-y-8">
      <header>
        <p className="text-[11px] uppercase tracking-[0.2em] text-brass">Practice</p>
        <h1 className="display mt-2 text-4xl text-ivory sm:text-5xl">Read notes, not shapes</h1>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted">
          Notes appear one at a time. Play each one on your piano and the app tells you what it
          heard. It quietly tracks which notes you miss or hesitate on, and brings those back more
          often.
        </p>
      </header>

      <div className="card space-y-5 p-5 sm:p-6">
        <div>
          <p className="mb-2 text-[11px] uppercase tracking-[0.14em] text-muted">Range</p>
          <div className="flex flex-wrap gap-2">
            {PRESETS.map((item) => {
              const active = item.id === presetId;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setPresetId(item.id)}
                  className={`rounded-lg border px-3 py-2 text-left text-xs transition-colors ${
                    active
                      ? "border-brass/60 bg-brass/10 text-ivory"
                      : "border-line text-muted hover:border-line-strong hover:text-ivory"
                  }`}
                >
                  <span className="block">{item.label}</span>
                  <span className="mt-0.5 block text-[10px] text-muted">{item.note}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-6 border-t border-line pt-4">
          <label className="flex cursor-pointer items-center gap-2 text-xs text-muted">
            <input
              type="checkbox"
              checked={exactOctave}
              onChange={(event) => setExactOctave(event.target.checked)}
              className="h-4 w-4 accent-[#e6b566]"
            />
            Require the exact octave
          </label>

          <div className="flex items-center gap-2 text-xs text-muted">
            <span>Round length</span>
            {[10, 20].map((value) => (
              <button
                key={value}
                type="button"
                onClick={() => setLength(value)}
                className={`rounded-md border px-2 py-1 font-mono transition-colors ${
                  length === value
                    ? "border-brass/60 text-brass"
                    : "border-line text-muted hover:text-ivory"
                }`}
              >
                {value}
              </button>
            ))}
          </div>
        </div>
      </div>

      <ReadingDrill
        key={`${presetId}-${exactOctave}-${length}`}
        config={config}
        sessionId="free-reading"
      />
    </div>
  );
}
