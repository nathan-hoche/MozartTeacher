import { LESSONS, PIECES, type Piece } from "@/lib/curriculum";
import type { Progress } from "@/lib/progress";

export type RecommendationReason = "continue" | "weak" | "next";

export type Recommendation = {
  piece: Piece;
  reason: RecommendationReason;
};

/**
 * Three small, explainable suggestions:
 *   1. the piece you last touched,
 *   2. a piece whose notes are actually weakest in your statistics,
 *   3. the next unplayed piece in the graded course.
 * Deliberately simple — no hidden model, no random shuffle.
 */
export function getRecommendations(
  progress: Progress,
  pieces: Piece[] = PIECES,
): Recommendation[] {
  if (pieces.length === 0) return [];
  const bySlug = new Map(pieces.map((piece) => [piece.slug, piece]));
  const used = new Set<string>();
  const out: Recommendation[] = [];

  const recent = progress.sessions.find(
    (session) => session.kind === "piece" && bySlug.has(session.id),
  );
  if (recent) {
    const piece = bySlug.get(recent.id);
    if (piece) {
      out.push({ piece, reason: "continue" });
      used.add(piece.slug);
    }
  }

  const completedLevels = LESSONS.filter(
    (lesson) => progress.lessons[lesson.slug]?.completed,
  ).map((lesson) => lesson.level);
  const unlocked = completedLevels.length > 0 ? Math.max(...completedLevels) : 1;

  const weak = pieces
    .filter((piece) => !used.has(piece.slug) && piece.level <= Math.min(6, unlocked + 1))
    .map((piece) => {
      const pitches = [...new Set(piece.notes.map((note) => note.midi))];
      let attempts = 0;
      let wrong = 0;
      let seen = 0;
      for (const midi of pitches) {
        const stat = progress.notes[String(midi)];
        if (!stat || stat.attempts === 0) continue;
        attempts += stat.attempts;
        wrong += stat.attempts - stat.correct;
        seen++;
      }
      const weakness = attempts > 0 ? wrong / attempts : 0;
      return { piece, weakness, attempts, seen };
    })
    .filter((entry) => entry.seen > 0 && entry.weakness > 0.12)
    .sort(
      (a, b) =>
        b.weakness * Math.log(1 + b.attempts) - a.weakness * Math.log(1 + a.attempts),
    );

  if (weak[0]) {
    out.push({ piece: weak[0].piece, reason: "weak" });
    used.add(weak[0].piece.slug);
  }

  const played = (piece: Piece) => (progress.lessons[piece.slug]?.sessions ?? 0) > 0;
  const next =
    pieces.find(
      (piece) =>
        !used.has(piece.slug) && !played(piece) && piece.level <= unlocked,
    ) ??
    pieces
      .filter((piece) => !used.has(piece.slug))
      .sort((a, b) => a.level - b.level)[0];

  if (next) out.push({ piece: next, reason: "next" });

  return out.slice(0, 3);
}
