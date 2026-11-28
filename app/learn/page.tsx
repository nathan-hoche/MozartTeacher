import type { Metadata } from "next";
import { PathList } from "@/components/PathList";

export const metadata: Metadata = {
  title: "Lessons — Mozart Teacher",
  description:
    "Eight short piano lessons: keyboard geography, note names, the staff, treble and bass clefs, rhythm, two hands, and your first piece.",
};

export default function LearnPage() {
  return (
    <div className="space-y-10">
      <header className="max-w-2xl">
        <p className="text-[11px] uppercase tracking-[0.2em] text-brass">Curriculum</p>
        <h1 className="display mt-2 text-4xl text-ivory sm:text-5xl">Eight lessons, in order</h1>
        <p className="mt-3 text-sm leading-relaxed text-muted">
          Each lesson is one idea plus one thing to play. Do them in sequence: reading music is
          cumulative, and skipping the keyboard geography makes everything after it harder.
        </p>
      </header>

      <PathList showHeader={false} />

      <section className="rounded-xl border border-line bg-panel/60 p-6">
        <h2 className="display text-xl text-ivory">How to practise</h2>
        <div className="mt-4 grid gap-5 text-sm leading-relaxed text-muted sm:grid-cols-3">
          <p>
            <span className="mb-1 block text-[11px] uppercase tracking-[0.14em] text-brass">
              Little and often
            </span>
            Ten focused minutes a day beats an hour on Sunday. Your hands need sleep between
            sessions, not volume.
          </p>
          <p>
            <span className="mb-1 block text-[11px] uppercase tracking-[0.14em] text-brass">
              Slow is fast
            </span>
            If you make a mistake, the tempo is too high. Slow down until you can play it evenly,
            then raise it slightly.
          </p>
          <p>
            <span className="mb-1 block text-[11px] uppercase tracking-[0.14em] text-brass">
              Wrong notes are data
            </span>
            The app uses your misses to decide what to drill next. Don&apos;t skip a note to protect
            your score.
          </p>
        </div>
      </section>
    </div>
  );
}
