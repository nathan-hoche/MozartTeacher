"use client";

import { useSyncExternalStore } from "react";

export type NoteStat = {
  attempts: number;
  correct: number;
  timeSum: number;
  timeCount: number;
  lastSeen: number;
};

export type LessonProgress = {
  sessions: number;
  bestAccuracy: number;
  lastAt: number;
  completed: boolean;
};

export type SessionKind = "lesson" | "reading" | "piece" | "rhythm" | "ear" | "exam";

export type PracticeSession = {
  at: number;
  kind: SessionKind;
  /** lesson / piece slug, or the tool id ("rhythm", "ear-note", ...) */
  id: string;
  accuracy: number;
  notes: number;
  /** optional display name (custom pieces, tools) */
  label?: string;
  /** average absolute timing error in milliseconds (tempo mode) */
  timing?: number;
};

export type ExamStationResult = {
  accuracy: number;
  notes: number;
  passed: boolean;
  timing?: number;
  at: number;
};

export type ExamProgress = {
  attempts: number;
  lastAt: number;
  passed: boolean;
  bestAccuracy: number;
  /** Best result per station id, kept across attempts. */
  stations: Record<string, ExamStationResult>;
};

export type Progress = {
  notes: Record<string, NoteStat>;
  lessons: Record<string, LessonProgress>;
  exams: Record<string, ExamProgress>;
  days: string[];
  totalCorrect: number;
  totalAttempts: number;
  sessions: PracticeSession[];
};

const STORAGE_KEY = "mozart-teacher.progress.v1";

const EMPTY: Progress = {
  notes: {},
  lessons: {},
  exams: {},
  days: [],
  totalCorrect: 0,
  totalAttempts: 0,
  sessions: [],
};

let cache: Progress | null = null;
const subs = new Set<() => void>();

function today(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}

function finite(value: unknown, fallback = 0): number {
  return typeof value === "number" && Number.isFinite(value) ? value : fallback;
}

function normaliseNoteStats(value: unknown): Record<string, NoteStat> {
  if (!isRecord(value)) return {};
  const out: Record<string, NoteStat> = {};
  for (const [key, stat] of Object.entries(value)) {
    if (!isRecord(stat)) continue;
    out[key] = {
      attempts: finite(stat.attempts),
      correct: finite(stat.correct),
      timeSum: finite(stat.timeSum),
      timeCount: finite(stat.timeCount),
      lastSeen: finite(stat.lastSeen),
    };
  }
  return out;
}

function normaliseLessonProgress(value: unknown): Record<string, LessonProgress> {
  if (!isRecord(value)) return {};
  const out: Record<string, LessonProgress> = {};
  for (const [key, lesson] of Object.entries(value)) {
    if (!isRecord(lesson)) continue;
    out[key] = {
      sessions: finite(lesson.sessions),
      bestAccuracy: finite(lesson.bestAccuracy),
      lastAt: finite(lesson.lastAt),
      completed: Boolean(lesson.completed),
    };
  }
  return out;
}

function normaliseExamProgress(value: unknown): Record<string, ExamProgress> {
  if (!isRecord(value)) return {};
  const out: Record<string, ExamProgress> = {};
  for (const [key, exam] of Object.entries(value)) {
    if (!isRecord(exam)) continue;
    const stations: Record<string, ExamStationResult> = {};
    if (isRecord(exam.stations)) {
      for (const [id, station] of Object.entries(exam.stations)) {
        if (!isRecord(station)) continue;
        stations[id] = {
          accuracy: finite(station.accuracy),
          notes: finite(station.notes),
          passed: Boolean(station.passed),
          timing:
            typeof station.timing === "number" && Number.isFinite(station.timing)
              ? station.timing
              : undefined,
          at: finite(station.at),
        };
      }
    }
    out[key] = {
      attempts: finite(exam.attempts),
      lastAt: finite(exam.lastAt),
      passed: Boolean(exam.passed),
      bestAccuracy: finite(exam.bestAccuracy),
      stations,
    };
  }
  return out;
}

function normaliseProgress(value: unknown): Progress {
  if (!isRecord(value)) return { ...EMPTY, notes: {}, lessons: {}, exams: {}, days: [], sessions: [] };
  return {
    notes: normaliseNoteStats(value.notes),
    lessons: normaliseLessonProgress(value.lessons),
    exams: normaliseExamProgress(value.exams),
    days: Array.isArray(value.days)
      ? value.days.filter((day): day is string => typeof day === "string").slice(-400)
      : [],
    totalCorrect: finite(value.totalCorrect),
    totalAttempts: finite(value.totalAttempts),
    sessions: Array.isArray(value.sessions)
      ? (value.sessions.filter(isRecord).slice(0, 200) as PracticeSession[])
      : [],
  };
}

function read(): Progress {
  if (cache) return cache;
  if (typeof window === "undefined") return EMPTY;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    cache = raw ? normaliseProgress(JSON.parse(raw)) : { ...EMPTY, notes: {}, lessons: {}, days: [], sessions: [] };
  } catch {
    cache = { ...EMPTY, notes: {}, lessons: {}, days: [], sessions: [] };
  }
  return cache;
}

function write(next: Progress) {
  cache = next;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Private mode / quota — keep the in-memory copy working.
  }
  subs.forEach((fn) => fn());
}

if (typeof window !== "undefined") {
  // Another tab changed progress: drop the cache so the next read sees it.
  window.addEventListener("storage", (event) => {
    if (event.key !== STORAGE_KEY) return;
    cache = null;
    read();
    subs.forEach((fn) => fn());
  });
}

export function subscribeProgress(cb: () => void) {
  subs.add(cb);
  return () => {
    subs.delete(cb);
  };
}

export function getProgress(): Progress {
  return read();
}

export function useProgress(): Progress {
  return useSyncExternalStore(subscribeProgress, getProgress, () => EMPTY);
}

export function recordAnswer(midi: number, correct: boolean, ms?: number) {
  const current = read();
  const key = String(midi);
  const prev = current.notes[key] ?? { attempts: 0, correct: 0, timeSum: 0, timeCount: 0, lastSeen: 0 };
  const next: Progress = {
    ...current,
    notes: {
      ...current.notes,
      [key]: {
        attempts: prev.attempts + 1,
        correct: prev.correct + (correct ? 1 : 0),
        timeSum: prev.timeSum + (correct && ms ? Math.min(ms, 15000) : 0),
        timeCount: prev.timeCount + (correct && ms ? 1 : 0),
        lastSeen: Date.now(),
      },
    },
    totalAttempts: current.totalAttempts + 1,
    totalCorrect: current.totalCorrect + (correct ? 1 : 0),
    days: current.days.includes(today()) ? current.days : [...current.days, today()].slice(-400),
  };
  write(next);
}

export function recordSession(
  lessonSlug: string,
  accuracy: number,
  options: {
    kind?: SessionKind;
    notes?: number;
    label?: string;
    timing?: number;
    /** False for partial runs/section loops: log the run without unlocking progress. */
    complete?: boolean;
  } = {},
) {
  const current = read();
  const prev = current.lessons[lessonSlug] ?? { sessions: 0, bestAccuracy: 0, lastAt: 0, completed: false };
  const counts = options.complete ?? true;
  const entry: PracticeSession = {
    at: Date.now(),
    kind: options.kind ?? "lesson",
    id: lessonSlug,
    accuracy,
    notes: options.notes ?? 0,
    label: options.label,
    timing: options.timing,
  };
  const next: Progress = {
    ...current,
    lessons: {
      ...current.lessons,
      [lessonSlug]: {
        sessions: prev.sessions + 1,
        bestAccuracy: counts ? Math.max(prev.bestAccuracy, accuracy) : prev.bestAccuracy,
        lastAt: Date.now(),
        completed: prev.completed || (counts && accuracy >= 0.75),
      },
    },
    sessions: [entry, ...current.sessions].slice(0, 200),
    days: current.days.includes(today()) ? current.days : [...current.days, today()].slice(-400),
  };
  write(next);
}

export function markLessonComplete(slug: string) {
  const current = read();
  const prev = current.lessons[slug] ?? { sessions: 0, bestAccuracy: 0, lastAt: 0, completed: false };
  write({
    ...current,
    lessons: {
      ...current.lessons,
      [slug]: { ...prev, completed: true, lastAt: Date.now() },
    },
    days: current.days.includes(today()) ? current.days : [...current.days, today()].slice(-400),
  });
}

/**
 * Record one full level-check attempt. Station results are merged with the
 * previous bests, so a pass is never lost, and the attempt is also written to
 * the practice log as an `exam` session.
 */
export function recordExamAttempt(
  level: number,
  results: {
    stationId: string;
    accuracy: number;
    notes: number;
    passed: boolean;
    timing?: number;
  }[],
  label?: string,
) {
  if (results.length === 0) return;
  const current = read();
  const key = `level-${level}`;
  const prev = current.exams[key] ?? {
    attempts: 0,
    lastAt: 0,
    passed: false,
    bestAccuracy: 0,
    stations: {},
  };

  const stations: Record<string, ExamStationResult> = { ...prev.stations };
  for (const result of results) {
    const before = stations[result.stationId];
    stations[result.stationId] = {
      accuracy: Math.max(before?.accuracy ?? 0, result.accuracy),
      notes: result.notes,
      passed: Boolean(before?.passed) || result.passed,
      timing: result.timing ?? before?.timing,
      at: Date.now(),
    };
  }

  const overall = results.reduce((sum, result) => sum + result.accuracy, 0) / results.length;
  const allPassed = results.every((result) => result.passed);
  const entry: PracticeSession = {
    at: Date.now(),
    kind: "exam",
    id: key,
    accuracy: overall,
    notes: results.reduce((sum, result) => sum + result.notes, 0),
    label,
  };

  write({
    ...current,
    exams: {
      ...current.exams,
      [key]: {
        attempts: prev.attempts + 1,
        lastAt: Date.now(),
        passed: prev.passed || allPassed,
        bestAccuracy: Math.max(prev.bestAccuracy, overall),
        stations,
      },
    },
    sessions: [entry, ...current.sessions].slice(0, 200),
    days: current.days.includes(today()) ? current.days : [...current.days, today()].slice(-400),
  });
}

export function resetProgress() {
  write({ ...EMPTY, notes: {}, lessons: {}, exams: {}, days: [], sessions: [] });
}

export function noteAccuracy(progress: Progress, midi: number): number | null {
  const stat = progress.notes[String(midi)];
  if (!stat || stat.attempts < 2) return null;
  return stat.correct / stat.attempts;
}

export function noteAverageTime(progress: Progress, midi: number): number | null {
  const stat = progress.notes[String(midi)];
  if (!stat || stat.timeCount === 0) return null;
  return stat.timeSum / stat.timeCount;
}

/** Consecutive days practiced, counting back from today (or yesterday if today is empty). */
export function currentStreak(progress: Progress): number {
  if (progress.days.length === 0) return 0;
  const days = new Set(progress.days);
  const cursor = new Date();
  const iso = (d: Date) =>
    `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

  if (!days.has(iso(cursor))) {
    cursor.setDate(cursor.getDate() - 1);
    if (!days.has(iso(cursor))) return 0;
  }
  let streak = 0;
  while (days.has(iso(cursor))) {
    streak++;
    cursor.setDate(cursor.getDate() - 1);
  }
  return streak;
}

/**
 * Pick the next note to drill, biased toward notes you get wrong or answer
 * slowly, while still keeping variety. `history` prevents repeats in one run.
 */
export function pickNote(pool: number[], progress: Progress, recent: number[]): number {
  const scored = pool.map((midi) => {
    const stat = progress.notes[String(midi)];
    const accuracy = stat && stat.attempts > 0 ? stat.correct / stat.attempts : 0.5;
    const speed = stat && stat.timeCount > 0 ? stat.timeSum / stat.timeCount : 3000;
    const novel = stat ? 0 : 0.6;
    let score = (1 - accuracy) * 3 + Math.min(speed / 2500, 1.6) + novel;

    const repeatIndex = recent.lastIndexOf(midi);
    if (repeatIndex >= 0) {
      const distance = recent.length - repeatIndex;
      if (distance <= 2) score -= 5;
      else if (distance <= 4) score -= 2;
    }
    return { midi, score: score + Math.random() * 0.7 };
  });

  scored.sort((a, b) => b.score - a.score);
  return scored[0].midi;
}
