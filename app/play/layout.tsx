import type { Metadata } from "next";
import { fr } from "@/lib/i18n/messages/fr";

export const metadata: Metadata = { title: fr.meta.play, description: fr.playPage.intro };

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
