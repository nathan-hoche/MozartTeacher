import type { Metadata } from "next";
import { fr } from "@/lib/i18n/messages/fr";
import { en } from "@/lib/i18n/messages/en";
import { getLocale } from "@/lib/i18n/server";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  const messages = locale === "en" ? en : fr;
  return { title: `${messages.rhythm.title} — Mozart Teacher`, description: messages.rhythm.intro };
}

export default function RhythmLayout({ children }: { children: React.ReactNode }) {
  return children;
}
