import type { Metadata } from "next";
import { fr } from "@/lib/i18n/messages/fr";

export const metadata: Metadata = { title: `${fr.ear.title}`, description: fr.ear.intro };

export default function EarLayout({ children }: { children: React.ReactNode }) {
  return children;
}
