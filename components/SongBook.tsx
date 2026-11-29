"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useTranslation } from "react-i18next";
import { PIECES, PIECE_CATEGORY_KEY, type Piece } from "@/lib/curriculum";
import {
  addCustomPiece,
  loadCustomPieces,
  newCustomSlug,
  parseNotes,
  removeCustomPiece,
} from "@/lib/custom-pieces";
import { useLocale } from "@/lib/i18n/client";
import { pick } from "@/lib/i18n/config";
import { useProgress } from "@/lib/progress";

function LevelDots({ level }: { level: 1 | 2 | 3 }) {
  return (
    <span className="flex items-center gap-1" aria-hidden="true">
      {[1, 2, 3].map((step) => (
        <span
          key={step}
          className={`h-1.5 w-1.5 rounded-full ${step <= level ? "bg-brass" : "bg-line-strong"}`}
        />
      ))}
    </span>
  );
}

function AddPieceForm({
  onSaved,
  onClose,
}: {
  onSaved: (piece: Piece) => void;
  onClose: () => void;
}) {
  const { t } = useTranslation();
  const [title, setTitle] = useState("");
  const [composer, setComposer] = useState("");
  const [bpm, setBpm] = useState(100);
  const [notes, setNotes] = useState("");
  const [left, setLeft] = useState("");
  const [error, setError] = useState<string | null>(null);

  const save = () => {
    if (!title.trim()) {
      setError(t("importPiece.errorTitle"));
      return;
    }
    const right = parseNotes(notes);
    if ("error" in right) {
      setError(t("importPiece.errorToken", { token: right.error }));
      return;
    }
    if (right.notes.length < 2) {
      setError(t("importPiece.errorNotes"));
      return;
    }
    const leftHand = left.trim() ? parseNotes(left) : null;
    if (leftHand && "error" in leftHand) {
      setError(t("importPiece.errorToken", { token: leftHand.error }));
      return;
    }

    const piece: Piece = {
      slug: newCustomSlug(),
      title: { fr: title.trim(), en: title.trim() },
      composer: {
        fr: composer.trim() || t("importPiece.local"),
        en: composer.trim() || t("importPiece.local"),
      },
      category: "traditional",
      level: 1,
      bpm: Math.min(200, Math.max(40, bpm)),
      notes: right.notes,
      left: leftHand && "notes" in leftHand ? leftHand.notes : undefined,
      hint: { fr: t("importPiece.hint"), en: t("importPiece.hint") },
    };

    addCustomPiece(piece);
    onSaved(piece);
    setTitle("");
    setComposer("");
    setNotes("");
    setLeft("");
    setError(null);
    onClose();
  };

  return (
    <div className="rounded-xl border border-brass/25 bg-brass/[0.03] p-5 sm:p-6">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3 className="text-sm text-ivory">{t("importPiece.title")}</h3>
          <p className="mt-1 max-w-2xl text-xs leading-relaxed text-muted">
            {t("importPiece.intro")}
          </p>
        </div>
        <button type="button" className="btn btn-quiet px-2 py-1 text-xs" onClick={onClose}>
          {t("importPiece.cancel")}
        </button>
      </div>

      <div className="mt-4 grid gap-3 sm:grid-cols-[1fr_1fr_130px]">
        <label className="block text-xs text-muted">
          {t("importPiece.titleField")}
          <input
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            className="mt-1 w-full rounded-lg border border-line bg-ink-2 px-3 py-2 text-sm text-ivory outline-none focus:border-brass/60"
            placeholder={t("importPiece.titleExample")}
          />
        </label>
        <label className="block text-xs text-muted">
          {t("importPiece.composerField")}
          <input
            value={composer}
            onChange={(event) => setComposer(event.target.value)}
            className="mt-1 w-full rounded-lg border border-line bg-ink-2 px-3 py-2 text-sm text-ivory outline-none focus:border-brass/60"
            placeholder="—"
          />
        </label>
        <label className="block text-xs text-muted">
          {t("importPiece.bpmField")}
          <input
            type="number"
            min={40}
            max={200}
            value={bpm}
            onChange={(event) => setBpm(Number(event.target.value))}
            className="mt-1 w-full rounded-lg border border-line bg-ink-2 px-3 py-2 text-sm text-ivory outline-none focus:border-brass/60"
          />
        </label>
      </div>

      <label className="mt-3 block text-xs text-muted">
        {t("importPiece.notesField")}
        <textarea
          value={notes}
          onChange={(event) => setNotes(event.target.value)}
          rows={3}
          className="mt-1 w-full rounded-lg border border-line bg-ink-2 px-3 py-2 font-mono text-sm text-ivory outline-none focus:border-brass/60"
          placeholder="C4:1 D4:1 E4:1 F4:2 G4:2"
        />
      </label>

      <label className="mt-3 block text-xs text-muted">
        {t("importPiece.leftField")}
        <textarea
          value={left}
          onChange={(event) => setLeft(event.target.value)}
          rows={2}
          className="mt-1 w-full rounded-lg border border-line bg-ink-2 px-3 py-2 font-mono text-sm text-ivory outline-none focus:border-brass/60"
          placeholder="C3:4 G2:4"
        />
      </label>

      <p className="mt-2 text-[11px] leading-relaxed text-muted">{t("importPiece.format")}</p>
      {error ? <p className="mt-2 text-xs text-rose">{error}</p> : null}

      <div className="mt-4 flex gap-2">
        <button type="button" className="btn btn-primary px-4 py-2 text-xs" onClick={save}>
          {t("importPiece.save")}
        </button>
        <button type="button" className="btn btn-quiet px-3 py-2 text-xs" onClick={onClose}>
          {t("importPiece.cancel")}
        </button>
      </div>
    </div>
  );
}

export function SongBook() {
  const { t } = useTranslation();
  const locale = useLocale();
  const progress = useProgress();
  const [level, setLevel] = useState<0 | 1 | 2 | 3>(0);
  const [custom, setCustom] = useState<Piece[]>([]);
  const [adding, setAdding] = useState(false);

  useEffect(() => {
    // Deferred so the server-rendered list and hydration match.
    const id = setTimeout(() => setCustom(loadCustomPieces()), 0);
    return () => clearTimeout(id);
  }, []);

  const pieces = [...PIECES, ...custom]
    .filter((piece) => level === 0 || piece.level === level)
    .sort((a, b) => a.level - b.level);

  const isCustom = (piece: Piece) => piece.slug.startsWith("local-");

  const remove = (piece: Piece) => {
    if (!window.confirm(t("importPiece.confirmDelete"))) return;
    removeCustomPiece(piece.slug);
    setCustom(loadCustomPieces());
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {([0, 1, 2, 3] as const).map((value) => (
            <button
              key={value}
              type="button"
              onClick={() => setLevel(value)}
              aria-pressed={level === value}
              className={`rounded-full border px-3 py-1.5 text-xs transition-colors ${
                level === value
                  ? "border-brass/60 bg-brass/10 text-ivory"
                  : "border-line text-muted hover:border-line-strong hover:text-ivory"
              }`}
            >
              {value === 0 ? t("songbook.all") : t("songbook.level", { level: value })}
            </button>
          ))}
        </div>
        <button
          type="button"
          className="btn btn-ghost px-3 py-1.5 text-xs"
          onClick={() => setAdding((value) => !value)}
        >
          {t("importPiece.showForm")}
        </button>
      </div>

      {adding ? (
        <AddPieceForm
          onSaved={(piece) => setCustom((list) => [...list, piece])}
          onClose={() => setAdding(false)}
        />
      ) : null}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {pieces.map((piece) => {
          const best = progress.lessons[piece.slug]?.bestAccuracy ?? 0;
          const customPiece = isCustom(piece);
          const href = customPiece ? `/play/local/${piece.slug}` : `/play/${piece.slug}`;
          return (
            <div key={piece.slug} className="relative">
              <Link
                href={href}
                className="card group flex h-full flex-col p-5 transition-colors hover:border-brass/40"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[10px] uppercase tracking-[0.14em] text-muted">
                    {customPiece
                      ? t("importPiece.local")
                      : t(`songbook.${PIECE_CATEGORY_KEY[piece.category]}`)}
                  </span>
                  <LevelDots level={piece.level} />
                </div>

                <h3 className="display mt-3 pr-6 text-xl leading-tight text-ivory">
                  {pick(piece.title, locale)}
                </h3>
                <p className="mt-1 text-xs text-muted">{pick(piece.composer, locale)}</p>

                <div className="mt-auto flex items-center justify-between pt-5 text-xs">
                  <span className="text-muted">
                    {t("songbook.notes", { count: piece.notes.length })}
                  </span>
                  <span className={best > 0 ? "text-sage" : "text-brass"}>
                    {best > 0
                      ? t("songbook.best", { percent: Math.round(best * 100) })
                      : t("songbook.new")}
                  </span>
                </div>
              </Link>
              {customPiece ? (
                <button
                  type="button"
                  onClick={() => remove(piece)}
                  aria-label={t("importPiece.delete")}
                  title={t("importPiece.delete")}
                  className="absolute right-3 top-3 z-10 flex h-6 w-6 items-center justify-center rounded-full text-muted transition-colors hover:bg-rose/10 hover:text-rose"
                >
                  ×
                </button>
              ) : null}
            </div>
          );
        })}
      </div>
    </div>
  );
}
