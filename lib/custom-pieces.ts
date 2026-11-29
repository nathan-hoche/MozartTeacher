"use client";

import type { Piece } from "@/lib/curriculum";
import { nameToMidi } from "@/lib/music";

const STORAGE_KEY = "mozart-teacher.custom-pieces.v1";

type Parsed = { notes: { midi: number; beats: number }[] } | { error: string };

/** "C4:1 D4:1 E4:2" (or comma separated) -> notes. Bare notes default to 1 beat. */
export function parseNotes(text: string): Parsed {
  const tokens = text
    .split(/[\s,;]+/)
    .map((token) => token.trim())
    .filter(Boolean);

  const notes: { midi: number; beats: number }[] = [];
  for (const token of tokens) {
    const match = /^([A-Ga-g][#b♯♭]?-?\d{1,2})(?::(\d+(?:\.\d+)?))?$/.exec(token);
    if (!match) return { error: token };
    const midi = nameToMidi(match[1]);
    if (midi === null) return { error: token };
    const beats = match[2] ? Number(match[2]) : 1;
    if (!Number.isFinite(beats) || beats <= 0 || beats > 8) return { error: token };
    notes.push({ midi, beats });
    if (notes.length > 400) return { error: token };
  }
  return { notes };
}

export function loadCustomPieces(): Piece[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as Piece[];
    return Array.isArray(parsed)
      ? parsed.filter(
          (piece) =>
            piece &&
            typeof piece.slug === "string" &&
            piece.title &&
            Array.isArray(piece.notes) &&
            piece.notes.length > 0,
        )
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
  save([...loadCustomPieces(), piece]);
}

export function removeCustomPiece(slug: string) {
  save(loadCustomPieces().filter((piece) => piece.slug !== slug));
}

export function newCustomSlug() {
  return `local-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
}
