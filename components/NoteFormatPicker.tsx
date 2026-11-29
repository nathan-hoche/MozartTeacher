"use client";

import { useRouter } from "next/navigation";
import { useTranslation } from "react-i18next";
import { useNoteFormat } from "@/components/NoteFormatProvider";
import { NOTE_FORMATS, formatNote, type NoteFormat } from "@/lib/notes";
import { persistNoteFormat } from "@/lib/notes-cookie";

const SAMPLE = [60, 61, 69];

export function NoteFormatPicker() {
  const current = useNoteFormat();
  const { t } = useTranslation();
  const router = useRouter();

  const choose = (format: NoteFormat) => {
    if (format === current) return;
    persistNoteFormat(format);
    router.refresh();
  };

  return (
    <div className="mt-4 grid gap-2 sm:grid-cols-3">
      {NOTE_FORMATS.map((format) => {
        const active = format === current;
        return (
          <button
            key={format}
            type="button"
            onClick={() => choose(format)}
            aria-pressed={active}
            className={`rounded-xl border p-4 text-left transition-colors ${
              active
                ? "border-brass/60 bg-brass/[0.07]"
                : "border-line hover:border-line-strong"
            }`}
          >
            <span className="flex items-center justify-between text-[11px] uppercase tracking-[0.12em] text-muted">
              {t(`settings.${format}Name`)}
              {active ? <span className="text-brass">●</span> : null}
            </span>
            <span className="display mt-2 block text-2xl text-ivory">
              {SAMPLE.map((midi) => formatNote(midi, format)).join(" · ")}
            </span>
            <span className="mt-1 block text-[11px] leading-relaxed text-muted">
              {t(`settings.${format}Desc`)}
            </span>
          </button>
        );
      })}
    </div>
  );
}
