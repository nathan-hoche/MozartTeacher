"use client";

import { useCallback, useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { Staff } from "@/components/Staff";
import {
  addCustomPiece,
  newCustomSlug,
  parseNotes,
} from "@/lib/custom-pieces";
import { importScore, type ImportedScore } from "@/lib/import";
import { midiToName } from "@/lib/music";
import type { Piece } from "@/lib/curriculum";

type Tab = "file" | "paste" | "manual";

const ACCEPT = ".abc,.xml,.musicxml,.mid,.midi,.txt";

export function ImportPiece({
  open,
  onClose,
  onSaved,
}: {
  open: boolean;
  onClose: () => void;
  onSaved: (piece: Piece) => void;
}) {
  const { t } = useTranslation();
  const [tab, setTab] = useState<Tab>("file");
  const [dragging, setDragging] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [score, setScore] = useState<ImportedScore | null>(null);
  const [title, setTitle] = useState("");
  const [composer, setComposer] = useState("");
  const [bpm, setBpm] = useState(100);
  const [paste, setPaste] = useState("");

  const [manualTitle, setManualTitle] = useState("");
  const [manualComposer, setManualComposer] = useState("");
  const [manualBpm, setManualBpm] = useState(100);
  const [manualNotes, setManualNotes] = useState("");
  const [manualLeft, setManualLeft] = useState("");
  const [manualError, setManualError] = useState<string | null>(null);

  const reset = useCallback(() => {
    setTab("file");
    setDragging(false);
    setLoading(false);
    setError(null);
    setScore(null);
    setTitle("");
    setComposer("");
    setBpm(100);
    setPaste("");
    setManualTitle("");
    setManualComposer("");
    setManualBpm(100);
    setManualNotes("");
    setManualLeft("");
    setManualError(null);
  }, []);

  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        reset();
        onClose();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", onKey);
    };
  }, [open, onClose, reset]);

  if (!open) return null;

  const close = () => {
    reset();
    onClose();
  };

  const loadFile = async (file: File) => {
    setError(null);
    setScore(null);
    if (file.size > 4 * 1024 * 1024) {
      setError(t("importPiece.errorSize"));
      return;
    }
    setLoading(true);
    try {
      const isMidi = /\.(mid|midi)$/i.test(file.name);
      const data = isMidi ? await file.arrayBuffer() : await file.text();
      const result = importScore(file.name, data);
      if (!result.ok) {
        setError(`${t("importPiece.errorParse")} ${result.error}`);
        return;
      }
      setScore(result.score);
      setTitle(result.score.title);
      setComposer(result.score.composer);
      setBpm(result.score.bpm);
    } catch {
      setError(t("importPiece.errorRead"));
    } finally {
      setLoading(false);
    }
  };

  const analysePaste = () => {
    setError(null);
    setScore(null);
    if (!paste.trim()) {
      setError(t("importPiece.errorEmpty"));
      return;
    }
    setLoading(true);
    try {
      const result = importScore("pasted.abc", paste);
      if (!result.ok) {
        setError(`${t("importPiece.errorParse")} ${result.error}`);
        return;
      }
      setScore(result.score);
      setTitle(result.score.title);
      setComposer(result.score.composer);
      setBpm(result.score.bpm);
    } catch {
      setError(t("importPiece.errorRead"));
    } finally {
      setLoading(false);
    }
  };

  const saveImported = () => {
    if (!score) return;
    const name = title.trim() || score.title || t("importPiece.untitled");
    const piece: Piece = {
      slug: newCustomSlug(),
      title: { fr: name, en: name },
      composer: {
        fr: composer.trim() || t("importPiece.localComposer"),
        en: composer.trim() || t("importPiece.localComposer"),
      },
      category: "traditional",
      level: score.level,
      bpm: bpm > 0 ? Math.min(200, Math.max(40, bpm)) : 100,
      notes: score.notes,
      left: score.left,
      meter: score.meter,
      hint: { fr: t("importPiece.hint"), en: t("importPiece.hint") },
      collection: "custom",
    };
    if (!addCustomPiece(piece)) {
      setError(t("importPiece.errorSave"));
      return;
    }
    onSaved(piece);
    close();
  };

  const saveManual = () => {
    setManualError(null);
    if (!manualTitle.trim()) {
      setManualError(t("importPiece.errorTitle"));
      return;
    }
    const right = parseNotes(manualNotes);
    if ("error" in right) {
      setManualError(
        right.error === "empty"
          ? t("importPiece.errorNotes")
          : right.error === "tooMany"
            ? t("importPiece.errorTooMany")
            : t("importPiece.errorToken", { token: right.error }),
      );
      return;
    }
    if (right.notes.length < 2) {
      setManualError(t("importPiece.errorNotes"));
      return;
    }
    const left = manualLeft.trim() ? parseNotes(manualLeft) : null;
    if (left && "error" in left) {
      setManualError(
        left.error === "empty" || left.error === "tooMany"
          ? t("importPiece.errorNotes")
          : t("importPiece.errorToken", { token: left.error }),
      );
      return;
    }

    const name = manualTitle.trim();
    const piece: Piece = {
      slug: newCustomSlug(),
      title: { fr: name, en: name },
      composer: {
        fr: manualComposer.trim() || t("importPiece.localComposer"),
        en: manualComposer.trim() || t("importPiece.localComposer"),
      },
      category: "traditional",
      level: 1,
      bpm: manualBpm > 0 ? Math.min(200, Math.max(40, manualBpm)) : 100,
      notes: right.notes,
      left: left && "notes" in left ? left.notes : undefined,
      hint: { fr: t("importPiece.hint"), en: t("importPiece.hint") },
      collection: "custom",
    };
    if (!addCustomPiece(piece)) {
      setManualError(t("importPiece.errorSave"));
      return;
    }
    onSaved(piece);
    close();
  };

  const previewNotes = score?.notes.slice(0, 24) ?? [];
  const range = score
    ? {
        low: midiToName(Math.min(...score.notes.map((note) => note.midi))),
        high: midiToName(Math.max(...score.notes.map((note) => note.midi))),
      }
    : null;

  return (
    <div
      className="fixed inset-0 z-50 overflow-y-auto bg-black/70 p-3 backdrop-blur-sm sm:p-6"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) close();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="import-piece-title"
        className="card mx-auto my-2 w-full max-w-3xl p-5 sm:my-8 sm:p-7"
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-[11px] uppercase tracking-[0.18em] text-brass">
              {t("importPiece.eyebrow")}
            </p>
            <h2 id="import-piece-title" className="display mt-1 text-2xl text-ivory">
              {t("importPiece.title")}
            </h2>
            <p className="mt-1 max-w-xl text-xs leading-relaxed text-muted">
              {t("importPiece.intro")}
            </p>
          </div>
          <button
            type="button"
            onClick={close}
            aria-label={t("importPiece.close")}
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-muted transition-colors hover:bg-white/5 hover:text-ivory"
          >
            ×
          </button>
        </div>

        <div className="mt-5 flex flex-wrap gap-1 rounded-full border border-line p-1">
          {(["file", "paste", "manual"] as const).map((option) => (
            <button
              key={option}
              type="button"
              onClick={() => {
                setTab(option);
                setError(null);
                setScore(null);
              }}
              aria-pressed={tab === option}
              className={`rounded-full px-3 py-1.5 text-xs transition-colors ${
                tab === option ? "bg-white/10 text-ivory" : "text-muted hover:text-ivory"
              }`}
            >
              {option === "file"
                ? t("importPiece.tabFile")
                : option === "paste"
                  ? t("importPiece.tabPaste")
                  : t("importPiece.tabManual")}
            </button>
          ))}
        </div>

        {tab === "file" ? (
          <div className="mt-5">
            <label
              onDragOver={(event) => {
                event.preventDefault();
                setDragging(true);
              }}
              onDragLeave={() => setDragging(false)}
              onDrop={(event) => {
                event.preventDefault();
                setDragging(false);
                const file = event.dataTransfer.files?.[0];
                if (file) void loadFile(file);
              }}
              className={`flex cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed px-6 py-10 text-center transition-colors ${
                dragging
                  ? "border-brass/70 bg-brass/[0.06]"
                  : "border-line-strong bg-ink-2/30 hover:border-brass/40"
              }`}
            >
              <input
                type="file"
                accept={ACCEPT}
                className="sr-only"
                onChange={(event) => {
                  const file = event.target.files?.[0];
                  if (file) void loadFile(file);
                  event.target.value = "";
                }}
              />
              <span className="display text-lg text-ivory">
                {loading ? t("importPiece.loading") : t("importPiece.dropTitle")}
              </span>
              <span className="mt-2 max-w-md text-xs leading-relaxed text-muted">
                {t("importPiece.dropHint")}
              </span>
              <span className="mt-3 rounded-full border border-line px-3 py-1 text-[11px] text-brass">
                {t("importPiece.chooseFile")}
              </span>
            </label>
            <p className="mt-2 text-center text-[11px] text-muted">
              {t("importPiece.fileFormats")}
            </p>
          </div>
        ) : null}

        {tab === "paste" ? (
          <div className="mt-5">
            <label className="block text-xs text-muted">
              {t("importPiece.pasteLabel")}
              <textarea
                value={paste}
                onChange={(event) => setPaste(event.target.value)}
                rows={7}
                placeholder={t("importPiece.pastePlaceholder")}
                className="mt-1 w-full rounded-lg border border-line bg-ink-2 px-3 py-2 font-mono text-xs leading-relaxed text-ivory outline-none focus:border-brass/60"
              />
            </label>
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <button
                type="button"
                className="btn btn-primary px-4 py-2 text-xs"
                onClick={analysePaste}
                disabled={loading}
              >
                {loading ? t("importPiece.loading") : t("importPiece.analyse")}
              </button>
              <span className="text-[11px] text-muted">{t("importPiece.pasteHint")}</span>
            </div>
          </div>
        ) : null}

        {tab === "manual" ? (
          <div className="mt-5 space-y-3">
            <div className="grid gap-3 sm:grid-cols-[1fr_1fr_120px]">
              <label className="block text-xs text-muted">
                {t("importPiece.titleField")}
                <input
                  value={manualTitle}
                  onChange={(event) => setManualTitle(event.target.value)}
                  className="mt-1 w-full rounded-lg border border-line bg-ink-2 px-3 py-2 text-sm text-ivory outline-none focus:border-brass/60"
                  placeholder={t("importPiece.titleExample")}
                />
              </label>
              <label className="block text-xs text-muted">
                {t("importPiece.composerField")}
                <input
                  value={manualComposer}
                  onChange={(event) => setManualComposer(event.target.value)}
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
                  value={manualBpm}
                  onChange={(event) => setManualBpm(Number(event.target.value))}
                  className="mt-1 w-full rounded-lg border border-line bg-ink-2 px-3 py-2 text-sm text-ivory outline-none focus:border-brass/60"
                />
              </label>
            </div>
            <label className="block text-xs text-muted">
              {t("importPiece.notesField")}
              <textarea
                value={manualNotes}
                onChange={(event) => setManualNotes(event.target.value)}
                rows={3}
                className="mt-1 w-full rounded-lg border border-line bg-ink-2 px-3 py-2 font-mono text-sm text-ivory outline-none focus:border-brass/60"
                placeholder="C4:1 D4:1 E4:1 F4:2 G4:2"
              />
            </label>
            <label className="block text-xs text-muted">
              {t("importPiece.leftField")}
              <textarea
                value={manualLeft}
                onChange={(event) => setManualLeft(event.target.value)}
                rows={2}
                className="mt-1 w-full rounded-lg border border-line bg-ink-2 px-3 py-2 font-mono text-sm text-ivory outline-none focus:border-brass/60"
                placeholder="C3:4 G2:4"
              />
            </label>
            <p className="text-[11px] leading-relaxed text-muted">{t("importPiece.format")}</p>
            {manualError ? <p className="text-xs text-rose">{manualError}</p> : null}
            <button
              type="button"
              className="btn btn-primary px-4 py-2 text-xs"
              onClick={saveManual}
            >
              {t("importPiece.save")}
            </button>
          </div>
        ) : null}

        {error ? <p className="mt-3 text-xs text-rose">{error}</p> : null}

        {score ? (
          <div className="mt-5 rounded-xl border border-brass/25 bg-brass/[0.03] p-4 sm:p-5">
            <div className="grid gap-3 sm:grid-cols-[1fr_1fr_120px]">
              <label className="block text-xs text-muted">
                {t("importPiece.titleField")}
                <input
                  value={title}
                  onChange={(event) => setTitle(event.target.value)}
                  className="mt-1 w-full rounded-lg border border-line bg-ink-2 px-3 py-2 text-sm text-ivory outline-none focus:border-brass/60"
                />
              </label>
              <label className="block text-xs text-muted">
                {t("importPiece.composerField")}
                <input
                  value={composer}
                  onChange={(event) => setComposer(event.target.value)}
                  className="mt-1 w-full rounded-lg border border-line bg-ink-2 px-3 py-2 text-sm text-ivory outline-none focus:border-brass/60"
                  placeholder={t("importPiece.localComposer")}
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

            <div className="mt-4 overflow-hidden rounded-lg border border-line bg-panel/50">
              <Staff
                notes={previewNotes.map((note) => note.midi)}
                durations={previewNotes.map((note) => note.beats)}
                clef={score.clef}
                height={120}
                maxNoteWidth={70}
              />
            </div>

            <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-muted">
              <span>
                {t("importPiece.detected", {
                  format: t(`importPiece.format_${score.format}`),
                  count: score.notes.length,
                })}
              </span>
              {range ? (
                <span>
                  {t("importPiece.range", { low: range.low, high: range.high })}
                </span>
              ) : null}
              <span>{t("importPiece.level", { level: score.level })}</span>
              <span>{t("importPiece.meter", { meter: score.meter.join("/") })}</span>
            </div>

            {score.warnings.length > 0 ? (
              <ul className="mt-3 space-y-1 text-[11px] leading-relaxed text-muted">
                {[...new Set(score.warnings)].map((warning) => (
                  <li key={warning}>· {t(`importPiece.warn_${warning}`)}</li>
                ))}
              </ul>
            ) : null}

            <div className="mt-4 flex gap-2">
              <button
                type="button"
                className="btn btn-primary px-4 py-2 text-xs"
                onClick={saveImported}
              >
                {t("importPiece.addToSongbook")}
              </button>
              <button
                type="button"
                className="btn btn-quiet px-3 py-2 text-xs"
                onClick={() => {
                  setScore(null);
                  setError(null);
                }}
              >
                {t("importPiece.cancel")}
              </button>
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}
