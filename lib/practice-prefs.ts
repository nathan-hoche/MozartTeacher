"use client";

const STORAGE_KEY = "mozart-teacher.practice.v1";

type Prefs = Record<string, { bpm?: number }>;

function read(): Prefs {
  if (typeof window === "undefined") return {};
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as Prefs;
    return parsed && typeof parsed === "object" ? parsed : {};
  } catch {
    return {};
  }
}

export function loadPracticeBpm(slug: string): number | null {
  const bpm = read()[slug]?.bpm;
  return typeof bpm === "number" && bpm >= 30 && bpm <= 220 ? Math.round(bpm) : null;
}

export function savePracticeBpm(slug: string, bpm: number) {
  if (typeof window === "undefined") return;
  try {
    const prefs = read();
    prefs[slug] = { ...prefs[slug], bpm: Math.round(bpm) };
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(prefs));
  } catch {
    // Private mode: the tempo just resets next time.
  }
}
