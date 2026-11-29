import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { LessonView } from "@/components/LessonView";
import { lessonBySlug } from "@/lib/curriculum";
import { pick } from "@/lib/i18n/config";
import { getLocale } from "@/lib/i18n/server";
import { renderNoteText } from "@/lib/notes";
import { getNoteFormat } from "@/lib/notes-server";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const lesson = lessonBySlug(slug);
  if (!lesson) return { title: "Mozart Teacher" };
  const locale = await getLocale();
  const noteFormat = await getNoteFormat(locale);
  return {
    title: `${renderNoteText(pick(lesson.title, locale), noteFormat)} — Mozart Teacher`,
    description: renderNoteText(pick(lesson.summary, locale), noteFormat),
  };
}

export default async function LessonPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const lesson = lessonBySlug(slug);
  if (!lesson) notFound();
  return <LessonView lesson={lesson} />;
}

