import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { LessonView } from "@/components/LessonView";
import { LESSONS, lessonBySlug } from "@/lib/curriculum";
import { pick } from "@/lib/i18n/config";
import { renderNoteText } from "@/lib/notes";

type Params = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return LESSONS.map((lesson) => ({ slug: lesson.slug }));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params;
  const lesson = lessonBySlug(slug);
  if (!lesson) return { title: "Mozart Teacher" };
  return {
    title: `${renderNoteText(pick(lesson.title, "fr"), "solfege")} — Mozart Teacher`,
    description: renderNoteText(pick(lesson.summary, "fr"), "solfege"),
  };
}

export default async function LessonPage({ params }: Params) {
  const { slug } = await params;
  const lesson = lessonBySlug(slug);
  if (!lesson) notFound();
  return <LessonView lesson={lesson} />;
}
