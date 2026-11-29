"use client";

import type { Piece, PieceCategory } from "@/lib/curriculum";
import { parseNoteList } from "@/lib/import/note-list";

const STORAGE_KEY = "mozart-teacher.custom-pieces.v1";

export const parseNotes = parseNoteList;

const CATEGORIES: PieceCategory[] = ["children", "traditional", "classical", "christmas"];

function isLocalized(value: unknown): value is { fr: string; en: string } {
  if (!value || typeof value !== "object") return false;
  const entry = value as Record<string, unknown>;
  return typeof entry.fr === "string" && typeof entry.en === "string";
}

function isNoteArray(value: unknown): value is { midi: number; beats: number }[] {
  return (
    Array.isArray(value) &&
    value.length > 0 &&
    value.every((note) => {
      if (
        !note ||
        typeof note !== "object" ||
        !Number.isFinite((note as { midi?: number }).midi) ||
        !Number.isFinite((note as { beats?: number }).beats) ||
        (note as { beats: number }).beats <= 0
      ) {
        return false;
      }
      const midis = (note as { midis?: unknown }).midis;
      return (
        midis === undefined ||
        (Array.isArray(midis) &&
          midis.length > 0 &&
          midis.every((midi) => Number.isFinite(midi)))
      );
    })
  );
}

export function isValidCustomPiece(value: unknown): value is Piece {
  if (!value || typeof value !== "object") return false;
  const piece = value as Partial<Piece>;
  return (
    typeof piece.slug === "string" &&
    piece.slug.startsWith("local-") &&
    isLocalized(piece.title) &&
    isLocalized(piece.composer) &&
    isLocalized(piece.hint) &&
    isNoteArray(piece.notes) &&
    (piece.left === undefined || isNoteArray(piece.left)) &&
    typeof piece.level === "number" &&
    Number.isInteger(piece.level) &&
    piece.level >= 1 &&
    piece.level <= 6 &&
    typeof piece.bpm === "number" &&
    Number.isFinite(piece.bpm) &&
    (piece.category === undefined || CATEGORIES.includes(piece.category))
  );
}

function normaliseCustomPiece(piece: Piece): Piece {
  return {
    ...piece,
    category: piece.category ?? "traditional",
    collection: "custom",
    level: piece.level,
    bpm: Math.min(200, Math.max(40, piece.bpm)),
  };
}

export function loadCustomPieces(): Piece[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    return Array.isArray(parsed)
      ? parsed.filter(isValidCustomPiece).map(normaliseCustomPiece)
      : [];
  } catch {
    return [];
  }
}

function save(pieces: Piece[]) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(pieces));
  } catch {
    // Private mode: the piece lives for this session only.
  }
}

export function addCustomPiece(piece: Piece) {
  save([...loadCustomPieces(), normaliseCustomPiece(piece)]);
}

export function removeCustomPiece(slug: string) {
  save(loadCustomPieces().filter((piece) => piece.slug !== slug));
}

export function newCustomSlug() {
  return `local-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
}

/** Download-friendly JSON backup of everything stored in this browser. */
export function exportCustomPieces(): string {
  return JSON.stringify(
    {
      format: "mozart-teacher-songbook",
      version: 1,
      exportedAt: new Date().toISOString(),
      pieces: loadCustomPieces(),
    },
    null,
    2,
  );
}

/** Merge a backup back in, skipping duplicates instead of overwriting work. */
export function importCustomPieces(json: string): { added: number; error?: string } {
  let parsed: unknown;
  try {
    parsed = JSON.parse(json);
  } catch {
    return { added: 0, error: "invalidJson" };
  }

  const list = Array.isArray(parsed)
    ? parsed
    : parsed && typeof parsed === "object" && Array.isArray((parsed as { pieces?: unknown }).pieces)
      ? (parsed as { pieces: unknown[] }).pieces
      : null;

  if (!list) return { added: 0, error: "invalidShape" };

  const current = loadCustomPieces();
  const existing = new Set(current.map((piece) => piece.slug));
  const additions: Piece[] = [];

  for (const entry of list) {
    if (!isValidCustomPiece(entry)) continue;
    const piece = normaliseCustomPiece(entry);
    if (existing.has(piece.slug)) continue;
    existing.add(piece.slug);
    additions.push(piece);
  }

  if (additions.length > 0) save([...current, ...additions]);
  return { added: additions.length };
}
