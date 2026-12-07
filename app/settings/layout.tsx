import type { Metadata } from "next";
import { fr } from "@/lib/i18n/messages/fr";

export const metadata: Metadata = { title: `${fr.settings.title + " — Mozart Teacher"}`, description: fr.settings.intro };

export default function SettingsLayout({ children }: { children: React.ReactNode }) {
  return children;
}
