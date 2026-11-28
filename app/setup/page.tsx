"use client";

import { useState } from "react";
import { EnableMic, MicMeter } from "@/components/Mic";
import { Keyboard } from "@/components/Keyboard";
import { getEngine } from "@/lib/engine";
import { useEngineState, useNoteListener } from "@/lib/hooks";
import { prettyNote } from "@/lib/music";
import { resetProgress, useProgress } from "@/lib/progress";

export default function SetupPage() {
  const { mic, piano, error, sampleRate } = useEngineState();
  const progress = useProgress();
  const [heard, setHeard] = useState<number | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);

  useNoteListener((event) => setHeard(event.midi));

  const correct = heard === 60;

  return (
    <div className="mx-auto max-w-4xl space-y-10">
      <header>
        <p className="text-[11px] uppercase tracking-[0.2em] text-brass">Setup</p>
        <h1 className="display mt-2 text-4xl text-ivory sm:text-5xl">Make sure it can hear you</h1>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted">
          Your piano has no MIDI output, so the app listens through the microphone. A laptop
          microphone is plenty — a phone or USB mic is better. Nothing is recorded.
        </p>
      </header>

      <section className="grid gap-4 md:grid-cols-3">
        {[
          {
            step: "01",
            title: "Place the laptop",
            text: "Put it within a metre of the piano, lid open, speakers facing away from the keys. Sound reflects off hard surfaces, so a soft surface behind you helps.",
          },
          {
            step: "02",
            title: "Allow the microphone",
            text: "Click the button and accept the browser prompt. If you blocked it by accident, use the microphone icon in the address bar to reset the permission.",
          },
          {
            step: "03",
            title: "Play one note at a time",
            text: "Detection is monophonic: single notes are rock solid, chords are not (yet). Let each note ring for about half a second.",
          },
        ].map((item) => (
          <div key={item.step} className="card p-5">
            <span className="font-mono text-xs text-brass">{item.step}</span>
            <h2 className="mt-2 text-[15px] text-ivory">{item.title}</h2>
            <p className="mt-2 text-xs leading-relaxed text-muted">{item.text}</p>
          </div>
        ))}
      </section>

      <section className="card p-6 sm:p-8">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h2 className="display text-2xl text-ivory">Live check</h2>
            <p className="mt-1 text-sm text-muted">
              Play middle C on your piano. The card should show{" "}
              <span className="text-ivory">C4</span>.
            </p>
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
                ♪ Hear a reference C4
              </button>
            </div>
          </div>

          <div
            className={`flex flex-col items-center justify-center rounded-xl border p-5 text-center transition-colors ${
              correct ? "border-sage/50 bg-sage/5" : "border-line bg-ink-2"
            }`}
          >
            <span className="text-[11px] uppercase tracking-[0.14em] text-muted">Last note heard</span>
            <span
              className={`display mt-2 text-5xl ${correct ? "text-sage" : heard ? "text-ivory" : "text-line-strong"}`}
            >
              {heard !== null ? prettyNote(heard) : "—"}
            </span>
            <span className={`mt-2 text-xs ${correct ? "text-sage" : "text-muted"}`}>
              {correct
                ? "That's middle C — you're ready."
                : heard
                  ? "Not C4. Try the white key left of a group of two black keys."
                  : mic === "on"
                    ? "Waiting for you to play…"
                    : "Microphone is off."}
            </span>
          </div>
        </div>

        <div className="mt-6">
          <Keyboard low={48} high={72} labels="c" active={heard !== null ? [heard] : []} keyWidth={70} />
        </div>
      </section>

      <section className="grid gap-4 sm:grid-cols-2">
        <div className="card p-5">
          <p className="text-[11px] uppercase tracking-[0.14em] text-muted">Audio engine</p>
          <dl className="mt-3 space-y-2 text-sm">
            <div className="flex justify-between gap-3">
              <dt className="text-muted">Microphone</dt>
              <dd className="text-ivory">
                {mic === "on" ? "Listening" : mic === "starting" ? "Opening…" : "Off"}
              </dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt className="text-muted">Piano sound</dt>
              <dd className="text-ivory">
                {piano === "ready"
                  ? "Recorded grand piano"
                  : piano === "loading"
                    ? "Loading samples…"
                    : piano === "fallback"
                      ? "Synth fallback (offline)"
                      : "Not started"}
              </dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt className="text-muted">Sample rate</dt>
              <dd className="font-mono text-ivory">
                {sampleRate ? `${Math.round(sampleRate / 1000)} kHz` : "—"}
              </dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt className="text-muted">Pitch engine</dt>
              <dd className="text-ivory">pitchy · MPM</dd>
            </div>
          </dl>
        </div>

        <div className="card p-5">
          <p className="text-[11px] uppercase tracking-[0.14em] text-muted">Progress</p>
          <p className="mt-3 text-sm text-muted">
            {progress.totalAttempts} notes answered ·{" "}
            {progress.totalAttempts > 0
              ? Math.round((progress.totalCorrect / progress.totalAttempts) * 100)
              : 0}
            % accuracy. Stored only in this browser.
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            {!confirmReset ? (
              <button
                type="button"
                className="btn btn-ghost px-3 py-1.5 text-xs"
                onClick={() => setConfirmReset(true)}
              >
                Reset progress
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
                  Yes, erase it
                </button>
                <button
                  type="button"
                  className="btn btn-quiet px-3 py-1.5 text-xs"
                  onClick={() => setConfirmReset(false)}
                >
                  Cancel
                </button>
              </>
            )}
          </div>
        </div>
      </section>

      <section className="card p-6">
        <h2 className="display text-xl text-ivory">If it isn&apos;t hearing you</h2>
        <div className="mt-4 divide-y divide-line/60">
          {[
            {
              q: "It shows the wrong note, usually one octave off",
              a: "Low notes have weak fundamentals, so the detector can lock onto a harmonic. Play closer to the laptop, or play an octave higher while practising. C4–C6 is the most reliable range.",
            },
            {
              q: "The meter stays flat",
              a: "Check the browser prompt was accepted, that no other app is using the mic, and that the input isn't muted in your system sound settings. Try the reference C4 button to confirm audio output works.",
            },
            {
              q: "It hears the app's own piano sounds",
              a: "If you play reference tones through speakers, the microphone can hear them. Use headphones, or keep the app volume low while practising.",
            },
            {
              q: "Notes are detected twice",
              a: "A sustained note with heavy reverb can retrigger. Stop the note cleanly (lift the key) and give about half a second before the next one.",
            },
            {
              q: "It can't hear quiet playing",
              a: "The detector has a volume floor around −42 dBFS. Play at a normal practice volume; very soft playing may need a closer mic.",
            },
          ].map((item) => (
            <details key={item.q} className="group py-3">
              <summary className="cursor-pointer list-none text-sm text-ivory marker:hidden">
                <span className="mr-2 text-brass transition-transform group-open:rotate-90 inline-block">
                  ›
                </span>
                {item.q}
              </summary>
              <p className="mt-2 pl-5 text-xs leading-relaxed text-muted">{item.a}</p>
            </details>
          ))}
        </div>
        {error ? <p className="mt-4 text-xs text-rose">{error}</p> : null}
      </section>
    </div>
  );
}
