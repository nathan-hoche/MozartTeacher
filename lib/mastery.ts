import { LESSONS, LESSON_CATEGORIES, type LessonCategory } from "@/lib/curriculum";
import { EXERCISES } from "@/lib/exercises";
import { examKey, getLevelReadiness, type ExamStrand } from "@/lib/exams";
import type { Localized } from "@/lib/i18n/config";
import { LIBRARY_PIECES } from "@/lib/library";
import { COURSE_PIECES } from "@/lib/pieces";
import { getRecommendations } from "@/lib/recommendations";
import type { Progress } from "@/lib/progress";

export type CategoryMastery = {
  category: LessonCategory;
  score: number;
  lessons: number;
  completed: number;
};

export type PlanKind = "lesson" | "piece" | "exercise" | "ear" | "review" | "exam";

export type PlanItem = {
  id: string;
  kind: PlanKind;
  href: string;
  title: Localized;
  detail: Localized;
};

function round(value: number): number {
  return Math.round(value * 100) / 100;
}

/** A simple, explainable mastery score per class strand. */
export function getCategoryMastery(progress: Progress): CategoryMastery[] {
  return LESSON_CATEGORIES.map((category) => {
    const lessons = LESSONS.filter((lesson) => lesson.category === category);
    const completed = lessons.filter(
      (lesson) => progress.lessons[lesson.slug]?.completed,
    ).length;
    const score =
      lessons.length === 0
        ? 0
        : lessons.reduce((sum, lesson) => {
            const entry = progress.lessons[lesson.slug];
            if (!entry) return sum;
            return sum + Math.max(entry.bestAccuracy, entry.completed ? 0.9 : 0);
          }, 0) / lessons.length;
    return { category, score: round(score), lessons: lessons.length, completed };
  });
}

export function overallMastery(progress: Progress): number {
  const values = getCategoryMastery(progress);
  if (values.length === 0) return 0;
  return round(values.reduce((sum, entry) => sum + entry.score, 0) / values.length);
}

function unlockedLevel(progress: Progress): number {
  const completed = LESSONS.filter(
    (lesson) => progress.lessons[lesson.slug]?.completed,
  ).map((lesson) => lesson.level);
  return completed.length > 0 ? Math.max(...completed) : 1;
}

const STRAND_LABEL: Record<ExamStrand, Localized> = {
  repertoire: { fr: "le répertoire", en: "repertoire" },
  technique: { fr: "la technique", en: "technique" },
  reading: { fr: "la lecture", en: "reading" },
  ear: { fr: "l'oreille", en: "ear" },
};

/**
 * The lowest level whose lessons are all complete and whose check has not
 * passed yet. The check stays in the daily plan until it is verified.
 */
function dueLevelCheck(progress: Progress): 1 | 2 | 3 | 4 | 5 | 6 | undefined {
  for (const level of [1, 2, 3, 4, 5, 6] as const) {
    const lessons = LESSONS.filter((lesson) => lesson.level === level);
    if (lessons.length === 0) continue;
    const complete = lessons.every(
      (lesson) => progress.lessons[lesson.slug]?.completed,
    );
    if (complete && !progress.exams[examKey(level)]?.passed) return level;
  }
  return undefined;
}

function dayIndex(): number {
  const now = new Date();
  // Local calendar day, so the plan flips at the same midnight as the streak.
  return Math.floor(
    Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) / 86_400_000,
  );
}

/**
 * A short, deterministic daily plan: one lesson, one piece, one exercise,
 * one ear task, a due level check, and a review when something is below 80%.
 * The plan stays at five cards: a due check takes the review's slot.
 */
export function getDailyPlan(progress: Progress): PlanItem[] {
  const plan: PlanItem[] = [];
  const nextLesson =
    LESSONS.find((lesson) => !progress.lessons[lesson.slug]?.completed) ??
    LESSONS[LESSONS.length - 1];

  plan.push({
    id: `lesson-${nextLesson.slug}`,
    kind: "lesson",
    href: `/learn/${nextLesson.slug}`,
    title: nextLesson.title,
    detail: nextLesson.summary,
  });

  // A finished level deserves a check before the plan moves on. The item
  // stays until the check is verified, and points at the weakest strand.
  const due = dueLevelCheck(progress);
  if (due) {
    const readiness = getLevelReadiness(progress, due);
    const weakest = [...readiness]
      .filter((entry) => !entry.ready)
      .sort((a, b) => a.score - b.score)[0];
    plan.push({
      id: `exam-${due}`,
      kind: "exam",
      href: `/exam/${due}`,
      title: {
        fr: `Contrôle de niveau ${due}`,
        en: `Level ${due} check`,
      },
      detail: weakest
        ? {
            fr: `Travaillez d'abord ${STRAND_LABEL[weakest.strand].fr} (${Math.round(weakest.score * 100)} %), puis passez les quatre épreuves.`,
            en: `Work on ${STRAND_LABEL[weakest.strand].en} first (${Math.round(weakest.score * 100)}%), then run the four stations.`,
          }
        : {
            fr: "Toutes les leçons du niveau sont terminées et les quatre disciplines sont prêtes. Vérifiez-le en quatre épreuves.",
            en: "Every lesson in the level is complete and all four strands are ready. Confirm it in four stations.",
          },
    });
  }

  const repertoire = [...COURSE_PIECES, ...LIBRARY_PIECES];
  const recommendation = getRecommendations(progress, repertoire)[0];
  const piece = recommendation?.piece ?? COURSE_PIECES[0];
  plan.push({
    id: `piece-${piece.slug}`,
    kind: "piece",
    href: `/play/${piece.slug}`,
    title: piece.title,
    detail: piece.hint,
  });

  const level = unlockedLevel(progress);
  const exercises = EXERCISES.filter((entry) => entry.level <= Math.min(6, level + 1));
  const pool = exercises.length > 0 ? exercises : EXERCISES;
  const exercise = pool[dayIndex() % pool.length];
  plan.push({
    id: `exercise-${exercise.slug}`,
    kind: "exercise",
    href: `/play/${exercise.slug}`,
    title: exercise.title,
    detail: exercise.hint,
  });

  plan.push({
    id: "ear-daily",
    kind: "ear",
    href: "/ear",
    title: { fr: "Oreille : 5 minutes", en: "Ear: 5 minutes" },
    detail: {
      fr: "Une note, un intervalle ou un accord. Choisissez le mode qui vous résiste.",
      en: "A note, an interval or a chord. Pick the mode that resists you.",
    },
  });

  const reviewLesson = LESSONS.filter((lesson) => {
    if (lesson.slug === nextLesson.slug) return false;
    const entry = progress.lessons[lesson.slug];
    return entry && entry.bestAccuracy > 0 && entry.bestAccuracy < 0.8;
  })[0];
  if (reviewLesson) {
    plan.push({
      id: `review-${reviewLesson.slug}`,
      kind: "review",
      href: `/learn/${reviewLesson.slug}`,
      title: {
        fr: `Réviser : ${reviewLesson.title.fr}`,
        en: `Review: ${reviewLesson.title.en}`,
      },
      detail: {
        fr: `Votre meilleur score est ${Math.round((progress.lessons[reviewLesson.slug]?.bestAccuracy ?? 0) * 100)} %. Reprenez-le lentement.`,
        en: `Your best score is ${Math.round((progress.lessons[reviewLesson.slug]?.bestAccuracy ?? 0) * 100)}%. Take it slowly again.`,
      },
    });
  }

  // The home grid shows five cards. A due check outranks the optional review.
  if (plan.length > 5) {
    const reviewIndex = plan.findIndex((item) => item.kind === "review");
    if (reviewIndex >= 0) plan.splice(reviewIndex, 1);
  }
  while (plan.length > 5) plan.pop();

  return plan;
}
