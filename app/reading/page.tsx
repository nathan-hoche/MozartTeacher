"use client";

import { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { ReadingDrill } from "@/components/ReadingDrill";
import { useNoteFormat } from "@/components/NoteFormatProvider";
import { whiteKeysBetween, type Clef } from "@/lib/music";
import { formatPitchClasses, formatRange } from "@/lib/notes";

type Preset = {
  id: string;
  label: string;
  note: string;
  clef: Clef;
  pool: number[];
  /** How the pool is summarised under the preset name. */
  display: "range" | "names";
};

const PRESETS: Preset[] = [
  {
    id: "treble-octave",
    label: "trebleOctave",
    note: "trebleOctaveNote",
    clef: "treble",
    pool: whiteKeysBetween(60, 72),
    display: "range",
  },
  {
    id: "treble-lines",
    label: "trebleLines",
    note: "trebleLinesNote",
    clef: "treble",
    pool: [64, 67, 71, 74, 77],
    display: "names",
  },
  {
    id: "treble-spaces",
    label: "trebleSpaces",
    note: "trebleSpacesNote",
    clef: "treble",
    pool: [65, 69, 72, 76],
    display: "names",
  },
  {
    id: "bass-octave",
    label: "bassOctave",
    note: "bassOctaveNote",
    clef: "bass",
    pool: whiteKeysBetween(48, 60),
    display: "range",
  },
  {
    id: "bass-lines",
    label: "bassLines",
    note: "bassLinesNote",
    clef: "bass",
    pool: [43, 47, 50, 53, 57],
    display: "names",
  },
];

export default function ReadingPage() {
  const { t } = useTranslation();
  const format = useNoteFormat();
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
    }),
    [preset, exactOctave, length],
  );

  const presetDetail = (item: Preset) => {
    const notes =
      item.display === "range"
        ? formatRange(item.pool[0], item.pool[item.pool.length - 1], format)
        : formatPitchClasses(item.pool, format);
    return `${notes} · ${t(`reading.${item.note}`)}`;
  };

  return (
    <div className="space-y-8">
      <header>
        <p className="text-[11px] uppercase tracking-[0.2em] text-brass">{t("reading.eyebrow")}</p>
        <h1 className="display mt-2 text-4xl text-ivory sm:text-5xl">{t("reading.title")}</h1>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted">{t("reading.intro")}</p>
      </header>

      <div className="card space-y-5 p-5 sm:p-6">
        <div>
          <p className="mb-2 text-[11px] uppercase tracking-[0.14em] text-muted">
            {t("reading.range")}
          </p>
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
                  <span className="block">{t(`reading.${item.label}`)}</span>
                  <span className="mt-0.5 block text-[10px] text-muted">
                    {presetDetail(item)}
                  </span>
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
            {t("reading.exactOctave")}
          </label>

          <div className="flex items-center gap-2 text-xs text-muted">
            <span>{t("reading.roundLength")}</span>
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
        sessionKind="reading"
      />
    </div>
  );
}
