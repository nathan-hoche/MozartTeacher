import { PIECES, pieceCollection, type Piece } from "@/lib/curriculum";
import { ETUDES } from "@/lib/etudes";
import { EXERCISES } from "@/lib/exercises";
import { LIBRARY_PIECES } from "@/lib/library";

/** The graded course: original course pieces plus the curated 20-etude set. */
export const COURSE_PIECES: Piece[] = [...PIECES, ...ETUDES].sort(
  (a, b) => a.level - b.level,
);

export const ALL_PIECES: Piece[] = [...COURSE_PIECES, ...LIBRARY_PIECES, ...EXERCISES];

export function allPieceBySlug(slug: string): Piece | undefined {
  return ALL_PIECES.find((piece) => piece.slug === slug);
}

export function pieceHref(piece: Piece): string {
  return pieceCollection(piece) === "custom"
    ? `/play/local/?slug=${encodeURIComponent(piece.slug)}`
    : `/play/${piece.slug}`;
}

/** Pieces in the same collection, in teaching order. */
export function collectionPieces(piece: Piece): Piece[] {
  const collection = pieceCollection(piece);
  if (collection === "library") return LIBRARY_PIECES;
  if (collection === "course") return COURSE_PIECES;
  if (collection === "exercise") return EXERCISES;
  return [];
}

export function pieceNeighbours(piece: Piece): {
  previous: Piece | null;
  next: Piece | null;
} {
  const list = collectionPieces(piece);
  const index = list.findIndex((entry) => entry.slug === piece.slug);
  return {
    previous: index > 0 ? list[index - 1] : null,
    next: index >= 0 && index < list.length - 1 ? list[index + 1] : null,
  };
}
