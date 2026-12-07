import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PieceView } from "@/components/PieceView";
import { pick } from "@/lib/i18n/config";
import { renderNoteText } from "@/lib/notes";
import { ALL_PIECES, allPieceBySlug, pieceNeighbours } from "@/lib/pieces";

type Params = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return ALL_PIECES.map((piece) => ({ slug: piece.slug }));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params;
  const piece = allPieceBySlug(slug);
  if (!piece) return { title: "Mozart Teacher" };
  return {
    title: `${renderNoteText(pick(piece.title, "fr"), "solfege")} — Mozart Teacher`,
    description: renderNoteText(pick(piece.hint, "fr"), "solfege"),
  };
}

export default async function PiecePage({ params }: Params) {
  const { slug } = await params;
  const piece = allPieceBySlug(slug);
  if (!piece) notFound();
  const { previous, next } = pieceNeighbours(piece);
  return <PieceView piece={piece} previous={previous} next={next} />;
}
