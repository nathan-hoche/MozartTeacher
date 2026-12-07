import type { Metadata } from "next";
import { fr } from "@/lib/i18n/messages/fr";

export const metadata: Metadata = { title: `${fr.rhythm.title + " — Mozart Teacher"}`, description: fr.rhythm.intro };

export default function RhythmLayout({ children }: { children: React.ReactNode }) {
  return children;
}
