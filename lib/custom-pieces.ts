"use client";

import type { Piece, PieceCategory } from "@/lib/curriculum";
import { parseNoteList } from "@/lib/import/note-list";
import { MAX_IMPORTED_NOTES } from "@/lib/import/types";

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
    value.length <= MAX_IMPORTED_NOTES &&
    value.every((note) => {
      if (
        !note ||
        typeof note !== "object" ||
        !Number.isFinite((note as { midi?: number }).midi) ||
        !Number.isFinite((note as { beats?: number }).beats) ||
        (note as { beats: number }).beats <= 0 ||
        (note as { beats: number }).beats > 8 ||
        (note as { midi: number }).midi < 21 ||
        (note as { midi: number }).midi > 108
      ) {
        return false;
      }
      const midis = (note as { midis?: unknown }).midis;
      return (
        midis === undefined ||
        (Array.isArray(midis) &&
          midis.length > 0 &&
          midis.every(
            (midi) =>
              Number.isFinite(midi) &&
              (midi as number) >= 21 &&
              (midi as number) <= 108,
          ))
      );
    })
  );
}

function isMeter(value: unknown): value is [number, number] {
  return (
    Array.isArray(value) &&
    value.length === 2 &&
    Number.isInteger(value[0]) &&
    Number.isInteger(value[1]) &&
    value[0] > 0 &&
    value[0] <= 32 &&
    value[1] > 0 &&
    value[1] <= 32
  );
}

function isKeySignature(value: unknown): value is string {
  return typeof value === "string" && /^[A-G](#|b)?m?$/.test(value);
}

function isRepeats(value: unknown, noteCount: number): value is [number, number][] {
  return (
    Array.isArray(value) &&
    value.every(
      (pair) =>
        Array.isArray(pair) &&
        pair.length === 2 &&
        Number.isInteger(pair[0]) &&
        Number.isInteger(pair[1]) &&
        pair[0] >= 0 &&
        pair[1] >= pair[0] &&
        pair[1] < noteCount,
    )
  );
}

export function isValidCustomPiece(value: unknown): value is Piece {
  if (!value || typeof value !== "object") return false;
  const piece = value as Partial<Piece>;
  const notes = piece.notes;
  return (
    typeof piece.slug === "string" &&
    piece.slug.startsWith("local-") &&
    isLocalized(piece.title) &&
    isLocalized(piece.composer) &&
    isLocalized(piece.hint) &&
    isNoteArray(notes) &&
    (piece.left === undefined ||
      (Array.isArray(piece.left) && piece.left.length === 0) ||
      isNoteArray(piece.left)) &&
    (piece.meter === undefined || isMeter(piece.meter)) &&
    (piece.keySignature === undefined || isKeySignature(piece.keySignature)) &&
    (piece.repeats === undefined ||
      (Array.isArray(notes) && isRepeats(piece.repeats, notes.length))) &&
    (piece.practice === undefined ||
      (Array.isArray(piece.practice) && piece.practice.every(isLocalized))) &&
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
    left: piece.left && piece.left.length > 0 ? piece.left : undefined,
    meter: piece.meter && isMeter(piece.meter) ? piece.meter : undefined,
    keySignature:
      piece.keySignature && isKeySignature(piece.keySignature)
        ? piece.keySignature
        : undefined,
    repeats:
      piece.repeats && isRepeats(piece.repeats, piece.notes.length)
        ? piece.repeats
        : undefined,
    practice:
      piece.practice && Array.isArray(piece.practice)
        ? piece.practice.filter(isLocalized)
        : undefined,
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

function save(pieces: Piece[]): boolean {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(pieces));
    return true;
  } catch {
    // Private mode / quota: report the failure instead of silently losing the piece.
    return false;
  }
}

export function addCustomPiece(piece: Piece): boolean {
  const normalised = normaliseCustomPiece(piece);
  if (!isValidCustomPiece(normalised)) return false;
  return save([...loadCustomPieces(), normalised]);
}

export function removeCustomPiece(slug: string): boolean {
  return save(loadCustomPieces().filter((piece) => piece.slug !== slug));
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

  if (additions.length > 0) {
    if (!save([...current, ...additions])) return { added: 0, error: "quota" };
  }
  return { added: additions.length };
}
