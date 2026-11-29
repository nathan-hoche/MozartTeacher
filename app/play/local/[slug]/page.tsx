"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useTranslation } from "react-i18next";
import { Metronome } from "@/components/Metronome";
import { PlayAlong } from "@/components/PlayAlong";
import { loadCustomPieces } from "@/lib/custom-pieces";
import type { Piece } from "@/lib/curriculum";

export default function LocalPiecePage() {
  const params = useParams<{ slug: string }>();
  const { t } = useTranslation();
  const slug = Array.isArray(params.slug) ? params.slug[0] : params.slug;
  const [piece, setPiece] = useState<Piece | null | undefined>(undefined);

  useEffect(() => {
    const id = setTimeout(() => {
      const found = loadCustomPieces().find((entry) => entry.slug === slug);
      setPiece(found ?? null);
    }, 0);
    return () => clearTimeout(id);
  }, [slug]);

  if (piece === undefined) return null;

  if (piece === null) {
    return (
      <div className="mx-auto max-w-xl space-y-4 py-16 text-center">
        <p className="text-sm text-muted">{t("importPiece.notFound")}</p>
        <Link href="/play" className="btn btn-ghost">
          {t("songbook.back")}
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <Link href="/play" className="text-xs text-muted transition-colors hover:text-ivory">
        {t("songbook.back")}
      </Link>

      <PlayAlong piece={piece} />

      <div className="space-y-3 border-t border-line pt-8">
        <div>
          <h2 className="display text-xl text-ivory">{t("playPage.pulseTitle")}</h2>
          <p className="mt-1 max-w-2xl text-sm text-muted">{t("playPage.pulseText")}</p>
        </div>
        <Metronome
          initialBpm={piece.bpm > 120 ? 80 : piece.bpm}
          beatsPerBar={Math.max(1, ((piece.meter?.[0] ?? 4) * 4) / (piece.meter?.[1] ?? 4))}
        />
      </div>
    </div>
  );
}
