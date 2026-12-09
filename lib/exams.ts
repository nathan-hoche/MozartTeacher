import type { DrillConfig, LessonLevel } from "@/lib/curriculum";
import { EXERCISES } from "@/lib/exercises";
import type { Localized } from "@/lib/i18n/config";
import { COURSE_PIECES } from "@/lib/pieces";
import type { NoteStat, Progress, SessionKind } from "@/lib/progress";

/** What a station must reach to count as passed. */
export type StationPass = {
  accuracy: number;
  /** Reading stations also ask for a minimum pace, in seconds per note. */
  maxAvgSeconds?: number;
};

export type PlayStation = {
  kind: "repertoire" | "technique";
  id: string;
  title: Localized;
  detail: Localized;
  pieceSlug: string;
  pass: StationPass;
};

export type ReadingStation = {
  kind: "reading";
  id: string;
  title: Localized;
  detail: Localized;
  config: DrillConfig;
  pass: StationPass;
};

export type EarStation = {
  kind: "ear";
  id: string;
  title: Localized;
  detail: Localized;
  mode: "note" | "interval";
  length: number;
  pool?: number[];
  /** Interval ids from the ear-training catalog, e.g. "M3". */
  intervals?: string[];
  pass: StationPass;
};

export type ExamStation = PlayStation | ReadingStation | EarStation;
export type ExamStrand = ExamStation["kind"];

/** Message keys under `exam.*` for the four strands. */
export const STRAND_MESSAGE_KEY: Record<ExamStrand, string> = {
  repertoire: "strandRepertoire",
  technique: "strandTechnique",
  reading: "strandReading",
  ear: "strandEar",
};

export const STATION_MESSAGE_KEY: Record<ExamStrand, string> = {
  repertoire: "repertoire",
  technique: "technique",
  reading: "reading",
  ear: "ear",
};

export type LevelExam = {
  level: LessonLevel;
  title: Localized;
  subtitle: Localized;
  stations: ExamStation[];
};

export const EXAM_LEVELS: LessonLevel[] = [1, 2, 3, 4, 5, 6];

export function examKey(level: LessonLevel): string {
  return `level-${level}`;
}

export function examForLevel(level: number): LevelExam | undefined {
  return EXAMS.find((exam) => exam.level === level);
}

export const EXAMS: LevelExam[] = [
  {
    level: 1,
    title: { fr: "Contrôle de niveau 1 — Fondations", en: "Level 1 check — Foundation" },
    subtitle: {
      fr: "Trouver les notes, tenir une ligne simple, écouter.",
      en: "Find the notes, hold a simple line, listen.",
    },
    stations: [
      {
        kind: "repertoire",
        id: "repertoire",
        title: { fr: "Un premier morceau", en: "A first piece" },
        detail: {
          fr: "Jouez « Premiers pas » de bout en bout. La musique vous attend à chaque note.",
          en: "Play “First Steps” from beginning to end. The music waits at every note.",
        },
        pieceSlug: "etude-first-steps",
        pass: { accuracy: 0.8 },
      },
      {
        kind: "technique",
        id: "technique",
        title: { fr: "Position à cinq doigts", en: "Five-finger position" },
        detail: {
          fr: "Cinq doigts, cinq touches, puis retour, en {{C}}. Gardez la main ronde.",
          en: "Five fingers, five keys, then back, in {{C}}. Keep the hand rounded.",
        },
        pieceSlug: "exercise-five-finger-c",
        pass: { accuracy: 0.8 },
      },
      {
        kind: "reading",
        id: "reading",
        title: { fr: "Lire autour de {{C4}}", en: "Read around {{C4}}" },
        detail: {
          fr: "Quatre notes voisines en clé de sol, une par une.",
          en: "Four neighbouring notes in treble clef, one at a time.",
        },
        config: {
          mode: "staff",
          clef: "treble",
          pool: [60, 62, 64, 65],
          matchOctave: true,
          length: 6,
        },
        pass: { accuracy: 0.75, maxAvgSeconds: 7 },
      },
      {
        kind: "ear",
        id: "ear",
        title: { fr: "Reproduire une note", en: "Play back a note" },
        detail: {
          fr: "Écoutez, puis jouez la même touche sur votre piano.",
          en: "Listen, then play the same key on your piano.",
        },
        mode: "note",
        length: 4,
        pool: [60, 62, 64, 65, 67],
        pass: { accuracy: 0.75 },
      },
    ],
  },
  {
    level: 2,
    title: { fr: "Contrôle de niveau 2 — Lecture", en: "Level 2 check — Reading" },
    subtitle: {
      fr: "Lire une octave, lier une phrase, reconnaître une note.",
      en: "Read an octave, shape a phrase, recognise a note.",
    },
    stations: [
      {
        kind: "repertoire",
        id: "repertoire",
        title: { fr: "Une ligne liée", en: "A legato line" },
        detail: {
          fr: "« Legato Line » : une phrase continue, sans trou entre les notes.",
          en: "“Legato Line”: one continuous phrase, with no gaps between notes.",
        },
        pieceSlug: "etude-legato-line",
        pass: { accuracy: 0.8 },
      },
      {
        kind: "technique",
        id: "technique",
        title: { fr: "Cinq doigts en {{G}}", en: "Five fingers in {{G}}" },
        detail: {
          fr: "La même position à cinq doigts, transposée en {{G}}.",
          en: "The same five-finger position, transposed to {{G}}.",
        },
        pieceSlug: "exercise-five-finger-g",
        pass: { accuracy: 0.8 },
      },
      {
        kind: "reading",
        id: "reading",
        title: { fr: "Lire une octave en clé de sol", en: "Read an octave in treble clef" },
        detail: {
          fr: "De {{C4}} à {{C5}}, sans repère écrit.",
          en: "From {{C4}} up to {{C5}}, with no written names.",
        },
        config: {
          mode: "staff",
          clef: "treble",
          pool: [60, 62, 64, 65, 67, 69, 71, 72],
          matchOctave: true,
          length: 8,
        },
        pass: { accuracy: 0.75, maxAvgSeconds: 6 },
      },
      {
        kind: "ear",
        id: "ear",
        title: { fr: "Reproduire une note", en: "Play back a note" },
        detail: {
          fr: "Cinq notes, une octave. Écoutez avant de jouer.",
          en: "Five notes, one octave. Listen before you play.",
        },
        mode: "note",
        length: 5,
        pool: [60, 62, 64, 65, 67, 69, 71, 72],
        pass: { accuracy: 0.75 },
      },
    ],
  },
  {
    level: 3,
    title: { fr: "Contrôle de niveau 3 — Jeu", en: "Level 3 check — Playing" },
    subtitle: {
      fr: "Deux mains, la clé de fa, une gamme et des intervalles.",
      en: "Two hands, bass clef, a scale and intervals.",
    },
    stations: [
      {
        kind: "repertoire",
        id: "repertoire",
        title: { fr: "Un thème de sonatine", en: "A sonatina theme" },
        detail: {
          fr: "« Sonatina Theme » : une vraie phrase musicale, pas seulement des notes.",
          en: "“Sonatina Theme”: a real musical phrase, not just notes.",
        },
        pieceSlug: "etude-sonatina-theme",
        pass: { accuracy: 0.85 },
      },
      {
        kind: "technique",
        id: "technique",
        title: { fr: "La gamme majeure", en: "The major scale" },
        detail: {
          fr: "En {{C}} : une octave, passage du pouce, puis retour.",
          en: "In {{C}}: one octave, thumb under, then back.",
        },
        pieceSlug: "exercise-major-scale-c",
        pass: { accuracy: 0.85 },
      },
      {
        kind: "reading",
        id: "reading",
        title: { fr: "Lire en clé de fa", en: "Read in bass clef" },
        detail: {
          fr: "La main gauche sur la portée, de {{C3}} à {{C4}}.",
          en: "The left hand on the staff, from {{C3}} to {{C4}}.",
        },
        config: {
          mode: "staff",
          clef: "bass",
          pool: [48, 50, 52, 53, 55, 57, 59, 60],
          matchOctave: true,
          length: 8,
        },
        pass: { accuracy: 0.8, maxAvgSeconds: 6 },
      },
      {
        kind: "ear",
        id: "ear",
        title: { fr: "Reconnaître un intervalle", en: "Name an interval" },
        detail: {
          fr: "Seconde, tierce, quinte ou octave. Écoutez les deux notes.",
          en: "Second, third, fifth or octave. Listen to both notes.",
        },
        mode: "interval",
        length: 4,
        intervals: ["M2", "M3", "P5", "P8"],
        pass: { accuracy: 0.75 },
      },
    ],
  },
  {
    level: 4,
    title: { fr: "Contrôle de niveau 4 — Intermédiaire", en: "Level 4 check — Intermediate" },
    subtitle: {
      fr: "Armures, arpèges, lecture élargie et oreille plus fine.",
      en: "Key signatures, arpeggios, wider reading and a finer ear.",
    },
    stations: [
      {
        kind: "repertoire",
        id: "repertoire",
        title: { fr: "Un menuet", en: "A minuet" },
        detail: {
          fr: "L'extrait de menuet en {{G}} : phrasé, armure et tenue du tempo.",
          en: "The minuet excerpt in {{G}}: phrasing, key signature and steady tempo.",
        },
        pieceSlug: "minuet-in-g-excerpt",
        pass: { accuracy: 0.85 },
      },
      {
        kind: "technique",
        id: "technique",
        title: { fr: "Arpège majeur", en: "Major arpeggio" },
        detail: {
          fr: "En {{C}} : fondamentale, tierce, quinte, octave, puis retour.",
          en: "In {{C}}: root, third, fifth, octave, then back.",
        },
        pieceSlug: "exercise-arpeggio-c",
        pass: { accuracy: 0.85 },
      },
      {
        kind: "reading",
        id: "reading",
        title: { fr: "Lire en {{G}} majeur", en: "Read in {{G}} major" },
        detail: {
          fr: "L'armure compte : le {{F♯}} est écrit dans la tonalité.",
          en: "The key signature counts: {{F♯}} is written in the key.",
        },
        config: {
          mode: "staff",
          clef: "treble",
          keySignature: "G",
          pool: [66, 67, 69, 71, 72, 74, 76],
          matchOctave: true,
          length: 8,
        },
        pass: { accuracy: 0.8, maxAvgSeconds: 5 },
      },
      {
        kind: "ear",
        id: "ear",
        title: { fr: "Intervalles : quarte et sixte", en: "Intervals: fourth and sixth" },
        detail: {
          fr: "Six intervalles possibles, dont la quarte et la sixte.",
          en: "Six possible intervals, including the fourth and the sixth.",
        },
        mode: "interval",
        length: 5,
        intervals: ["M2", "M3", "P4", "P5", "M6", "P8"],
        pass: { accuracy: 0.8 },
      },
    ],
  },
  {
    level: 5,
    title: { fr: "Contrôle de niveau 5 — Avancé", en: "Level 5 check — Advanced" },
    subtitle: {
      fr: "Style, contrepoint, mineures et lecture dense.",
      en: "Style, counterpoint, minor keys and dense reading.",
    },
    stations: [
      {
        kind: "repertoire",
        id: "repertoire",
        title: { fr: "Un canon", en: "A canon" },
        detail: {
          fr: "L'extrait de canon en {{D}} : deux voix qui se répondent.",
          en: "The canon excerpt in {{D}}: two voices answering each other.",
        },
        pieceSlug: "canon-in-d-excerpt",
        pass: { accuracy: 0.88 },
      },
      {
        kind: "technique",
        id: "technique",
        title: { fr: "Mineure harmonique", en: "Harmonic minor" },
        detail: {
          fr: "Le septième degré monte d'un demi-ton et tire vers la tonique.",
          en: "The seventh degree rises a semitone and pulls toward the tonic.",
        },
        pieceSlug: "exercise-harmonic-minor-c",
        pass: { accuracy: 0.88 },
      },
      {
        kind: "reading",
        id: "reading",
        title: { fr: "Lire en {{F}} majeur, clé de fa", en: "Read in {{F}} major, bass clef" },
        detail: {
          fr: "Le {{B♭}} de l'armure, dans le registre de la main gauche.",
          en: "The {{B♭}} from the key signature, in the left-hand register.",
        },
        config: {
          mode: "staff",
          clef: "bass",
          keySignature: "F",
          pool: [41, 43, 45, 46, 48, 50, 52, 53],
          matchOctave: true,
          length: 8,
        },
        pass: { accuracy: 0.8, maxAvgSeconds: 5 },
      },
      {
        kind: "ear",
        id: "ear",
        title: { fr: "Tous les intervalles", en: "Every interval" },
        detail: {
          fr: "Six intervalles, sans repère visuel. Chantez-les intérieurement.",
          en: "Six intervals, with no visual cue. Sing them inwardly.",
        },
        mode: "interval",
        length: 5,
        intervals: ["M2", "M3", "P4", "P5", "M6", "P8"],
        pass: { accuracy: 0.8 },
      },
    ],
  },
  {
    level: 6,
    title: { fr: "Contrôle de niveau 6 — Expert", en: "Level 6 check — Expert" },
    subtitle: {
      fr: "Un texte exigeant, une gamme chromatique, une lecture rapide.",
      en: "A demanding text, a chromatic scale, fast reading.",
    },
    stations: [
      {
        kind: "repertoire",
        id: "repertoire",
        title: { fr: "Une marche turque", en: "A Turkish march" },
        detail: {
          fr: "L'extrait de la Marche turque : articulation nette et tempo tenu.",
          en: "The Turkish March excerpt: clean articulation and steady tempo.",
        },
        pieceSlug: "turkish-march",
        pass: { accuracy: 0.9 },
      },
      {
        kind: "technique",
        id: "technique",
        title: { fr: "Gamme chromatique", en: "Chromatic scale" },
        detail: {
          fr: "Toutes les touches, une par une, pouce léger.",
          en: "Every key, one by one, thumb light.",
        },
        pieceSlug: "exercise-chromatic-c",
        pass: { accuracy: 0.9 },
      },
      {
        kind: "reading",
        id: "reading",
        title: { fr: "Lire en {{D}} majeur", en: "Read in {{D}} major" },
        detail: {
          fr: "Deux dièses dans l'armure, une lecture plus large.",
          en: "Two sharps in the key signature, a wider reading range.",
        },
        config: {
          mode: "staff",
          clef: "treble",
          keySignature: "D",
          pool: [62, 64, 66, 67, 69, 71, 73, 74],
          matchOctave: true,
          length: 10,
        },
        pass: { accuracy: 0.85, maxAvgSeconds: 4.5 },
      },
      {
        kind: "ear",
        id: "ear",
        title: { fr: "Intervalles, sans filet", en: "Intervals, no safety net" },
        detail: {
          fr: "Six réponses, six intervalles. C'est l'oreille qui décide.",
          en: "Six answers, six intervals. The ear decides.",
        },
        mode: "interval",
        length: 6,
        intervals: ["M2", "M3", "P4", "P5", "M6", "P8"],
        pass: { accuracy: 0.85 },
      },
    ],
  },
];

export type StrandReadiness = {
  strand: ExamStrand;
  stationId: string;
  score: number;
  ready: boolean;
  href: string;
};

function bestLessonScore(progress: Progress, slugs: string[]): number {
  return slugs.reduce(
    (best, slug) => Math.max(best, progress.lessons[slug]?.bestAccuracy ?? 0),
    0,
  );
}

function recentAverage(progress: Progress, kind: SessionKind, count = 5): number {
  const rows = progress.sessions.filter((session) => session.kind === kind).slice(0, count);
  if (rows.length === 0) return 0;
  return rows.reduce((sum, session) => sum + session.accuracy, 0) / rows.length;
}

/** Average per-note accuracy over a drill pool, using the note stats already stored. */
function notePoolScore(progress: Progress, pool: number[]): number {
  const stats = pool
    .map((midi) => progress.notes[String(midi)])
    .filter((stat): stat is NoteStat => Boolean(stat && stat.attempts >= 2));
  if (stats.length === 0) return 0;
  return stats.reduce(
    (sum, stat) => sum + stat.correct / Math.max(1, stat.attempts),
    0,
  ) / stats.length;
}

function trainingHref(station: ExamStation): string {
  if (station.kind === "reading") return "/reading";
  if (station.kind === "ear") return "/ear";
  return `/play/${station.pieceSlug}`;
}

function stationScore(
  progress: Progress,
  station: ExamStation,
  level: LessonLevel,
): number {
  if (station.kind === "reading") {
    const fromNotes = notePoolScore(progress, station.config.pool);
    return fromNotes > 0 ? fromNotes : recentAverage(progress, "reading");
  }
  if (station.kind === "ear") {
    if (station.mode === "note" && station.pool) {
      const fromNotes = notePoolScore(progress, station.pool);
      if (fromNotes > 0) return fromNotes;
    }
    return recentAverage(progress, "ear");
  }
  // Any piece or exercise at the level counts as training for that strand,
  // not only the exact station chosen for the check.
  const candidates =
    station.kind === "technique"
      ? techniquePiecesForLevel(level)
      : repertoirePiecesForLevel(level);
  const slugs =
    candidates.length > 0
      ? candidates.map((piece) => piece.slug)
      : [station.pieceSlug];
  return bestLessonScore(progress, slugs);
}

/** Readiness per strand, computed from the practice data already collected. */
export function getLevelReadiness(progress: Progress, level: LessonLevel): StrandReadiness[] {
  const exam = examForLevel(level);
  if (!exam) return [];
  const recorded = progress.exams[examKey(level)]?.stations ?? {};
  return exam.stations.map((station) => {
    const trained = stationScore(progress, station, level);
    const fromCheck = recorded[station.id]?.accuracy ?? 0;
    const score = Math.min(1, Math.max(0, trained, fromCheck));
    return {
      strand: station.kind,
      stationId: station.id,
      score,
      ready: score >= station.pass.accuracy,
      href: trainingHref(station),
    };
  });
}

/** Level exercises are missing at level 6, so fall back to the closest lower set. */
export function techniquePiecesForLevel(level: LessonLevel) {
  const exact = EXERCISES.filter((piece) => piece.level === level);
  if (exact.length > 0) return exact;
  const lower = EXERCISES.filter((piece) => piece.level <= level);
  if (lower.length === 0) return EXERCISES;
  const max = Math.max(...lower.map((piece) => piece.level));
  return lower.filter((piece) => piece.level === max);
}

/** Course pieces at a level, used by the level-check card and the exam index. */
export function repertoirePiecesForLevel(level: LessonLevel) {
  return COURSE_PIECES.filter((piece) => piece.level === level);
}
