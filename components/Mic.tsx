"use client";

import { prettyNote } from "@/lib/music";
import { getEngine } from "@/lib/engine";
import { useEngineState, useLevel, useLivePitch } from "@/lib/hooks";

export function MicMeter({ className = "" }: { className?: string }) {
  const { mic } = useEngineState();
  const level = useLevel();
  const frame = useLivePitch(60);
  const live = mic === "on";

  return (
    <div className={className}>
      <div className="mb-2 flex items-center justify-between text-[11px] uppercase tracking-[0.14em] text-muted">
        <span>Microphone</span>
        <span className="flex items-center gap-1.5">
          <span
            className={`h-1.5 w-1.5 rounded-full ${live ? "bg-sage live-dot" : "bg-line-strong"}`}
          />
          {live ? "live" : "off"}
        </span>
      </div>

      <div className="h-1.5 overflow-hidden rounded-full bg-white/[0.06]">
        <div
          className="h-full rounded-full bg-gradient-to-r from-sage/70 via-brass/80 to-brass transition-[width] duration-75"
          style={{ width: `${Math.round(level * 100)}%` }}
        />
      </div>

      <div className="mt-3 flex items-baseline gap-2">
        <span
          className={`display text-3xl tabular-nums ${frame ? "text-ivory" : "text-line-strong"}`}
        >
          {frame ? prettyNote(frame.midi) : "—"}
        </span>
        <span className="text-xs text-muted">
          {frame
            ? `${Math.round(frame.freq)} Hz · ${Math.round(frame.clarity * 100)}% clear`
            : live
              ? "waiting for a note"
              : "not listening"}
        </span>
      </div>
    </div>
  );
}

export function EnableMic({ compact = false }: { compact?: boolean }) {
  const { mic, error } = useEngineState();

  if (mic === "on") {
    return (
      <span className="chip text-sage">
        <span className="h-1.5 w-1.5 rounded-full bg-sage live-dot" />
        Listening
      </span>
    );
  }

  return (
    <div className={compact ? "flex items-center gap-3" : "space-y-2"}>
      <button
        type="button"
        className={`btn ${compact ? "btn-ghost" : "btn-primary"}`}
        onClick={() => void getEngine().startMic()}
        disabled={mic === "starting"}
      >
        {mic === "starting" ? "Opening microphone…" : "Let the app hear your piano"}
      </button>
      {error ? <p className="max-w-sm text-xs text-rose">{error}</p> : null}
      {!compact && !error ? (
        <p className="max-w-sm text-xs leading-relaxed text-muted">
          Allow microphone access when your browser asks. Nothing is recorded or uploaded — the
          audio is analysed in this tab and thrown away.
        </p>
      ) : null}
    </div>
  );
}
