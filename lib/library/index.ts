import { parseAbc } from "@/lib/import/abc";
import { normaliseNotes, suggestLevel } from "@/lib/import/types";
import type { Piece } from "@/lib/curriculum";
import { LIBRARY_TUNES } from "./catalog";

function buildPiece(tune: (typeof LIBRARY_TUNES)[number]): Piece | null {
  const parsed = parseAbc(tune.abc);
  if (!parsed.ok) {
    // Static content should never fail; keep the app usable if it does.
    console.warn(`[library] ${tune.slug}: ${parsed.error}`);
    return null;
  }

  const warnings = [...parsed.score.warnings];
  const notes = normaliseNotes(parsed.score.notes, warnings);
  if (notes.length === 0) {
    console.warn(`[library] ${tune.slug}: no notes after normalisation`);
    return null;
  }

  return {
    slug: tune.slug,
    title: tune.title,
    composer: tune.composer,
    category: tune.category,
    level: tune.level ?? suggestLevel(notes),
    bpm: parsed.score.bpm,
    notes,
    meter: parsed.score.meter,
    keySignature: parsed.score.keySignature,
    hint: tune.hint,
    source: tune.source,
    collection: "library",
  };
}

export const LIBRARY_PIECES: Piece[] = LIBRARY_TUNES.map(buildPiece)
  .filter((piece): piece is Piece => piece !== null)
  .sort((a, b) => a.level - b.level);

export function libraryPieceBySlug(slug: string): Piece | undefined {
  return LIBRARY_PIECES.find((piece) => piece.slug === slug);
}
