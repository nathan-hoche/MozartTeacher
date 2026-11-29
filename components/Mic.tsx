"use client";

import { useTranslation } from "react-i18next";
import { formatNote } from "@/lib/notes";
import { useNoteFormat } from "@/components/NoteFormatProvider";
import { getEngine } from "@/lib/engine";
import { useEngineState, useLevel, useLivePitch } from "@/lib/hooks";
import { micErrorText } from "@/lib/i18n/errors";

export function MicMeter({ className = "" }: { className?: string }) {
  const { mic } = useEngineState();
  const level = useLevel();
  const frame = useLivePitch(60);
  const { t } = useTranslation();
  const format = useNoteFormat();
  const live = mic === "on";

  return (
    <div className={className}>
      <div className="mb-2 flex items-center justify-between text-[11px] uppercase tracking-[0.14em] text-muted">
        <span>{t("mic.title")}</span>
        <span className="flex items-center gap-1.5">
          <span
            className={`h-1.5 w-1.5 rounded-full ${live ? "bg-sage live-dot" : "bg-line-strong"}`}
          />
          {live ? t("mic.live") : t("mic.off")}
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
          {frame ? formatNote(frame.midi, format) : "—"}
        </span>
        <span className="text-xs text-muted">
          {frame
            ? t("mic.clarity", {
                hz: Math.round(frame.freq),
                percent: Math.round(frame.clarity * 100),
              })
            : live
              ? t("mic.waiting")
              : t("mic.notListening")}
        </span>
      </div>
    </div>
  );
}

export function EnableMic({ compact = false }: { compact?: boolean }) {
  const { mic, errorCode } = useEngineState();
  const { t } = useTranslation();

  if (mic === "on") {
    return (
      <span className="chip text-sage">
        <span className="h-1.5 w-1.5 rounded-full bg-sage live-dot" />
        {t("mic.listening")}
      </span>
    );
  }

  const error = micErrorText(errorCode, t);

  return (
    <div className={compact ? "flex items-center gap-3" : "space-y-2"}>
      <button
        type="button"
        className={`btn ${compact ? "btn-ghost" : "btn-primary"}`}
        onClick={() => void getEngine().startMic()}
        disabled={mic === "starting"}
      >
        {mic === "starting" ? t("mic.opening") : t("mic.enable")}
      </button>
      {error ? <p className="max-w-sm text-xs text-rose">{error}</p> : null}
      {!compact && !error ? (
        <p className="max-w-sm text-xs leading-relaxed text-muted">{t("mic.privacy")}</p>
      ) : null}
    </div>
  );
}
