"use client";

import { useState } from "react";
import Link from "next/link";
import { useTranslation } from "react-i18next";
import { LanguageSwitch } from "@/components/LanguageSwitch";
import { NoteFormatPicker } from "@/components/NoteFormatPicker";
import { useNoteFormat } from "@/components/NoteFormatProvider";
import { PracticeLog } from "@/components/PracticeLog";
import { formatNote } from "@/lib/notes";
import { resetProgress, useProgress } from "@/lib/progress";

export default function SettingsPage() {
  const { t } = useTranslation();
  const progress = useProgress();
  const format = useNoteFormat();
  const [confirmReset, setConfirmReset] = useState(false);

  const accuracy =
    progress.totalAttempts > 0
      ? Math.round((progress.totalCorrect / progress.totalAttempts) * 100)
      : 0;

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <header>
        <p className="text-[11px] uppercase tracking-[0.2em] text-brass">{t("settings.eyebrow")}</p>
        <h1 className="display mt-2 text-4xl text-ivory sm:text-5xl">{t("settings.title")}</h1>
        <p className="mt-3 text-sm leading-relaxed text-muted">{t("settings.intro")}</p>
      </header>

      <section className="card p-6 sm:p-7">
        <h2 className="text-[15px] text-ivory">{t("settings.noteNamesTitle")}</h2>
        <p className="mt-1 text-sm text-muted">{t("settings.noteNamesText")}</p>
        <NoteFormatPicker />
        <p className="mt-4 text-xs leading-relaxed text-muted">
          {t("settings.octaveNote", { note: formatNote(60, format) })}
        </p>
      </section>

      <section className="card flex flex-wrap items-center justify-between gap-4 p-6 sm:p-7">
        <div>
          <h2 className="text-[15px] text-ivory">{t("settings.languageTitle")}</h2>
          <p className="mt-1 max-w-md text-sm text-muted">{t("settings.languageText")}</p>
        </div>
        <LanguageSwitch />
      </section>

      <section className="card p-6 sm:p-7">
        <h2 className="text-[15px] text-ivory">{t("settings.progressTitle")}</h2>
        <p className="mt-1 text-sm text-muted">
          {t("settings.progressText", { count: progress.totalAttempts, percent: accuracy })}
        </p>
        <div className="mt-4 flex flex-wrap gap-2">
          {!confirmReset ? (
            <button
              type="button"
              className="btn btn-ghost px-3 py-1.5 text-xs"
              onClick={() => setConfirmReset(true)}
            >
              {t("settings.reset")}
            </button>
          ) : (
            <>
              <button
                type="button"
                className="btn px-3 py-1.5 text-xs text-rose"
                onClick={() => {
                  resetProgress();
                  setConfirmReset(false);
                }}
              >
                {t("settings.resetConfirm")}
              </button>
              <button
                type="button"
                className="btn btn-quiet px-3 py-1.5 text-xs"
                onClick={() => setConfirmReset(false)}
              >
                {t("settings.cancel")}
              </button>
            </>
          )}
        </div>
      </section>

      <section className="card p-6 sm:p-7">
        <PracticeLog limit={50} showLink={false} />
      </section>

      <section className="card flex flex-wrap items-center justify-between gap-4 p-6 sm:p-7">
        <div>
          <h2 className="text-[15px] text-ivory">{t("settings.audioTitle")}</h2>
          <p className="mt-1 max-w-md text-sm text-muted">{t("settings.audioText")}</p>
        </div>
        <Link href="/setup" className="btn btn-ghost px-3 py-1.5 text-xs">
          {t("settings.audioLink")}
        </Link>
      </section>
    </div>
  );
}
