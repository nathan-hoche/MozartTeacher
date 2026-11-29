"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useTranslation } from "react-i18next";
import { ImportPiece } from "@/components/ImportPiece";
import {
  PIECE_CATEGORY_KEY,
  pieceCollection,
  type Piece,
  type PieceCategory,
} from "@/lib/curriculum";
import {
  exportCustomPieces,
  importCustomPieces,
  loadCustomPieces,
  removeCustomPiece,
} from "@/lib/custom-pieces";
import { EXERCISES } from "@/lib/exercises";
import { useLocale } from "@/lib/i18n/client";
import { pick } from "@/lib/i18n/config";
import { LIBRARY_PIECES } from "@/lib/library";
import { ALL_PIECES, COURSE_PIECES, pieceHref } from "@/lib/pieces";
import { useProgress } from "@/lib/progress";
import { getRecommendations } from "@/lib/recommendations";
import { useNoteFormat } from "@/components/NoteFormatProvider";
import { renderNoteText } from "@/lib/notes";

type Tab = "course" | "library" | "drills" | "sight" | "mine";
type LevelFilter = 0 | 1 | 2 | 3 | 4 | 5 | 6;
type CategoryFilter = "all" | PieceCategory;
type Sort = "level" | "recent" | "title";

const CATEGORIES: CategoryFilter[] = [
  "all",
  "children",
  "traditional",
  "classical",
  "christmas",
  "exercise",
];

function LevelDots({ level }: { level: 1 | 2 | 3 | 4 | 5 | 6 }) {
  return (
    <span className="flex items-center gap-1" aria-hidden="true">
      {[1, 2, 3, 4, 5, 6].map((step) => (
        <span
          key={step}
          className={`h-1.5 w-1.5 rounded-full ${step <= level ? "bg-brass" : "bg-line-strong"}`}
        />
      ))}
    </span>
  );
}

export function SongBook() {
  const { t } = useTranslation();
  const locale = useLocale();
  const format = useNoteFormat();
  const progress = useProgress();

  const [tab, setTab] = useState<Tab>("course");
  const [level, setLevel] = useState<LevelFilter>(0);
  const [category, setCategory] = useState<CategoryFilter>("all");
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState<Sort>("level");
  const [custom, setCustom] = useState<Piece[]>([]);
  const [importing, setImporting] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const jsonInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    // Deferred so the server-rendered list and hydration match.
    const id = setTimeout(() => setCustom(loadCustomPieces()), 0);
    return () => clearTimeout(id);
  }, []);

  const drills = useMemo(
    () => EXERCISES.filter((item) => !item.slug.startsWith("exercise-sight-reading-")),
    [],
  );
  const sightReading = useMemo(
    () => EXERCISES.filter((item) => item.slug.startsWith("exercise-sight-reading-")),
    [],
  );
  const source =
    tab === "course"
      ? COURSE_PIECES
      : tab === "library"
        ? LIBRARY_PIECES
        : tab === "drills"
          ? drills
          : tab === "sight"
            ? sightReading
            : custom;

  const titleOf = useCallback(
    (piece: Piece) => renderNoteText(pick(piece.title, locale), format),
    [format, locale],
  );
  const composerOf = useCallback(
    (piece: Piece) => renderNoteText(pick(piece.composer, locale), format),
    [format, locale],
  );
  const lastAtOf = (piece: Piece) => progress.lessons[piece.slug]?.lastAt ?? 0;
  const bestOf = (piece: Piece) => progress.lessons[piece.slug]?.bestAccuracy ?? 0;

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    const list = source.filter((piece) => {
      if (level !== 0 && piece.level !== level) return false;
      if (
        (tab === "course" || tab === "library") &&
        category !== "all" &&
        piece.category !== category
      ) {
        return false;
      }
      if (!needle) return true;
      return `${titleOf(piece)} ${composerOf(piece)}`
        .toLowerCase()
        .includes(needle);
    });

    return list.slice().sort((a, b) => {
      if (sort === "recent") {
        const aAt = progress.lessons[a.slug]?.lastAt ?? 0;
        const bAt = progress.lessons[b.slug]?.lastAt ?? 0;
        if (aAt !== bAt) return bAt - aAt;
      }
      const aTitle = titleOf(a);
      const bTitle = titleOf(b);
      if (sort === "title") return aTitle.localeCompare(bTitle, locale);
      // Stable sort: the source list already carries the teaching order.
      return a.level - b.level;
    });
  }, [category, composerOf, level, locale, progress.lessons, query, sort, source, tab, titleOf]);

  const recommendations = useMemo(
    () =>
      getRecommendations(
        progress,
        ALL_PIECES.filter((piece) => pieceCollection(piece) !== "exercise"),
      ),
    [progress],
  );

  const dateFormat = useMemo(
    () => new Intl.DateTimeFormat(locale, { day: "numeric", month: "short" }),
    [locale],
  );

  const showRecommendations =
    tab === "course" &&
    recommendations.length > 0 &&
    !query.trim() &&
    level === 0 &&
    category === "all" &&
    sort === "level";

  const resetFilters = () => {
    setLevel(0);
    setCategory("all");
    setQuery("");
    setSort("level");
  };

  const remove = (piece: Piece) => {
    if (!window.confirm(t("importPiece.confirmDelete"))) return;
    removeCustomPiece(piece.slug);
    setCustom(loadCustomPieces());
    setMessage(null);
  };

  const downloadBackup = () => {
    const blob = new Blob([exportCustomPieces()], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `mozart-teacher-songbook-${new Date().toISOString().slice(0, 10)}.json`;
    anchor.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    setMessage(t("songbook.exportDone"));
  };

  const importBackup = async (file: File) => {
    let text: string;
    try {
      text = await file.text();
    } catch {
      setMessage(t("songbook.importError_invalidJson"));
      return;
    }
    const result = importCustomPieces(text);
    if (result.error) {
      setMessage(t(`songbook.importError_${result.error}`));
      return;
    }
    if (result.added === 0) {
      setMessage(t("songbook.importNothing"));
      return;
    }
    setCustom(loadCustomPieces());
    setMessage(t("songbook.importDone", { count: result.added }));
  };

  const tabs: { id: Tab; label: string; count: number }[] = [
    { id: "course", label: t("songbook.tabCourse"), count: COURSE_PIECES.length },
    { id: "library", label: t("songbook.tabLibrary"), count: LIBRARY_PIECES.length },
    { id: "drills", label: t("songbook.tabDrills"), count: drills.length },
    { id: "sight", label: t("songbook.tabSightReading"), count: sightReading.length },
    { id: "mine", label: t("songbook.tabMine"), count: custom.length },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1 rounded-full border border-line p-1">
          {tabs.map((entry) => (
            <button
              key={entry.id}
              type="button"
              onClick={() => {
                setTab(entry.id);
                setMessage(null);
              }}
              aria-pressed={tab === entry.id}
              className={`rounded-full px-3 py-1.5 text-xs transition-colors ${
                tab === entry.id
                  ? "bg-white/10 text-ivory"
                  : "text-muted hover:text-ivory"
              }`}
            >
              {entry.label}
              <span className="ml-1.5 text-[10px] text-muted">{entry.count}</span>
            </button>
          ))}
        </div>
        <button
          type="button"
          className="btn btn-ghost px-3 py-1.5 text-xs"
          onClick={() => setImporting(true)}
        >
          {t("importPiece.showForm")}
        </button>
      </div>

      {tab === "library" ? (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-line bg-panel/40 px-4 py-3">
          <p className="max-w-2xl text-xs leading-relaxed text-muted">
            {t("songbook.libraryIntro")}
          </p>
          <Link href="/play/credits" className="text-xs text-brass hover:underline">
            {t("songbook.credits")}
          </Link>
        </div>
      ) : null}

      {tab === "drills" ? (
        <div className="rounded-xl border border-line bg-panel/40 px-4 py-3">
          <p className="max-w-2xl text-xs leading-relaxed text-muted">
            {t("songbook.exercisesIntro")}
          </p>
        </div>
      ) : null}

      {tab === "sight" ? (
        <div className="rounded-xl border border-line bg-panel/40 px-4 py-3">
          <p className="max-w-2xl text-xs leading-relaxed text-muted">
            {t("songbook.sightIntro")}
          </p>
        </div>
      ) : null}

      {showRecommendations ? (
        <section className="rounded-xl border border-brass/20 bg-brass/[0.03] p-4 sm:p-5">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="text-sm text-ivory">{t("songbook.forYou")}</h2>
            <span className="text-[11px] text-muted">{t("songbook.forYouHint")}</span>
          </div>
          <div className="mt-3 grid gap-2 sm:grid-cols-3">
            {recommendations.map(({ piece, reason }) => (
              <Link
                key={`${reason}-${piece.slug}`}
                href={pieceHref(piece)}
                className="rounded-lg border border-line bg-ink-2/50 p-3 transition-colors hover:border-brass/40"
              >
                <span className="text-[10px] uppercase tracking-[0.14em] text-brass">
                  {t(`songbook.recommend_${reason}`)}
                </span>
                <span className="mt-1 block truncate text-sm text-ivory">
                  {titleOf(piece)}
                </span>
                <span className="mt-0.5 block truncate text-[11px] text-muted">
                  {composerOf(piece)}
                </span>
              </Link>
            ))}
          </div>
        </section>
      ) : null}

      <div className="space-y-3">
        <div className="flex flex-wrap items-center gap-2">
          <label className="relative min-w-[200px] flex-1">
            <span className="sr-only">{t("songbook.searchPlaceholder")}</span>
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder={t("songbook.searchPlaceholder")}
              className="w-full rounded-full border border-line bg-ink-2 px-4 py-2 text-sm text-ivory outline-none placeholder:text-muted/70 focus:border-brass/60"
            />
            {query ? (
              <button
                type="button"
                onClick={() => setQuery("")}
                aria-label={t("songbook.searchClear")}
                className="absolute right-2 top-1/2 flex h-6 w-6 -translate-y-1/2 items-center justify-center rounded-full text-muted hover:bg-white/5 hover:text-ivory"
              >
                ×
              </button>
            ) : null}
          </label>
          <label className="flex items-center gap-2 text-[11px] text-muted">
            {t("songbook.sortLabel")}
            <select
              value={sort}
              onChange={(event) => setSort(event.target.value as Sort)}
              className="rounded-full border border-line bg-ink-2 px-3 py-2 text-xs text-ivory outline-none focus:border-brass/60"
            >
              <option value="level">{t("songbook.sortLevel")}</option>
              <option value="recent">{t("songbook.sortRecent")}</option>
              <option value="title">{t("songbook.sortTitle")}</option>
            </select>
          </label>
        </div>

        <div className="flex flex-wrap gap-2">
          {([0, 1, 2, 3, 4, 5, 6] as const).map((value) => (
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

        {tab !== "mine" && tab !== "drills" && tab !== "sight" ? (
          <div className="flex flex-wrap gap-2">
            {CATEGORIES.map((value) => (
              <button
                key={value}
                type="button"
                onClick={() => setCategory(value)}
                aria-pressed={category === value}
                className={`rounded-full border px-3 py-1.5 text-xs transition-colors ${
                  category === value
                    ? "border-brass/60 bg-brass/10 text-ivory"
                    : "border-line text-muted hover:border-line-strong hover:text-ivory"
                }`}
              >
                {value === "all"
                  ? t("songbook.categoryAll")
                  : t(`songbook.${PIECE_CATEGORY_KEY[value]}`)}
              </button>
            ))}
          </div>
        ) : null}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-[11px] text-muted">
          {t("songbook.results", { count: filtered.length })}
        </p>
        {tab === "mine" ? (
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              className="btn btn-quiet px-3 py-1.5 text-xs"
              onClick={downloadBackup}
            >
              {t("songbook.exportJson")}
            </button>
            <button
              type="button"
              className="btn btn-quiet px-3 py-1.5 text-xs"
              onClick={() => jsonInputRef.current?.click()}
            >
              {t("songbook.importJson")}
            </button>
            <input
              ref={jsonInputRef}
              type="file"
              accept="application/json,.json"
              className="sr-only"
              onChange={(event) => {
                const file = event.target.files?.[0];
                if (file) void importBackup(file);
                event.target.value = "";
              }}
            />
          </div>
        ) : null}
      </div>

      {message ? <p className="text-xs text-brass">{message}</p> : null}

      {filtered.length === 0 ? (
        <div className="rounded-xl border border-line bg-panel/40 p-8 text-center">
          <p className="display text-xl text-ivory">
            {source.length === 0 ? t("songbook.emptyMineTitle") : t("songbook.noResults")}
          </p>
          <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-muted">
            {source.length === 0
              ? t("songbook.emptyMineText")
              : t("songbook.noResultsText")}
          </p>
          {source.length === 0 && tab === "mine" ? (
            <button
              type="button"
              className="btn btn-primary mt-4 px-4 py-2 text-xs"
              onClick={() => setImporting(true)}
            >
              {t("importPiece.showForm")}
            </button>
          ) : (
            <button
              type="button"
              className="btn btn-ghost mt-4 px-4 py-2 text-xs"
              onClick={resetFilters}
            >
              {t("songbook.clearFilters")}
            </button>
          )}
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((piece) => {
            const best = bestOf(piece);
            const lastAt = lastAtOf(piece);
            const customPiece = pieceCollection(piece) === "custom";
            return (
              <div key={piece.slug} className="relative">
                <Link
                  href={pieceHref(piece)}
                  className="card group flex h-full flex-col p-5 transition-colors hover:border-brass/40"
                >
                  <div className="flex items-center justify-between gap-2 pr-6">
                    <span className="text-[10px] uppercase tracking-[0.14em] text-muted">
                      {customPiece
                        ? t("importPiece.local")
                        : t(`songbook.${PIECE_CATEGORY_KEY[piece.category]}`)}
                      {pieceCollection(piece) === "library" ? (
                        <span className="ml-1.5 text-brass/70">
                          · {t("songbook.publicDomain")}
                        </span>
                      ) : null}
                    </span>
                    <LevelDots level={piece.level} />
                  </div>

                  <h3 className="display mt-3 text-xl leading-tight text-ivory">
                    {titleOf(piece)}
                  </h3>
                  <p className="mt-1 text-xs text-muted">{composerOf(piece)}</p>

                  <div className="mt-auto flex items-end justify-between gap-2 pt-5 text-xs">
                    <span className="text-muted">
                      {t("songbook.notes", { count: piece.notes.length })}
                    </span>
                    <span className="text-right">
                      <span className={`block ${best > 0 ? "text-sage" : "text-brass"}`}>
                        {best > 0
                          ? t("songbook.best", { percent: Math.round(best * 100) })
                          : t("songbook.new")}
                      </span>
                      {lastAt > 0 ? (
                        <span className="mt-0.5 block text-[10px] text-muted">
                          {dateFormat.format(lastAt)}
                        </span>
                      ) : null}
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
      )}

      <ImportPiece
        open={importing}
        onClose={() => setImporting(false)}
        onSaved={() => {
          setCustom(loadCustomPieces());
          setTab("mine");
          setQuery("");
          setLevel(0);
          setCategory("all");
          setMessage(null);
        }}
      />
    </div>
  );
}
