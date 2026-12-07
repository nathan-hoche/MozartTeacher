import type { Metadata } from "next";
import { LearnView } from "@/components/LearnView";
import { fr } from "@/lib/i18n/messages/fr";

export const metadata: Metadata = { title: fr.meta.lessons, description: fr.learn.intro };

export default function LearnPage() {
  return <LearnView />;
}
