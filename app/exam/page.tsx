import type { Metadata } from "next";
import { ExamIndex } from "@/components/ExamIndex";
import { fr } from "@/lib/i18n/messages/fr";

export const metadata: Metadata = { title: fr.meta.exams, description: fr.exam.intro };

export default function ExamsPage() {
  return <ExamIndex />;
}
