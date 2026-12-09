"use client";

import { useState } from "react";
import Link from "next/link";
import { useTranslation } from "react-i18next";
import { Keyboard } from "@/components/Keyboard";
import { Staff } from "@/components/Staff";
import { Metronome } from "@/components/Metronome";
import { PlayAlong } from "@/components/PlayAlong";
import { ReadingDrill } from "@/components/ReadingDrill";
import { Check } from "@/components/PathList";
import {
  LESSON_CATEGORY_KEY,
  LESSONS,
  pieceBySlug,
  type Block,
  type Lesson,
} from "@/lib/curriculum";
import { examForLevel } from "@/lib/exams";
import { useLocale } from "@/lib/i18n/client";
import { pick, type Localized } from "@/lib/i18n/config";
import { markLessonComplete, useProgress } from "@/lib/progress";
import { snapToWhiteRange } from "@/lib/music";
import { formatName, renderNoteText } from "@/lib/notes";
import { useNoteFormat } from "@/components/NoteFormatProvider";

function Quiz({ block }: { block: Extract<Block, { kind: "quiz" }> }) {
  const [picked, setPicked] = useState<number | null>(null);
  const answered = picked !== null;
  const { t } = useTranslation();
  const locale = useLocale();
  const format = useNoteFormat();
  const text = (value: Localized) => renderNoteText(pick(value, locale), format);

  return (
    <div className="rounded-xl border border-line bg-ink-2 p-5">
      <p className="text-sm text-ivory">{text(block.question)}</p>
      <div className="mt-3 grid gap-2">
        {block.options.map((option, index) => {
          const correct = index === block.answer;
          const chosen = picked === index;
          let tone = "border-line text-muted hover:border-line-strong hover:text-ivory";
          if (answered && correct) tone = "border-sage/60 bg-sage/5 text-sage";
          else if (answered && chosen) tone = "border-rose/60 bg-rose/5 text-rose";
          return (
            <button
              key={text(option)}
              type="button"
              disabled={answered}
              onClick={() => setPicked(index)}
              className={`rounded-lg border px-4 py-2.5 text-left text-sm transition-colors ${tone}`}
            >
              {text(option)}
            </button>
          );
        })}
      </div>
      {answered ? (
        <>
          <p className="mt-3 text-xs leading-relaxed text-muted">{text(block.explain)}</p>
          <button
            type="button"
            className="mt-2 text-xs text-brass hover:underline"
            onClick={() => setPicked(null)}
          >
            {t("lessonUI.tryAgain")}
          </button>
        </>
      ) : null}
    </div>
  );
}

export function LessonView({ lesson }: { lesson: Lesson }) {
  const progress = useProgress();
  const { t } = useTranslation();
  const locale = useLocale();
  const format = useNoteFormat();
  const text = (value: Localized) => renderNoteText(pick(value, locale), format);
  const index = LESSONS.findIndex((item) => item.slug === lesson.slug);
  const prev = index > 0 ? LESSONS[index - 1] : null;
  const next = index < LESSONS.length - 1 ? LESSONS[index + 1] : null;
  const done = progress.lessons[lesson.slug]?.completed;
  const best = progress.lessons[lesson.slug]?.bestAccuracy ?? 0;
  const levelEnd = !next || next.level !== lesson.level;
  const levelExam = levelEnd ? examForLevel(lesson.level) : undefined;

  return (
    <div className="space-y-12">
      <header className="mx-auto max-w-3xl">
        <Link href="/learn" className="text-xs text-muted transition-colors hover:text-ivory">
          {t("lessonUI.back")}
        </Link>
        <div className="mt-4 flex flex-wrap items-center gap-2">
          <span className="text-[11px] uppercase tracking-[0.18em] text-brass">
            {t("common.lessonNumber", { number: String(index + 1).padStart(2, "0") })}
          </span>
          <span className="text-line-strong">·</span>
          <span className="text-[11px] text-muted">{t("common.level", { level: lesson.level })}</span>
          <span className="text-line-strong">·</span>
          <span className="text-[11px] text-muted">
            {t(`path.${LESSON_CATEGORY_KEY[lesson.category]}`)}
          </span>
          <span className="text-line-strong">·</span>
          <span className="text-[11px] text-muted">
            {t("common.minutes", { count: lesson.minutes })}
          </span>
          {done ? (
            <span className="chip ml-1 border-sage/40 text-sage">
              <Check className="h-3 w-3" /> {t("lessonUI.complete")}
            </span>
          ) : best > 0 ? (
            <span className="chip ml-1">
              {t("lessonUI.best", { percent: Math.round(best * 100) })}
            </span>
          ) : null}
        </div>
        <h1 className="display mt-3 text-[clamp(2.2rem,5vw,3.4rem)] text-ivory">
          {text(lesson.title)}
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-muted">{text(lesson.summary)}</p>
      </header>

      <div className="mx-auto max-w-3xl space-y-6">
        {lesson.blocks.map((block, key) => {
          const highlightSpan =
            block.kind === "keyboard" && block.highlight.length > 1
              ? Math.max(...block.highlight) - Math.min(...block.highlight)
              : 0;

          switch (block.kind) {
            case "p":
              return (
                <p key={key} className="text-[15px] leading-[1.8] text-[#cfd3d8]">
                  {text(block.text)}
                </p>
              );
            case "h":
              return (
                <h2 key={key} className="display pt-2 text-2xl text-ivory">
                  {text(block.text)}
                </h2>
              );
            case "staff":
              return (
                <div key={key} className="card p-4 sm:p-5">
                  <Staff
                    notes={block.notes}
                    clef={block.clef}
                    names={block.names?.map((name) => formatName(name, format))}
                    durations={block.durations}
                    chords={block.chords}
                    keySignature={block.keySignature}
                    timeSignature={block.timeSignature}
                    rests={block.rests}
                    ties={block.ties}
                    slurs={block.slurs}
                    dynamics={block.dynamics}
                    articulations={block.articulations}
                    ornaments={block.ornaments}
                    fingerings={block.fingerings}
                    texts={block.texts}
                    tuplets={block.tuplets}
                    pedal={block.pedal}
                    coda={block.coda}
                    segno={block.segno}
                    repeat={block.repeat}
                    caption={block.caption ? text(block.caption) : undefined}
                  />
                </div>
              );
            case "keyboard": {
              const pad = highlightSpan > 12 ? 2 : 7;
              const { low, high } = snapToWhiteRange(
                Math.min(...block.highlight) - pad,
                Math.max(...block.highlight) + pad,
              );
              return (
                <div key={key} className="card p-4 sm:p-5">
                  <Keyboard
                    low={low}
                    high={high}
                    active={block.highlight}
                    labels="all"
                    keyWidth={64}
                  />
                  {block.caption ? (
                    <p className="mt-3 text-center text-xs text-muted">
                      {text(block.caption)}
                    </p>
                  ) : null}
                </div>
              );
            }
            case "tip":
              return (
                <aside key={key} className="rounded-xl border border-brass/25 bg-brass/[0.04] p-5">
                  <p className="text-[11px] uppercase tracking-[0.16em] text-brass">
                    {text(block.title)}
                  </p>
                  <p className="mt-2 text-sm leading-relaxed text-[#d8d2c6]">
                    {text(block.text)}
                  </p>
                </aside>
              );
            case "quiz":
              return <Quiz key={key} block={block} />;
            case "metronome":
              return <Metronome key={key} />;
            case "piece": {
              const piece = pieceBySlug(block.slug);
              return piece ? <PlayAlong key={key} piece={piece} /> : null;
            }
            default:
              return null;
          }
        })}
      </div>

      {lesson.drill ? (
        <section className="space-y-4 border-t border-line pt-10">
          <div className="mx-auto flex max-w-3xl items-baseline justify-between gap-3">
            <div>
              <h2 className="display text-2xl text-ivory">{t("lessonUI.nowPlay")}</h2>
              <p className="mt-1 text-sm text-muted">{t("lessonUI.nowPlayText")}</p>
            </div>
            <span className="chip shrink-0">
              {t("common.noteCount", { count: lesson.drill.length })}
            </span>
          </div>
          <ReadingDrill
            config={lesson.drill}
            sessionId={lesson.slug}
            nextHref={next ? `/learn/${next.slug}` : undefined}
            nextLabel={
              next ? t("lessonUI.nextLabel", { title: text(next.title) }) : undefined
            }
          />
        </section>
      ) : (
        <section className="mx-auto max-w-3xl border-t border-line pt-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-sm text-ivory">{t("lessonUI.finished")}</h2>
              <p className="mt-1 text-xs text-muted">{t("lessonUI.finishedText")}</p>
            </div>
            <button
              type="button"
              className={done ? "btn btn-ghost text-sage" : "btn btn-primary"}
              onClick={() => markLessonComplete(lesson.slug)}
              disabled={done}
            >
              {done ? t("lessonUI.completed") : t("lessonUI.markComplete")}
            </button>
          </div>
        </section>
      )}

      {levelExam ? (
        <section className="mx-auto max-w-3xl rounded-xl border border-brass/25 bg-brass/[0.03] p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-[11px] uppercase tracking-[0.16em] text-brass">
                {t("exam.levelEndTitle", { level: lesson.level })}
              </p>
              <p className="mt-1 max-w-xl text-sm leading-relaxed text-muted">
                {t("exam.levelEndText")}
              </p>
            </div>
            <Link href={`/exam/${lesson.level}`} className="btn btn-ghost shrink-0 px-3 py-1.5 text-xs">
              {t("exam.open")} →
            </Link>
          </div>
        </section>
      ) : null}

      <nav className="mx-auto grid max-w-3xl gap-3 border-t border-line pt-8 sm:grid-cols-2">
        {prev ? (
          <Link
            href={`/learn/${prev.slug}`}
            className="card group p-4 transition-colors hover:border-line-strong"
          >
            <span className="text-[11px] uppercase tracking-[0.14em] text-muted">
              {t("lessonUI.previous")}
            </span>
            <span className="mt-1 block text-sm text-ivory transition-colors group-hover:text-brass">
              ← {text(prev.title)}
            </span>
          </Link>
        ) : (
          <span />
        )}
        {next ? (
          <Link
            href={`/learn/${next.slug}`}
            className="card group p-4 text-right transition-colors hover:border-line-strong"
          >
            <span className="text-[11px] uppercase tracking-[0.14em] text-muted">
              {t("lessonUI.next")}
            </span>
            <span className="mt-1 block text-sm text-ivory transition-colors group-hover:text-brass">
              {text(next.title)} →
            </span>
          </Link>
        ) : (
          <Link href="/play" className="card group p-4 text-right hover:border-line-strong">
            <span className="text-[11px] uppercase tracking-[0.14em] text-muted">
              {t("lessonUI.keepGoing")}
            </span>
            <span className="mt-1 block text-sm text-ivory group-hover:text-brass">
              {t("lessonUI.playFull")}
            </span>
          </Link>
        )}
      </nav>
    </div>
  );
}
