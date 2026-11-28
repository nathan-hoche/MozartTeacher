"use client";

import { useTranslation } from "react-i18next";
import { PathList } from "@/components/PathList";

export function LearnView() {
  const { t } = useTranslation();

  return (
    <div className="space-y-10">
      <header className="max-w-2xl">
        <p className="text-[11px] uppercase tracking-[0.2em] text-brass">{t("learn.eyebrow")}</p>
        <h1 className="display mt-2 text-4xl text-ivory sm:text-5xl">{t("learn.title")}</h1>
        <p className="mt-3 text-sm leading-relaxed text-muted">{t("learn.intro")}</p>
      </header>

      <PathList showHeader={false} />

      <section className="rounded-xl border border-line bg-panel/60 p-6">
        <h2 className="display text-xl text-ivory">{t("learn.howTitle")}</h2>
        <div className="mt-4 grid gap-5 text-sm leading-relaxed text-muted sm:grid-cols-3">
          {[1, 2, 3].map((index) => (
            <p key={index}>
              <span className="mb-1 block text-[11px] uppercase tracking-[0.14em] text-brass">
                {t(`learn.how${index}Title`)}
              </span>
              {t(`learn.how${index}Text`)}
            </p>
          ))}
        </div>
      </section>
    </div>
  );
}
