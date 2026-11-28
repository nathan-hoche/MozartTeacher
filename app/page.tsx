"use client";

import Link from "next/link";
import { Keyboard } from "@/components/Keyboard";
import { EnableMic, MicMeter } from "@/components/Mic";
import { PathList } from "@/components/PathList";
import { LESSONS } from "@/lib/curriculum";
import { currentStreak, useProgress } from "@/lib/progress";

export default function Home() {
  const progress = useProgress();
  const streak = currentStreak(progress);
  const accuracy =
    progress.totalAttempts > 0
      ? Math.round((progress.totalCorrect / progress.totalAttempts) * 100)
      : 0;
  const nextLesson =
    LESSONS.find((lesson) => !progress.lessons[lesson.slug]?.completed) ??
    LESSONS[LESSONS.length - 1];
  const completed = LESSONS.filter((lesson) => progress.lessons[lesson.slug]?.completed).length;

  return (
    <div className="space-y-20">
      {/* ------------------------------------------------------------- hero */}
      <section className="grid items-center gap-10 lg:grid-cols-[1.15fr_0.85fr]">
        <div>
          <p className="mb-5 flex items-center gap-2 text-[11px] uppercase tracking-[0.22em] text-brass">
            <span className="h-px w-8 bg-brass/60" />
            From zero, at your own piano
          </p>
          <h1 className="display text-[clamp(2.7rem,6vw,4.6rem)] text-ivory">
            Music looks like
            <br />
            a secret code.
            <br />
            <span className="italic text-brass">It isn&apos;t.</span>
          </h1>
          <p className="mt-6 max-w-xl text-[15px] leading-relaxed text-muted">
            Eight short lessons take you from finding middle C to playing your first melody. The app
            listens through your microphone, so you practise on your real piano — no MIDI cable, no
            guesswork, no teacher required.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Link href={`/learn/${nextLesson.slug}`} className="btn btn-primary">
              {completed > 0 ? "Continue" : "Start"}: {nextLesson.title}
            </Link>
            <Link href="/reading" className="btn btn-ghost">
              Try reading a note
            </Link>
          </div>
          <p className="mt-5 text-xs text-muted">
            {completed > 0
              ? `${completed} of ${LESSONS.length} lessons complete · ${streak} day streak`
              : "Lesson 1 takes about six minutes. You can do it tonight."}
          </p>
        </div>

        <div className="card relative overflow-hidden p-6">
          <div
            className="pointer-events-none absolute inset-0 opacity-40"
            style={{
              background:
                "radial-gradient(420px 220px at 85% -10%, rgba(230,181,102,0.22), transparent 70%)",
            }}
          />
          <div className="relative">
            <MicMeter />
            <div className="mt-5">
              <EnableMic />
            </div>
            <div className="mt-5 rounded-xl border border-line bg-ink-2/80 p-3">
              <p className="text-[11px] leading-relaxed text-muted">
                No microphone? The computer keyboard works as a fallback:
              </p>
              <div className="mt-2 flex flex-wrap gap-1">
                {["A", "S", "D", "F", "G", "H", "J", "K"].map((key) => (
                  <span key={key} className="kbd">
                    {key}
                  </span>
                ))}
                <span className="ml-1 self-center text-[11px] text-muted">= C D E F G A B C</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ---------------------------------------------------------- keyboard */}
      <section className="card overflow-hidden p-5 sm:p-7">
        <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="display text-2xl text-ivory">Your piano map</h2>
            <p className="mt-1 text-sm text-muted">
              Every C is just left of a group of two black keys. Click a key to hear it.
            </p>
          </div>
          <Link href="/learn/find-c" className="text-xs text-brass hover:underline">
            Lesson 1: find your way around →
          </Link>
        </div>
        <Keyboard low={48} high={72} labels="c" keyWidth={70} />
      </section>

      <PathList />

      {/* ----------------------------------------------------------- tools */}
      <section className="grid gap-4 md:grid-cols-3">
        <Link href="/reading" className="card group p-6 transition-colors hover:border-brass/40">
          <h3 className="display text-xl text-ivory">Sight-reading drill</h3>
          <p className="mt-2 text-sm leading-relaxed text-muted">
            A note appears on the staff. Play it. Tracks accuracy and how quickly you recognise
            each one.
          </p>
          <span className="mt-4 inline-block text-xs text-brass">Open drill →</span>
        </Link>
        <Link href="/play" className="card group p-6 transition-colors hover:border-brass/40">
          <h3 className="display text-xl text-ivory">Play a piece</h3>
          <p className="mt-2 text-sm leading-relaxed text-muted">
            Ode to Joy and Hot Cross Buns, one note at a time. The music waits for you to find each
            key.
          </p>
          <span className="mt-4 inline-block text-xs text-brass">Open player →</span>
        </Link>
        <Link href="/setup" className="card group p-6 transition-colors hover:border-brass/40">
          <h3 className="display text-xl text-ivory">Audio setup</h3>
          <p className="mt-2 text-sm leading-relaxed text-muted">
            Check the app can hear your piano clearly, choose where to place your laptop, and see
            live pitch detection.
          </p>
          <span className="mt-4 inline-block text-xs text-brass">Open setup →</span>
        </Link>
      </section>

      {/* ----------------------------------------------------------- stats */}
      <section className="grid grid-cols-3 divide-x divide-line rounded-xl border border-line bg-panel/60">
        {[
          { label: "Day streak", value: streak },
          { label: "Notes answered", value: progress.totalAttempts },
          { label: "Accuracy", value: `${accuracy}%` },
        ].map((stat) => (
          <div key={stat.label} className="px-5 py-6 text-center">
            <div className="display text-3xl tabular-nums text-ivory">{stat.value}</div>
            <div className="mt-1 text-[11px] uppercase tracking-[0.14em] text-muted">
              {stat.label}
            </div>
          </div>
        ))}
      </section>
    </div>
  );
}
