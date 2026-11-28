"use client";

import { useState } from "react";
import { useTranslation } from "react-i18next";
import { EnableMic, MicMeter } from "@/components/Mic";
import { Keyboard } from "@/components/Keyboard";
import { getEngine } from "@/lib/engine";
import { useEngineState, useNoteListener } from "@/lib/hooks";
import { micErrorText } from "@/lib/i18n/errors";
import { prettyNote } from "@/lib/music";
import { resetProgress, useProgress } from "@/lib/progress";

export default function SetupPage() {
  const { mic, piano, errorCode, sampleRate } = useEngineState();
  const progress = useProgress();
  const { t } = useTranslation();
  const [heard, setHeard] = useState<number | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);

  useNoteListener((event) => setHeard(event.midi));

  const correct = heard === 60;
  const error = micErrorText(errorCode, t);
  const micLabel =
    mic === "on" ? t("setup.listening") : mic === "starting" ? t("setup.opening") : t("setup.off");
  const pianoLabel =
    piano === "ready"
      ? t("setup.sampled")
      : piano === "loading"
        ? t("setup.loading")
        : piano === "fallback"
          ? t("setup.synth")
          : t("setup.notStarted");
  const accuracy =
    progress.totalAttempts > 0
      ? Math.round((progress.totalCorrect / progress.totalAttempts) * 100)
      : 0;

  return (
    <div className="mx-auto max-w-4xl space-y-10">
      <header>
        <p className="text-[11px] uppercase tracking-[0.2em] text-brass">{t("setup.eyebrow")}</p>
        <h1 className="display mt-2 text-4xl text-ivory sm:text-5xl">{t("setup.title")}</h1>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted">{t("setup.intro")}</p>
      </header>

      <section className="grid gap-4 md:grid-cols-3">
        {[1, 2, 3].map((step) => (
          <div key={step} className="card p-5">
            <span className="font-mono text-xs text-brass">0{step}</span>
            <h2 className="mt-2 text-[15px] text-ivory">{t(`setup.step${step}Title`)}</h2>
            <p className="mt-2 text-xs leading-relaxed text-muted">
              {t(`setup.step${step}Text`)}
            </p>
          </div>
        ))}
      </section>

      <section className="card p-6 sm:p-8">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h2 className="display text-2xl text-ivory">{t("setup.liveTitle")}</h2>
            <p className="mt-1 text-sm text-muted">{t("setup.liveText")}</p>
          </div>
          <EnableMic compact />
        </div>

        <div className="mt-6 grid gap-6 sm:grid-cols-[1fr_1fr]">
          <div className="rounded-xl border border-line bg-ink-2 p-5">
            <MicMeter />
            <div className="mt-4 flex items-center gap-3">
              <button
                type="button"
                className="btn btn-ghost px-3 py-1.5 text-xs"
                onClick={() => getEngine().noteOn(60, 1.6)}
              >
                {t("setup.hearC4")}
              </button>
            </div>
          </div>

          <div
            className={`flex flex-col items-center justify-center rounded-xl border p-5 text-center transition-colors ${
              correct ? "border-sage/50 bg-sage/5" : "border-line bg-ink-2"
            }`}
          >
            <span className="text-[11px] uppercase tracking-[0.14em] text-muted">
              {t("setup.lastNote")}
            </span>
            <span
              className={`display mt-2 text-5xl ${correct ? "text-sage" : heard ? "text-ivory" : "text-line-strong"}`}
            >
              {heard !== null ? prettyNote(heard) : "—"}
            </span>
            <span className={`mt-2 text-xs ${correct ? "text-sage" : "text-muted"}`}>
              {correct
                ? t("setup.ready")
                : heard
                  ? t("setup.wrong")
                  : mic === "on"
                    ? t("setup.waiting")
                    : t("setup.micOff")}
            </span>
          </div>
        </div>

        <div className="mt-6">
          <Keyboard
            low={48}
            high={72}
            labels="c"
            active={heard !== null ? [heard] : []}
            keyWidth={70}
          />
        </div>
      </section>

      <section className="grid gap-4 sm:grid-cols-2">
        <div className="card p-5">
          <p className="text-[11px] uppercase tracking-[0.14em] text-muted">
            {t("setup.engineTitle")}
          </p>
          <dl className="mt-3 space-y-2 text-sm">
            <div className="flex justify-between gap-3">
              <dt className="text-muted">{t("setup.fieldMic")}</dt>
              <dd className="text-ivory">{micLabel}</dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt className="text-muted">{t("setup.fieldPiano")}</dt>
              <dd className="text-ivory">{pianoLabel}</dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt className="text-muted">{t("setup.fieldRate")}</dt>
              <dd className="font-mono text-ivory">
                {sampleRate ? `${Math.round(sampleRate / 1000)} kHz` : "—"}
              </dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt className="text-muted">{t("setup.fieldPitch")}</dt>
              <dd className="text-ivory">pitchy · MPM</dd>
            </div>
          </dl>
        </div>

        <div className="card p-5">
          <p className="text-[11px] uppercase tracking-[0.14em] text-muted">
            {t("setup.progressTitle")}
          </p>
          <p className="mt-3 text-sm text-muted">
            {t("setup.progressText", { count: progress.totalAttempts, percent: accuracy })}
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            {!confirmReset ? (
              <button
                type="button"
                className="btn btn-ghost px-3 py-1.5 text-xs"
                onClick={() => setConfirmReset(true)}
              >
                {t("setup.reset")}
              </button>
            ) : (
              <>
                <button
                  type="button"
                  className="btn px-3 py-1.5 text-xs text-rose"
                  onClick={() => {
                    resetProgress();
                    setConfirmReset(false);
                    setHeard(null);
                  }}
                >
                  {t("setup.resetConfirm")}
                </button>
                <button
                  type="button"
                  className="btn btn-quiet px-3 py-1.5 text-xs"
                  onClick={() => setConfirmReset(false)}
                >
                  {t("setup.cancel")}
                </button>
              </>
            )}
          </div>
        </div>
      </section>

      <section className="card p-6">
        <h2 className="display text-xl text-ivory">{t("setup.troubleTitle")}</h2>
        <div className="mt-4 divide-y divide-line/60">
          {[1, 2, 3, 4, 5].map((index) => (
            <details key={index} className="group py-3">
              <summary className="cursor-pointer list-none text-sm text-ivory marker:hidden">
                <span className="mr-2 inline-block text-brass transition-transform group-open:rotate-90">
                  ›
                </span>
                {t(`setup.troubleQ${index}`)}
              </summary>
              <p className="mt-2 pl-5 text-xs leading-relaxed text-muted">
                {t(`setup.troubleA${index}`)}
              </p>
            </details>
          ))}
        </div>
        {error ? <p className="mt-4 text-xs text-rose">{error}</p> : null}
      </section>
    </div>
  );
}
