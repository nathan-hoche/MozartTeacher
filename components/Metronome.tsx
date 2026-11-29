"use client";

import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { getEngine } from "@/lib/engine";

export function Metronome({
  initialBpm = 80,
  beatsPerBar = 4,
}: {
  initialBpm?: number;
  beatsPerBar?: number;
}) {
  const { t } = useTranslation();
  const [bpm, setBpm] = useState(initialBpm);
  const [playing, setPlaying] = useState(false);
  const [beat, setBeat] = useState(-1);

  useEffect(() => {
    if (!playing) return;
    getEngine().startMetronome(bpm, beatsPerBar, (nextBeat) => setBeat(nextBeat));
    return () => getEngine().stopMetronome();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [playing, beatsPerBar]);

  useEffect(() => {
    getEngine().setMetronomeBpm(bpm);
  }, [bpm]);

  return (
    <div className="rounded-xl border border-line bg-ink-2 p-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <button
            type="button"
            className={playing ? "btn btn-ghost" : "btn btn-primary"}
            onClick={() => {
              setPlaying((value) => !value);
              setBeat(-1);
            }}
          >
            {playing ? t("metronome.stop") : t("metronome.start")}
          </button>
          <div className="flex items-center gap-1.5" aria-hidden="true">
            {Array.from({ length: beatsPerBar }, (_, index) => (
              <span
                key={index}
                className={`h-2.5 w-2.5 rounded-full transition-all duration-100 ${
                  playing && beat === index
                    ? index === 0
                      ? "scale-125 bg-brass"
                      : "scale-110 bg-ivory"
                    : "bg-line-strong"
                }`}
              />
            ))}
          </div>
        </div>

        <div className="flex flex-1 items-center gap-4 sm:flex-none">
          <input
            type="range"
            min={40}
            max={168}
            value={bpm}
            onChange={(event) => setBpm(Number(event.target.value))}
            className="h-1 min-w-32 flex-1 cursor-pointer appearance-none rounded-full bg-line-strong accent-[#e6b566]"
            aria-label={t("metronome.tempo")}
          />
          <span className="w-20 text-right font-mono text-sm text-ivory">
            {t("metronome.bpm", { bpm })}
          </span>
        </div>
      </div>
      <p className="mt-3 text-xs text-muted">{t("metronome.hint")}</p>
    </div>
  );
}
