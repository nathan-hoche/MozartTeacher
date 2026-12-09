import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ExamRunner } from "@/components/ExamRunner";
import { EXAM_LEVELS, examForLevel } from "@/lib/exams";
import { pick } from "@/lib/i18n/config";
import { renderNoteText } from "@/lib/notes";

type Params = { params: Promise<{ level: string }> };

export function generateStaticParams() {
  return EXAM_LEVELS.map((level) => ({ level: String(level) }));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { level } = await params;
  const exam = examForLevel(Number(level));
  if (!exam) return { title: "Mozart Teacher" };
  return {
    title: `${renderNoteText(pick(exam.title, "fr"), "solfege")} — Mozart Teacher`,
    description: renderNoteText(pick(exam.subtitle, "fr"), "solfege"),
  };
}

export default async function ExamPage({ params }: Params) {
  const { level } = await params;
  const exam = examForLevel(Number(level));
  if (!exam) notFound();
  return <ExamRunner exam={exam} />;
}
