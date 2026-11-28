import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { LessonView } from "@/components/LessonView";
import { lessonBySlug } from "@/lib/curriculum";
import { pick } from "@/lib/i18n/config";
import { getLocale } from "@/lib/i18n/server";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const lesson = lessonBySlug(slug);
  if (!lesson) return { title: "Mozart Teacher" };
  const locale = await getLocale();
  return {
    title: `${pick(lesson.title, locale)} — Mozart Teacher`,
    description: pick(lesson.summary, locale),
  };
}

export default async function LessonPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const lesson = lessonBySlug(slug);
  if (!lesson) notFound();
  return <LessonView lesson={lesson} />;
}

