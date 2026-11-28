import type { Metadata } from "next";
import { LearnView } from "@/components/LearnView";
import { fr } from "@/lib/i18n/messages/fr";
import { en } from "@/lib/i18n/messages/en";
import { getLocale } from "@/lib/i18n/server";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  const messages = locale === "en" ? en : fr;
  return { title: messages.meta.lessons, description: messages.learn.intro };
}

export default function LearnPage() {
  return <LearnView />;
}
