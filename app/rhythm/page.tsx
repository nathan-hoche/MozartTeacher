"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { EnableMic, MicMeter } from "@/components/Mic";
import { getEngine } from "@/lib/engine";
import { useEngineState, useOnsetListener } from "@/lib/hooks";
import { recordSession } from "@/lib/progress";

const BEATS = 8;
const COUNT_IN = 4;
const WINDOW_MS = 260;

type Slot = { offset: number } | "miss" | null;

export default function RhythmPage() {
  const { t } = useTranslation();
  const { mic } = useEngineState();
  const [bpm, setBpm] = useState(80);
  const [stage, setStage] = useState<"idle" | "countin" | "playing" | "done">("idle");
  const [beat, setBeat] = useState(-1);
  const [slots, setSlots] = useState<Slot[]>(Array(BEATS).fill(null));
  const [summary, setSummary] = useState<{ hits: number; offset: number } | null>(null);

  const beatTimes = useRef<number[]>([]);
  const onsets = useRef<number[]>([]);
  const runningRef = useRef(false);

  const tap = useCallback(() => {
    // Count-in beats must not score: wait until the first playing beat exists.
    if (runningRef.current && beatTimes.current.length > 0) {
      onsets.current.push(performance.now());
    }
  }, []);

  useOnsetListener((at) => {
    if (runningRef.current && beatTimes.current.length > 0) onsets.current.push(at);
  });

  // Space bar works as a tap without any microphone.
  useEffect(() => {
    const handler = (event: KeyboardEvent) => {
      if (event.code !== "Space" || event.repeat || !runningRef.current) return;
      event.preventDefault();
      tap();
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [tap]);

  const stop = useCallback(() => {
    getEngine().stopMetronome();
    runningRef.current = false;
  }, []);

  // The engine lives outside React, so stopping on unmount is not automatic.
  useEffect(() => stop, [stop]);

  const finish = useCallback(() => {
    stop();
    const times = beatTimes.current;
    const list = [...onsets.current].sort((a, b) => a - b);
    let hits = 0;
    let offsetSum = 0;
    const results: Slot[] = [];
    for (let index = 0; index < BEATS; index++) {
      const at = times[index];
      if (at === undefined) {
        results.push("miss");
        continue;
      }
      let best: number | null = null;
      let bestIndex = -1;
      list.forEach((onset, onsetIndex) => {
        const diff = onset - at;
        if (Math.abs(diff) <= WINDOW_MS && (best === null || Math.abs(diff) < Math.abs(best))) {
          best = diff;
          bestIndex = onsetIndex;
        }
      });
      if (best === null || bestIndex < 0) {
        results.push("miss");
      } else {
        hits++;
        offsetSum += best;
        results.push({ offset: best });
        // One physical tap cannot satisfy two adjacent beats.
        list.splice(bestIndex, 1);
      }
    }
    setSlots(results);
    setSummary({ hits, offset: hits > 0 ? offsetSum / hits : 0 });
    setStage("done");
    setBeat(-1);
    recordSession("rhythm", hits / BEATS, { kind: "rhythm", notes: BEATS });
  }, [stop]);

  const start = () => {
    onsets.current = [];
    beatTimes.current = [];
    setSlots(Array(BEATS).fill(null));
    setSummary(null);
    setBeat(-1);
    runningRef.current = true;
    setStage("countin");
    getEngine().startMetronome(bpm, 4, (_current, count) => {
      if (!runningRef.current) return;
      const now = performance.now();
      if (count < COUNT_IN) {
        setStage("countin");
        setBeat(count);
        return;
      }
      const index = count - COUNT_IN;
      if (index < BEATS) {
        setStage("playing");
        setBeat(index);
        beatTimes.current[index] = now;
      } else if (index === BEATS) {
        finish();
      }
    });
  };

  const running = stage === "countin" || stage === "playing";
  const accuracy = summary ? Math.round((summary.hits / BEATS) * 100) : 0;

  return (
    <div className="space-y-8">
      <header>
        <p className="text-[11px] uppercase tracking-[0.2em] text-brass">{t("rhythm.eyebrow")}</p>
        <h1 className="display mt-2 text-4xl text-ivory sm:text-5xl">{t("rhythm.title")}</h1>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted">{t("rhythm.intro")}</p>
      </header>

      <section className="card p-5 sm:p-6">
        <div className="flex flex-wrap items-center gap-6">
          <button
            type="button"
            className={running ? "btn btn-ghost" : "btn btn-primary"}
            onClick={() => {
              if (running) {
                stop();
                setStage("idle");
              } else {
                start();
              }
            }}
          >
            {running ? t("rhythm.stop") : t("rhythm.start")}
          </button>

          <div className="flex w-full min-w-0 items-center gap-4 sm:w-auto sm:flex-none">
            <span className="shrink-0 text-xs text-muted">{t("rhythm.tempo")}</span>
            <input
              type="range"
              min={50}
              max={140}
              value={bpm}
              onChange={(event) => setBpm(Number(event.target.value))}
              disabled={running}
              className="h-1 min-w-0 flex-1 cursor-pointer appearance-none rounded-full bg-line-strong accent-[#e6b566] disabled:opacity-40"
              aria-label={t("metronome.tempo")}
            />
            <span className="w-16 shrink-0 text-right font-mono text-sm text-ivory">
              {t("metronome.bpm", { bpm })}
            </span>
          </div>

          <button
            type="button"
            onClick={tap}
            disabled={!running}
            className="btn btn-ghost px-4 py-2 text-xs disabled:opacity-40"
          >
            {t("rhythm.tap")} <span className="kbd">Espace</span>
          </button>
        </div>

        <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-muted">
          <span>{mic === "on" ? t("rhythm.micHint") : t("rhythm.tapHint")}</span>
        </div>
      </section>

      <section className="card p-6 sm:p-8">
        <div className="flex items-center justify-between text-xs text-muted">
          <span>
            {stage === "countin"
              ? t("rhythm.countIn")
              : stage === "playing"
                ? t("rhythm.play")
                : stage === "done"
                  ? t("rhythm.resultTitle")
                  : t("rhythm.tapHint")}
          </span>
          <span className="font-mono">{bpm} bpm</span>
        </div>

        <div className="mt-6 grid grid-cols-4 gap-3 sm:grid-cols-8">
          {slots.map((slot, index) => {
            const active = stage === "playing" && beat === index;
            let tone = "border-line text-muted";
            if (slot === "miss") tone = "border-rose/50 bg-rose/10 text-rose";
            else if (slot && Math.abs(slot.offset) <= 70)
              tone = "border-sage/50 bg-sage/10 text-sage";
            else if (slot) tone = "border-brass/50 bg-brass/10 text-brass";
            return (
              <div
                key={index}
                className={`rounded-xl border p-3 text-center transition-colors ${tone} ${
                  active ? "ring-2 ring-brass/60" : ""
                }`}
              >
                <div className="display text-xl">{index + 1}</div>
                <div className="mt-1 h-4 text-[10px] uppercase tracking-wide">
                  {slot === "miss"
                    ? t("rhythm.miss")
                    : slot
                      ? `${slot.offset > 0 ? "+" : ""}${Math.round(slot.offset)}`
                      : ""}
                </div>
              </div>
            );
          })}
        </div>

        {stage === "countin" ? (
          <p className="mt-4 text-center text-sm text-brass">{t("rhythm.countIn")}</p>
        ) : null}

        {stage === "done" && summary ? (
          <div className="mt-6 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-line bg-ink-2 p-5">
            <div className="flex gap-8">
              <div>
                <div className="display text-3xl text-ivory">{accuracy}%</div>
                <div className="text-[11px] uppercase tracking-[0.12em] text-muted">
                  {t("rhythm.accuracy")}
                </div>
              </div>
              <div>
                <div className="display text-3xl text-ivory">
                  {summary.offset > 0 ? "+" : ""}
                  {Math.round(summary.offset)}
                  <span className="ml-1 text-sm text-muted">ms</span>
                </div>
                <div className="text-[11px] uppercase tracking-[0.12em] text-muted">
                  {t("rhythm.offsetLabel")}
                </div>
              </div>
            </div>
            <button type="button" className="btn btn-primary" onClick={start}>
              {t("rhythm.again")}
            </button>
          </div>
        ) : null}
      </section>

      <section className="card p-5">
        <MicMeter />
        {mic !== "on" ? (
          <div className="mt-4">
            <EnableMic compact />
          </div>
        ) : null}
      </section>
    </div>
  );
}
