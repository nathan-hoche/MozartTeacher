import type { Metadata } from "next";
import { fr } from "@/lib/i18n/messages/fr";
import { en } from "@/lib/i18n/messages/en";
import { getLocale } from "@/lib/i18n/server";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  const messages = locale === "en" ? en : fr;
  return { title: `${messages.ear.title} — Mozart Teacher`, description: messages.ear.intro };
}

export default function EarLayout({ children }: { children: React.ReactNode }) {
  return children;
}
