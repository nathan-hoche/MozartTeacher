import type { Clef } from "./music";
import type { Localized } from "./i18n/config";

export type DrillMode = "staff" | "play";

export type DrillConfig = {
  mode: DrillMode;
  clef: Clef;
  pool: number[];
  matchOctave: boolean;
  length: number;
  /** Written key signature for staff drills, e.g. "G", "Bb", "Am". */
  keySignature?: string;
  prompt?: Localized;
};

export type Block =
  | { kind: "p"; text: Localized }
  | { kind: "h"; text: Localized }
  | {
      kind: "staff";
      notes: number[];
      clef: Clef;
      caption?: Localized;
      names?: string[];
      /** note lengths in beats, for dotted and half-note examples */
      durations?: number[];
      /** chord tones for each note index; the first note is the top line */
      chords?: number[][];
      keySignature?: string;
      timeSignature?: string;
      rests?: { after: number; beats: number }[];
      ties?: [number, number][];
      slurs?: [number, number][];
      dynamics?: { index: number; mark: string }[];
      articulations?: { index: number; mark: "staccato" | "accent" | "tenuto" }[];
      ornaments?: { index: number; mark: "tr" | "mordent" | "mordentInverted" | "turn" }[];
      fingerings?: { index: number; finger: string }[];
      texts?: { index: number; text: string; position?: "above" | "below" }[];
      tuplets?: { from: number; to: number; numNotes: number; notesOccupied: number }[];
      pedal?: boolean;
      coda?: boolean;
      segno?: boolean;
      repeat?: "start" | "end" | "both";
    }
  | { kind: "keyboard"; highlight: number[]; caption?: Localized }
  | { kind: "tip"; title: Localized; text: Localized }
  | { kind: "quiz"; question: Localized; options: Localized[]; answer: number; explain: Localized }
  | { kind: "metronome" }
  | { kind: "piece"; slug: string };

/**
 * Lessons climb six levels, from absolute beginner to expert musician.
 * Pieces keep their own 1–3 grading for now; the two scales answer
 * different questions ("what should I study next?" vs "how hard is this piece?").
 */
export type Level = 1 | 2 | 3 | 4 | 5 | 6;
export type LessonLevel = Level;

export type LessonCategory =
  | "foundation"
  | "reading"
  | "rhythm"
  | "technique"
  | "theory"
  | "ear"
  | "repertoire"
  | "performance";

export const LESSON_LEVELS: LessonLevel[] = [1, 2, 3, 4, 5, 6];

export const LESSON_CATEGORIES: LessonCategory[] = [
  "foundation",
  "reading",
  "rhythm",
  "technique",
  "theory",
  "ear",
  "repertoire",
  "performance",
];

export const LESSON_CATEGORY_KEY: Record<LessonCategory, string> = {
  foundation: "categoryFoundation",
  reading: "categoryReading",
  rhythm: "categoryRhythm",
  technique: "categoryTechnique",
  theory: "categoryTheory",
  ear: "categoryEar",
  repertoire: "categoryRepertoire",
  performance: "categoryPerformance",
};

export type Lesson = {
  slug: string;
  level: LessonLevel;
  category: LessonCategory;
  minutes: number;
  title: Localized;
  summary: Localized;
  blocks: Block[];
  drill?: DrillConfig;
};

export type PieceCategory =
  | "children"
  | "traditional"
  | "classical"
  | "christmas"
  | "exercise";

export const PIECE_CATEGORY_KEY: Record<PieceCategory, string> = {
  children: "categoryChildren",
  traditional: "categoryTraditional",
  classical: "categoryClassical",
  christmas: "categoryChristmas",
  exercise: "categoryExercise",
};

export type PieceSource = {
  /** Where the melody comes from, e.g. "Traditional" or "Beethoven". */
  name: string;
  /** Licence of the transcription, not of the underlying melody. */
  license: Localized;
  /** Human-readable credit shown on the piece page and credits page. */
  attribution: Localized;
  url?: string;
};

export type Piece = {
  slug: string;
  title: Localized;
  composer: Localized;
  category: PieceCategory;
  level: Level;
  bpm: number;
  notes: { midi: number; beats: number; midis?: number[] }[];
  /** Optional written repeats, as [firstNoteIndex, lastNoteIndex] inclusive. */
  repeats?: [number, number][];
  /** optional left-hand part (simplified bass line) */
  left?: { midi: number; beats: number; midis?: number[] }[];
  hint: Localized;
  /** short, piece-specific practice steps */
  practice?: Localized[];
  /** Written key signature, e.g. "G", "D", "Am". */
  keySignature?: string;
  /** Time signature in quarter-note beats, used for phrases and labels. */
  meter?: [number, number];
  /** Where the piece lives: the graded course, the library, exercises, or this browser. */
  collection?: "course" | "library" | "custom" | "exercise";
  source?: PieceSource;
};

export function pieceCollection(
  piece: Piece,
): "course" | "library" | "custom" | "exercise" {
  if (piece.collection) return piece.collection;
  return piece.slug.startsWith("local-") ? "custom" : "course";
}

// Melodies are public-domain and deliberately simplified: right hand only,
// mostly C position, quarter/half notes. Each one was checked against at least
// two sources before being added.
export const PIECES: Piece[] = [
  {
    slug: "hot-cross-buns",
    title: { fr: "Hot Cross Buns", en: "Hot Cross Buns" },
    composer: { fr: "Traditionnel · trois notes", en: "Traditional · three notes" },
    category: "children",
    level: 1,
    bpm: 84,
    notes: [
      { midi: 64, beats: 2 },
      { midi: 62, beats: 2 },
      { midi: 60, beats: 4 },
      { midi: 64, beats: 2 },
      { midi: 62, beats: 2 },
      { midi: 60, beats: 4 },
      { midi: 60, beats: 1 },
      { midi: 60, beats: 1 },
      { midi: 62, beats: 1 },
      { midi: 62, beats: 1 },
      { midi: 64, beats: 1 },
      { midi: 64, beats: 1 },
      { midi: 64, beats: 2 },
      { midi: 64, beats: 2 },
      { midi: 62, beats: 2 },
      { midi: 60, beats: 4 },
    ],
    hint: {
      fr: "Trois notes seulement. Si vous trouvez {{C}}, vous pouvez le jouer ce soir.",
      en: "Only three notes. If you can find {{C}}, you can play this tonight.",
    },
  },
  {
    slug: "mary-had-a-little-lamb",
    title: { fr: "Mary Had a Little Lamb", en: "Mary Had a Little Lamb" },
    composer: { fr: "Comptine traditionnelle", en: "Traditional nursery rhyme" },
    category: "children",
    level: 1,
    bpm: 96,
    notes: [
      { midi: 64, beats: 1 },
      { midi: 62, beats: 1 },
      { midi: 60, beats: 1 },
      { midi: 62, beats: 1 },
      { midi: 64, beats: 1 },
      { midi: 64, beats: 1 },
      { midi: 64, beats: 2 },
      { midi: 62, beats: 1 },
      { midi: 62, beats: 1 },
      { midi: 62, beats: 2 },
      { midi: 64, beats: 1 },
      { midi: 67, beats: 1 },
      { midi: 67, beats: 2 },
      { midi: 64, beats: 1 },
      { midi: 62, beats: 1 },
      { midi: 60, beats: 1 },
      { midi: 62, beats: 1 },
      { midi: 64, beats: 1 },
      { midi: 64, beats: 1 },
      { midi: 64, beats: 2 },
      { midi: 62, beats: 1 },
      { midi: 62, beats: 1 },
      { midi: 64, beats: 1 },
      { midi: 62, beats: 1 },
      { midi: 60, beats: 4 },
    ],
    hint: {
      fr: "Une mélodie qui descend et remonte, sans jamais quitter la même position à cinq doigts.",
      en: "A tune that walks down and back up without leaving the same five-finger position.",
    },
  },
  {
    slug: "twinkle",
    title: { fr: "Ah ! vous dirai-je, maman", en: "Twinkle, Twinkle, Little Star" },
    composer: { fr: "Traditionnel français", en: "French traditional" },
    category: "children",
    level: 1,
    bpm: 100,
    notes: [
      { midi: 60, beats: 1 },
      { midi: 60, beats: 1 },
      { midi: 67, beats: 1 },
      { midi: 67, beats: 1 },
      { midi: 69, beats: 1 },
      { midi: 69, beats: 1 },
      { midi: 67, beats: 2 },
      { midi: 65, beats: 1 },
      { midi: 65, beats: 1 },
      { midi: 64, beats: 1 },
      { midi: 64, beats: 1 },
      { midi: 62, beats: 1 },
      { midi: 62, beats: 1 },
      { midi: 60, beats: 2 },
      { midi: 67, beats: 1 },
      { midi: 67, beats: 1 },
      { midi: 65, beats: 1 },
      { midi: 65, beats: 1 },
      { midi: 64, beats: 1 },
      { midi: 64, beats: 1 },
      { midi: 62, beats: 2 },
      { midi: 67, beats: 1 },
      { midi: 67, beats: 1 },
      { midi: 65, beats: 1 },
      { midi: 65, beats: 1 },
      { midi: 64, beats: 1 },
      { midi: 64, beats: 1 },
      { midi: 62, beats: 2 },
      { midi: 60, beats: 1 },
      { midi: 60, beats: 1 },
      { midi: 67, beats: 1 },
      { midi: 67, beats: 1 },
      { midi: 69, beats: 1 },
      { midi: 69, beats: 1 },
      { midi: 67, beats: 2 },
      { midi: 65, beats: 1 },
      { midi: 65, beats: 1 },
      { midi: 64, beats: 1 },
      { midi: 64, beats: 1 },
      { midi: 62, beats: 1 },
      { midi: 62, beats: 1 },
      { midi: 60, beats: 2 },
    ],
    left: [
      { midi: 48, beats: 8 },
      { midi: 53, beats: 8 },
      { midi: 48, beats: 8 },
      { midi: 43, beats: 8 },
      { midi: 48, beats: 8 },
      { midi: 48, beats: 8 },
    ],
    hint: {
      fr: "La comptine la plus utile du piano : six notes, deux phrases, et elle se répète.",
      en: "The most useful nursery rhyme on the piano: six notes, two phrases, and it repeats.",
    },
  },
  {
    slug: "frere-jacques",
    title: { fr: "Frère Jacques", en: "Frère Jacques" },
    composer: { fr: "Traditionnel français", en: "French traditional" },
    category: "children",
    level: 1,
    bpm: 108,
    notes: [
      { midi: 60, beats: 1 },
      { midi: 62, beats: 1 },
      { midi: 64, beats: 1 },
      { midi: 60, beats: 1 },
      { midi: 60, beats: 1 },
      { midi: 62, beats: 1 },
      { midi: 64, beats: 1 },
      { midi: 60, beats: 1 },
      { midi: 64, beats: 1 },
      { midi: 65, beats: 1 },
      { midi: 67, beats: 2 },
      { midi: 64, beats: 1 },
      { midi: 65, beats: 1 },
      { midi: 67, beats: 2 },
      { midi: 67, beats: 1 },
      { midi: 69, beats: 1 },
      { midi: 67, beats: 1 },
      { midi: 65, beats: 1 },
      { midi: 64, beats: 1 },
      { midi: 60, beats: 1 },
      { midi: 67, beats: 1 },
      { midi: 69, beats: 1 },
      { midi: 67, beats: 1 },
      { midi: 65, beats: 1 },
      { midi: 64, beats: 1 },
      { midi: 60, beats: 1 },
      { midi: 60, beats: 1 },
      { midi: 55, beats: 1 },
      { midi: 60, beats: 2 },
      { midi: 60, beats: 1 },
      { midi: 55, beats: 1 },
      { midi: 60, beats: 2 },
    ],
    hint: {
      fr: "Le « ding dang dong » descend sous le {{C}} central : un petit saut de la main, puis on revient.",
      en: "The “ding dang dong” dips below middle {{C}}: one small hand jump, then back up.",
    },
  },
  {
    slug: "ode-to-joy",
    title: { fr: "Ode à la joie", en: "Ode to Joy" },
    composer: { fr: "Beethoven · main droite", en: "Beethoven · right hand" },
    category: "classical",
    level: 2,
    bpm: 96,
    notes: [
      { midi: 64, beats: 1 },
      { midi: 64, beats: 1 },
      { midi: 65, beats: 1 },
      { midi: 67, beats: 1 },
      { midi: 67, beats: 1 },
      { midi: 65, beats: 1 },
      { midi: 64, beats: 1 },
      { midi: 62, beats: 1 },
      { midi: 60, beats: 1 },
      { midi: 60, beats: 1 },
      { midi: 62, beats: 1 },
      { midi: 64, beats: 1 },
      { midi: 64, beats: 1.5 },
      { midi: 62, beats: 0.5 },
      { midi: 62, beats: 2 },
    ],
    left: [
      { midi: 48, beats: 4 },
      { midi: 43, beats: 4 },
      { midi: 48, beats: 4 },
      { midi: 43, beats: 4 },
    ],
    hint: {
      fr: "La mélodie vit entre {{C4}} et {{G4}} — cinq touches blanches, aucune touche noire.",
      en: "The tune lives between {{C4}} and {{G4}} — five white keys, no black keys.",
    },
  },
  {
    slug: "london-bridge",
    title: { fr: "London Bridge", en: "London Bridge" },
    composer: { fr: "Comptine anglaise", en: "English nursery rhyme" },
    category: "children",
    level: 2,
    bpm: 108,
    notes: [
      { midi: 67, beats: 1 },
      { midi: 69, beats: 1 },
      { midi: 67, beats: 1 },
      { midi: 65, beats: 1 },
      { midi: 64, beats: 1 },
      { midi: 65, beats: 1 },
      { midi: 67, beats: 2 },
      { midi: 62, beats: 1 },
      { midi: 64, beats: 1 },
      { midi: 65, beats: 2 },
      { midi: 64, beats: 1 },
      { midi: 65, beats: 1 },
      { midi: 67, beats: 2 },
      { midi: 67, beats: 1 },
      { midi: 69, beats: 1 },
      { midi: 67, beats: 1 },
      { midi: 65, beats: 1 },
      { midi: 64, beats: 1 },
      { midi: 65, beats: 1 },
      { midi: 67, beats: 2 },
      { midi: 62, beats: 1 },
      { midi: 67, beats: 1 },
      { midi: 64, beats: 1 },
      { midi: 60, beats: 1 },
    ],
    hint: {
      fr: "Deux phrases qui alternent, avec une descente finale. Idéal pour la main droite seule.",
      en: "Two alternating phrases with a final descent. Ideal for the right hand alone.",
    },
  },
  {
    slug: "jingle-bells",
    title: { fr: "Vive le vent", en: "Jingle Bells" },
    composer: { fr: "Traditionnel de Noël", en: "Traditional Christmas" },
    category: "christmas",
    level: 2,
    bpm: 120,
    notes: [
      { midi: 64, beats: 1 },
      { midi: 64, beats: 1 },
      { midi: 64, beats: 2 },
      { midi: 64, beats: 1 },
      { midi: 64, beats: 1 },
      { midi: 64, beats: 2 },
      { midi: 64, beats: 1 },
      { midi: 67, beats: 1 },
      { midi: 60, beats: 1 },
      { midi: 62, beats: 1 },
      { midi: 64, beats: 4 },
      { midi: 65, beats: 1 },
      { midi: 65, beats: 1 },
      { midi: 65, beats: 1 },
      { midi: 65, beats: 1 },
      { midi: 65, beats: 1 },
      { midi: 64, beats: 1 },
      { midi: 64, beats: 1 },
      { midi: 64, beats: 1 },
      { midi: 64, beats: 1 },
      { midi: 62, beats: 1 },
      { midi: 62, beats: 1 },
      { midi: 64, beats: 1 },
      { midi: 62, beats: 1 },
      { midi: 67, beats: 4 },
      { midi: 64, beats: 1 },
      { midi: 64, beats: 1 },
      { midi: 64, beats: 2 },
      { midi: 64, beats: 1 },
      { midi: 64, beats: 1 },
      { midi: 64, beats: 2 },
      { midi: 64, beats: 1 },
      { midi: 67, beats: 1 },
      { midi: 60, beats: 1 },
      { midi: 62, beats: 1 },
      { midi: 64, beats: 4 },
      { midi: 65, beats: 1 },
      { midi: 65, beats: 1 },
      { midi: 65, beats: 1 },
      { midi: 65, beats: 1 },
      { midi: 65, beats: 1 },
      { midi: 64, beats: 1 },
      { midi: 64, beats: 1 },
      { midi: 64, beats: 1 },
      { midi: 64, beats: 1 },
      { midi: 67, beats: 1 },
      { midi: 67, beats: 1 },
      { midi: 65, beats: 1 },
      { midi: 62, beats: 1 },
      { midi: 60, beats: 4 },
    ],
    hint: {
      fr: "Le refrain seulement : trois notes répétées, puis une phrase qui monte. Très satisfaisant.",
      en: "The chorus only: three repeated notes, then a rising phrase. Very satisfying.",
    },
  },
  {
    slug: "row-your-boat",
    title: { fr: "Row, Row, Row Your Boat", en: "Row, Row, Row Your Boat" },
    composer: { fr: "Comptine américaine", en: "American nursery rhyme" },
    category: "children",
    level: 2,
    bpm: 92,
    notes: [
      { midi: 60, beats: 1 },
      { midi: 60, beats: 1 },
      { midi: 60, beats: 1 },
      { midi: 62, beats: 1 },
      { midi: 64, beats: 2 },
      { midi: 64, beats: 1 },
      { midi: 62, beats: 1 },
      { midi: 64, beats: 1 },
      { midi: 65, beats: 1 },
      { midi: 67, beats: 2 },
      { midi: 60, beats: 1 },
      { midi: 60, beats: 1 },
      { midi: 60, beats: 1 },
      { midi: 67, beats: 1 },
      { midi: 67, beats: 1 },
      { midi: 67, beats: 1 },
      { midi: 64, beats: 1 },
      { midi: 64, beats: 1 },
      { midi: 64, beats: 1 },
      { midi: 60, beats: 1 },
      { midi: 60, beats: 1 },
      { midi: 60, beats: 1 },
      { midi: 67, beats: 1 },
      { midi: 65, beats: 1 },
      { midi: 64, beats: 1 },
      { midi: 62, beats: 1 },
      { midi: 60, beats: 4 },
    ],
    hint: {
      fr: "Douce et régulière : la main monte puis redescend sans jamais sauter de touche.",
      en: "Soft and steady: the hand climbs and comes back without ever skipping a key.",
    },
  },
  {
    slug: "when-the-saints",
    title: { fr: "When the Saints Go Marching In", en: "When the Saints Go Marching In" },
    composer: { fr: "Spiritual traditionnel", en: "Traditional spiritual" },
    category: "traditional",
    level: 3,
    bpm: 110,
    notes: [
      { midi: 60, beats: 1 },
      { midi: 64, beats: 1 },
      { midi: 65, beats: 1 },
      { midi: 67, beats: 2 },
      { midi: 60, beats: 1 },
      { midi: 64, beats: 1 },
      { midi: 65, beats: 1 },
      { midi: 67, beats: 2 },
      { midi: 60, beats: 1 },
      { midi: 64, beats: 1 },
      { midi: 65, beats: 1 },
      { midi: 67, beats: 1 },
      { midi: 64, beats: 1 },
      { midi: 60, beats: 1 },
      { midi: 64, beats: 1 },
      { midi: 62, beats: 1 },
      { midi: 64, beats: 1 },
      { midi: 64, beats: 1 },
      { midi: 62, beats: 1 },
      { midi: 60, beats: 1 },
      { midi: 60, beats: 1 },
      { midi: 64, beats: 1 },
      { midi: 67, beats: 1 },
      { midi: 67, beats: 2 },
    ],
    hint: {
      fr: "Un thème en cinq notes avec un rythme plus souple. Jouez-le lentement d'abord.",
      en: "A five-note theme with a looser rhythm. Take it slowly at first.",
    },
  },
  {
    slug: "au-clair-de-la-lune",
    title: { fr: "Au clair de la lune", en: "Au clair de la lune" },
    composer: { fr: "Traditionnel français", en: "French traditional" },
    category: "children",
    level: 1,
    bpm: 92,
    notes: [
      { midi: 60, beats: 1 },
      { midi: 60, beats: 1 },
      { midi: 60, beats: 1 },
      { midi: 62, beats: 1 },
      { midi: 64, beats: 1 },
      { midi: 64, beats: 1 },
      { midi: 62, beats: 2 },
      { midi: 60, beats: 1 },
      { midi: 64, beats: 1 },
      { midi: 62, beats: 1 },
      { midi: 62, beats: 1 },
      { midi: 60, beats: 2 },
      { midi: 60, beats: 1 },
      { midi: 60, beats: 1 },
      { midi: 60, beats: 1 },
      { midi: 62, beats: 1 },
      { midi: 64, beats: 1 },
      { midi: 64, beats: 1 },
      { midi: 62, beats: 2 },
      { midi: 60, beats: 1 },
      { midi: 64, beats: 1 },
      { midi: 62, beats: 1 },
      { midi: 62, beats: 1 },
      { midi: 60, beats: 2 },
    ],
    left: [
      { midi: 48, beats: 8 },
      { midi: 43, beats: 6 },
      { midi: 48, beats: 8 },
      { midi: 43, beats: 6 },
    ],
    hint: {
      fr: "Deux phrases qui se répètent. Parfait pour enchaîner les doigts sans regarder le clavier.",
      en: "Two phrases that repeat. Perfect for linking the fingers without looking at the keys.",
    },
  },
  {
    slug: "old-macdonald",
    title: { fr: "Old MacDonald Had a Farm", en: "Old MacDonald Had a Farm" },
    composer: { fr: "Comptine traditionnelle", en: "Traditional nursery rhyme" },
    category: "children",
    level: 2,
    bpm: 104,
    notes: [
      { midi: 67, beats: 1 },
      { midi: 67, beats: 1 },
      { midi: 67, beats: 1 },
      { midi: 62, beats: 1 },
      { midi: 64, beats: 1 },
      { midi: 64, beats: 1 },
      { midi: 62, beats: 2 },
      { midi: 71, beats: 1 },
      { midi: 71, beats: 1 },
      { midi: 69, beats: 1 },
      { midi: 69, beats: 1 },
      { midi: 67, beats: 2 },
      { midi: 67, beats: 1 },
      { midi: 67, beats: 1 },
      { midi: 67, beats: 1 },
      { midi: 62, beats: 1 },
      { midi: 64, beats: 1 },
      { midi: 64, beats: 1 },
      { midi: 62, beats: 2 },
      { midi: 71, beats: 1 },
      { midi: 71, beats: 1 },
      { midi: 69, beats: 1 },
      { midi: 69, beats: 1 },
      { midi: 67, beats: 2 },
    ],
    left: [
      { midi: 43, beats: 8 },
      { midi: 50, beats: 8 },
      { midi: 43, beats: 8 },
      { midi: 50, beats: 4 },
    ],
    hint: {
      fr: "Cinq notes, un saut vers le haut pour « E-I-E-I-O », et beaucoup de répétition.",
      en: "Five notes, a jump up for “E-I-E-I-O”, and lots of repetition.",
    },
  },
  {
    slug: "joy-to-the-world",
    title: { fr: "Joy to the World", en: "Joy to the World" },
    composer: { fr: "Lowell Mason · d'après Händel", en: "Lowell Mason · after Handel" },
    category: "christmas",
    level: 2,
    bpm: 100,
    notes: [
      { midi: 72, beats: 1 },
      { midi: 71, beats: 1 },
      { midi: 69, beats: 1 },
      { midi: 67, beats: 1 },
      { midi: 65, beats: 1 },
      { midi: 64, beats: 1 },
      { midi: 62, beats: 1 },
      { midi: 60, beats: 1 },
      { midi: 72, beats: 1 },
      { midi: 71, beats: 1 },
      { midi: 69, beats: 1 },
      { midi: 67, beats: 1 },
      { midi: 65, beats: 1 },
      { midi: 64, beats: 1 },
      { midi: 62, beats: 1 },
      { midi: 60, beats: 2 },
    ],
    left: [
      { midi: 48, beats: 8 },
      { midi: 43, beats: 9 },
    ],
    hint: {
      fr: "Une gamme qui descend, et pourtant tout le monde la reconnaît. Idéal pour la régularité.",
      en: "A descending scale that everyone recognises. Ideal for evenness.",
    },
  },
  {
    slug: "fur-elise",
    title: { fr: "Für Elise (extrait)", en: "Für Elise (excerpt)" },
    composer: { fr: "Beethoven · extrait", en: "Beethoven · excerpt" },
    category: "classical",
    level: 3,
    bpm: 72,
    notes: [
      { midi: 76, beats: 0.5 },
      { midi: 75, beats: 0.5 },
      { midi: 76, beats: 0.5 },
      { midi: 75, beats: 0.5 },
      { midi: 76, beats: 0.5 },
      { midi: 71, beats: 0.5 },
      { midi: 74, beats: 0.5 },
      { midi: 72, beats: 0.5 },
      { midi: 69, beats: 2 },
      { midi: 76, beats: 0.5 },
      { midi: 75, beats: 0.5 },
      { midi: 76, beats: 0.5 },
      { midi: 75, beats: 0.5 },
      { midi: 76, beats: 0.5 },
      { midi: 71, beats: 0.5 },
      { midi: 74, beats: 0.5 },
      { midi: 72, beats: 0.5 },
      { midi: 69, beats: 2 },
    ],
    left: [
      { midi: 45, beats: 2 },
      { midi: 52, beats: 2 },
      { midi: 57, beats: 2 },
      { midi: 45, beats: 2 },
      { midi: 52, beats: 2 },
      { midi: 57, beats: 2 },
    ],
    hint: {
      fr: "Le motif le plus célèbre du piano, avec une touche noire. Lentement et régulièrement d'abord.",
      en: "The most famous motif on the piano, with one black key. Slowly and evenly first.",
    },
  },
  {
    slug: "chord-etude",
    title: { fr: "Étude d'accords", en: "Chord etude" },
    composer: { fr: "Mozart Teacher · exercice original", en: "Mozart Teacher · original exercise" },
    category: "classical",
    level: 4,
    bpm: 80,
    keySignature: "C",
    meter: [4, 4],
    notes: [
      { midi: 67, beats: 4, midis: [60, 64, 67] },
      { midi: 72, beats: 4, midis: [65, 69, 72] },
      { midi: 74, beats: 4, midis: [67, 71, 74] },
      { midi: 67, beats: 4, midis: [60, 64, 67] },
      { midi: 67, beats: 4, midis: [60, 64, 67] },
      { midi: 72, beats: 4, midis: [65, 69, 72] },
      { midi: 74, beats: 4, midis: [67, 71, 74] },
      { midi: 67, beats: 4, midis: [60, 64, 67] },
    ],
    hint: {
      fr: "{{C}}–{{F}}–{{G}}–{{C}} en accords. Avec un micro, l'appli écoute la note supérieure ; avec MIDI, elle vérifie les trois notes de l'accord.",
      en: "{{C}}–{{F}}–{{G}}–{{C}} as block chords. With a microphone the app listens to the top note; with MIDI it checks all three chord tones.",
    },
  },
  {
    slug: "minuet-in-g-excerpt",
    title: { fr: "Minuet en {{G}} (extrait)", en: "Minuet in {{G}} (excerpt)" },
    composer: { fr: "Petzold · extrait simplifié", en: "Petzold · simplified excerpt" },
    category: "classical",
    level: 4,
    bpm: 108,
    keySignature: "G",
    meter: [3, 4],
    repeats: [[0, 21], [22, 42]],
    notes: [
      { midi: 74, beats: 1 }, { midi: 67, beats: 1 }, { midi: 69, beats: 1 },
      { midi: 71, beats: 1 }, { midi: 72, beats: 1 }, { midi: 74, beats: 1 },
      { midi: 67, beats: 2 }, { midi: 67, beats: 1 },
      { midi: 76, beats: 1 }, { midi: 72, beats: 1 }, { midi: 74, beats: 1 },
      { midi: 76, beats: 1 }, { midi: 78, beats: 1 }, { midi: 79, beats: 1 },
      { midi: 67, beats: 2 }, { midi: 67, beats: 1 },
      { midi: 72, beats: 1 }, { midi: 74, beats: 1 }, { midi: 72, beats: 1 },
      { midi: 71, beats: 1 }, { midi: 69, beats: 1 }, { midi: 71, beats: 1 },
      { midi: 72, beats: 1 }, { midi: 71, beats: 1 }, { midi: 69, beats: 1 },
      { midi: 67, beats: 1 }, { midi: 66, beats: 1 }, { midi: 67, beats: 1 },
      { midi: 69, beats: 1 }, { midi: 71, beats: 1 }, { midi: 72, beats: 1 },
      { midi: 71, beats: 2 }, { midi: 67, beats: 1 },
      { midi: 69, beats: 1 }, { midi: 71, beats: 1 }, { midi: 72, beats: 1 },
      { midi: 71, beats: 1 }, { midi: 69, beats: 1 }, { midi: 67, beats: 1 },
      { midi: 66, beats: 1 }, { midi: 67, beats: 1 }, { midi: 69, beats: 1 },
      { midi: 67, beats: 3 },
    ],
    hint: {
      fr: "Un menuet en 3/4 : une phrase de danse, deux reprises, et le {{F♯}} de l'armure de {{G}}.",
      en: "A minuet in 3/4: one dance phrase, two repeats, and the {{F♯}} of {{G}} major.",
    },
  },
  {
    slug: "canon-in-d-excerpt",
    title: { fr: "Canon en {{D}} (extrait)", en: "Canon in {{D}} (excerpt)" },
    composer: { fr: "Pachelbel · extrait simplifié", en: "Pachelbel · simplified excerpt" },
    category: "classical",
    level: 5,
    bpm: 64,
    keySignature: "D",
    meter: [4, 4],
    repeats: [[0, 23]],
    notes: [
      { midi: 78, beats: 2 }, { midi: 76, beats: 2 },
      { midi: 74, beats: 2 }, { midi: 73, beats: 2 },
      { midi: 71, beats: 2 }, { midi: 69, beats: 2 },
      { midi: 71, beats: 2 }, { midi: 73, beats: 2 },
      { midi: 74, beats: 2 }, { midi: 73, beats: 2 },
      { midi: 71, beats: 2 }, { midi: 69, beats: 2 },
      { midi: 67, beats: 2 }, { midi: 66, beats: 2 },
      { midi: 67, beats: 2 }, { midi: 64, beats: 2 },
      { midi: 78, beats: 2 }, { midi: 76, beats: 2 },
      { midi: 74, beats: 2 }, { midi: 73, beats: 2 },
      { midi: 71, beats: 2 }, { midi: 69, beats: 2 },
      { midi: 71, beats: 2 }, { midi: 73, beats: 2 },
      { midi: 74, beats: 4 },
    ],
    hint: {
      fr: "La ligne supérieure du canon : des blanches qui descendent par degrés, avec un {{F♯}} et un {{C♯}}.",
      en: "The upper line of the canon: half notes walking down by step, with {{F♯}} and {{C♯}}.",
    },
  },
  {
    slug: "turkish-march",
    title: { fr: "Marche turque (extrait)", en: "Turkish March (excerpt)" },
    composer: { fr: "Mozart · extrait simplifié", en: "Mozart · simplified excerpt" },
    category: "classical",
    level: 6,
    bpm: 120,
    keySignature: "Am",
    meter: [2, 4],
    notes: [
      { midi: 71, beats: 0.5 }, { midi: 69, beats: 0.5 },
      { midi: 68, beats: 0.5 }, { midi: 69, beats: 0.5 },
      { midi: 72, beats: 1 }, { midi: 71, beats: 1 },
      { midi: 69, beats: 0.5 }, { midi: 68, beats: 0.5 },
      { midi: 66, beats: 0.5 }, { midi: 64, beats: 0.5 },
      { midi: 66, beats: 1 }, { midi: 68, beats: 1 },
      { midi: 69, beats: 0.5 }, { midi: 71, beats: 0.5 },
      { midi: 72, beats: 0.5 }, { midi: 74, beats: 0.5 },
      { midi: 76, beats: 1 }, { midi: 74, beats: 1 },
      { midi: 72, beats: 0.5 }, { midi: 71, beats: 0.5 },
      { midi: 69, beats: 0.5 }, { midi: 71, beats: 0.5 },
      { midi: 72, beats: 2 },
    ],
    hint: {
      fr: "Un thème rapide en {{A}} mineur : croches, demi-tons et un caractère de marche. Lentement d'abord.",
      en: "A fast {{A}} minor theme: eighth notes, semitones and a march character. Slow first.",
    },
  },
];

// Keep the library in teaching order and the prev/next links coherent.
PIECES.sort((a, b) => a.level - b.level);

export const LESSONS: Lesson[] = [
  {
    slug: "find-c",
    level: 1,
    category: "foundation",
    minutes: 6,
    title: { fr: "Trouver ses repères sur le clavier", en: "Find your way around the keys" },
    summary: {
      fr: "Les touches noires sont une carte. Apprenez à trouver {{C}} sans regarder les étiquettes.",
      en: "The black keys are a map. Learn to find {{C}} without looking at a label.",
    },
    blocks: [
      {
        kind: "p",
        text: {
          fr: "Un piano peut ressembler à un mur de touches identiques, mais c'est en réalité un motif qui se répète, avec des repères très nets. Une fois que vous voyez ces repères, trouver n'importe quelle note devient facile — et vous n'aurez jamais à mémoriser 88 touches.",
          en: "A piano can look like a wall of identical keys, but it's actually a repeating pattern with clear landmarks. Once you can see those landmarks, finding any note becomes easy — and you never have to memorise 88 keys.",
        },
      },
      {
        kind: "p",
        text: {
          fr: "Regardez les touches noires : elles ne sont jamais régulièrement espacées. Elles forment des groupes répétés de deux et de trois.",
          en: "Look at the black keys. They are never evenly spaced: they come in repeating groups of two and three.",
        },
      },
      {
        kind: "keyboard",
        highlight: [60],
        caption: {
          fr: "La touche blanche juste à gauche d'un groupe de deux touches noires, c'est {{C}}.",
          en: "The white key just left of a group of two black keys is {{C}}.",
        },
      },
      {
        kind: "tip",
        title: {
          fr: "La règle qui ouvre tout le clavier",
          en: "The one rule that unlocks the keyboard",
        },
        text: {
          fr: "{{C}} se trouve toujours sur la touche blanche immédiatement à gauche d'un groupe de deux touches noires. Trouvez un groupe de deux, avancez d'une touche blanche vers la gauche, et vous avez un {{C}}.",
          en: "{{C}} is always the white key immediately to the left of a group of two black keys. Find any group of two, step one white key to the left, and you've found a {{C}}.",
        },
      },
      {
        kind: "p",
        text: {
          fr: "Le motif se répète toutes les douze touches. Cette distance s'appelle une octave : la même note, mais plus haut ou plus bas. Le {{C}} le plus proche du milieu du clavier s'appelle le {{C}} central, ou {{C4}}.",
          en: "The pattern repeats every twelve keys. That distance is called an octave: the same note, but higher or lower. The {{C}} nearest the middle of the keyboard is called middle {{C}}, or {{C4}}.",
        },
      },
      {
        kind: "keyboard",
        highlight: [48, 60, 72],
        caption: {
          fr: "Trois {{C}} différents, séparés d'une octave. Même nom, hauteur différente.",
          en: "Three different {{C}} notes, one octave apart. Same name, different pitch.",
        },
      },
      {
        kind: "p",
        text: {
          fr: "Essayez sur votre piano : jouez les trois {{C}} ci-dessous. Écoutez comme ils sonnent comme la même note, en plus grave ou plus aigu.",
          en: "Try it on your own piano: play the three {{C}} notes below. Listen to how they sound like the same note in different sizes.",
        },
      },
    ],
    drill: {
      mode: "play",
      clef: "treble",
      pool: [48, 60, 72],
      matchOctave: true,
      length: 8,
      prompt: { fr: "Jouez la note affichée", en: "Play the note shown" },
    },
  },
  {
    slug: "note-names",
    level: 1,
    category: "foundation",
    minutes: 7,
    title: { fr: "L'alphabet musical", en: "The musical alphabet" },
    summary: {
      fr: "Sept lettres, puis ça recommence — et les deux noms de chaque touche noire.",
      en: "Seven letters, then it repeats. Plus the two names every black key has.",
    },
    blocks: [
      {
        kind: "p",
        text: {
          fr: "La musique n'utilise que sept lettres : A, B, C, D, E, F, G. Après G, on revient à A. Il n'y a pas de H. En français, on dit do, ré, mi, fa, sol, la, si : do = C, ré = D, mi = E, fa = F, sol = G, la = A, si = B. L'appli peut afficher les lettres, le solfège ou les chiffres : choisissez votre système dans les réglages.",
          en: "Music uses only seven letters: A, B, C, D, E, F, G. After G it goes straight back to A. There is no H. The app can show letters, solfège or numbers — choose your system in settings.",
        },
      },
      {
        kind: "keyboard",
        highlight: [60, 62, 64, 65, 67, 69, 71, 72],
        caption: {
          fr: "{{C}} {{D}} {{E}} {{F}} {{G}} {{A}} {{B}} — les sept touches blanches, puis {{C}} à nouveau.",
          en: "{{C}} {{D}} {{E}} {{F}} {{G}} {{A}} {{B}} — the seven white keys, then {{C}} again.",
        },
      },
      {
        kind: "p",
        text: {
          fr: "Les touches noires se nomment avec des dièses et des bémols. Un dièse (♯) monte la note d'une touche ; un bémol (♭) la descend d'une touche. La touche noire entre {{C}} et {{D}} est donc à la fois {{C♯}} et {{D♭}} — la même touche, deux noms, selon le sens dans lequel on pense.",
          en: "The black keys are named with sharps and flats. A sharp (♯) raises a note by one key; a flat (♭) lowers it by one key. So the black key between {{C}} and {{D}} is both {{C♯}} and {{D♭}} — the same key, two names, depending on which direction you're thinking.",
        },
      },
      {
        kind: "tip",
        title: { fr: "Dites le motif à voix haute", en: "Say the pattern out loud" },
        text: {
          fr: "{{C}}, {{D}}, {{E}}, {{F}}, {{G}}, {{A}}, {{B}}. Si vous êtes perdu sur le clavier, trouvez un {{C}}, puis montez les touches blanches en nommant les notes. C'est toute la carte.",
          en: "{{C}}, {{D}}, {{E}}, {{F}}, {{G}}, {{A}}, {{B}}. When you're lost on the keyboard, find a {{C}}, then walk up the white keys saying the notes. That's the whole map.",
        },
      },
      {
        kind: "quiz",
        question: {
          fr: "Quelle note vient immédiatement après {{G}} ?",
          en: "Which note comes immediately after {{G}}?",
        },
        options: [
          { fr: "H", en: "H" },
          { fr: "{{A}}", en: "{{A}}" },
          { fr: "{{F}}", en: "{{F}}" },
        ],
        answer: 1,
        explain: {
          fr: "L'alphabet musical reprend après {{G}}. La musique n'utilise que sept notes, de {{A}} à {{G}}.",
          en: "The alphabet restarts after {{G}}. Music only uses {{A}} through {{G}}.",
        },
      },
      {
        kind: "p",
        text: {
          fr: "Les chiffres indiquent de quelle version d'une note il s'agit. {{C4}} est le {{C}} central, {{C5}} le {{C}} du dessus, {{C3}} celui du dessous. Le chiffre change au {{C}}, pas au {{A}}.",
          en: "Octave numbers tell you which version of a note you mean. {{C4}} is middle {{C}}, {{C5}} is the next {{C}} up, {{C3}} the next one down. The number changes at {{C}}, not at {{A}}.",
        },
      },
    ],
    drill: {
      mode: "play",
      clef: "treble",
      pool: [60, 62, 64, 65, 67, 69, 71],
      matchOctave: true,
      length: 10,
      prompt: { fr: "Jouez cette note sur votre piano", en: "Play this note on your piano" },
    },
  },
  {
    slug: "posture-and-hand-shape",
    level: 1,
    category: "technique",
    minutes: 6,
    title: { fr: "Tenir son corps et ses mains", en: "Posture and hand shape" },
    summary: {
      fr: "La technique commence avant la première note : un banc à la bonne hauteur, des épaules libres, une main ronde.",
      en: "Technique starts before the first note: a bench at the right height, free shoulders, and a rounded hand.",
    },
    blocks: [
      {
        kind: "p",
        text: {
          fr: "Asseyez-vous près du bord du banc, les deux pieds à plat, les genoux un peu sous le clavier. Le banc doit être assez haut pour que vos avant-bras soient à peu près horizontaux : ni les épaules levées, ni les poignets cassés vers le bas.",
          en: "Sit near the front of the bench, both feet flat, knees slightly under the keyboard. The bench should be high enough that your forearms are roughly level — neither shoulders raised nor wrists bent down.",
        },
      },
      {
        kind: "p",
        text: {
          fr: "Posez les cinq doigts sur cinq touches blanches, {{C}}–{{D}}–{{E}}–{{F}}–{{G}}. Les doigts sont légèrement arrondis, les articulations visibles, le pouce sur le côté et non à plat. L'idée est une voûte : assez solide pour transmettre le poids du bras, assez souple pour ne pas se crisper.",
          en: "Rest five fingers on five white keys, {{C}}–{{D}}–{{E}}–{{F}}–{{G}}. Fingers are gently curved, knuckles visible, the thumb on its side rather than flat. Think of a small arch: firm enough to carry arm weight, loose enough not to grip.",
        },
      },
      {
        kind: "keyboard",
        highlight: [60, 62, 64, 65, 67],
        caption: {
          fr: "Position à cinq doigts : chaque doigt a sa touche, sans déplacer la main.",
          en: "A five-finger position: each finger owns one key without moving the hand.",
        },
      },
      {
        kind: "tip",
        title: { fr: "Le test de la pièce de monnaie", en: "The coin test" },
        text: {
          fr: "Imaginez une petite pièce posée sur le dos de la main : elle ne doit pas tomber quand vous jouez. Si le poignet s'affaisse ou que les doigts s'aplatissent, la pièce tomberait. Ralentissez jusqu'à ce qu'elle reste en place.",
          en: "Imagine a small coin resting on the back of your hand: it should not fall while you play. If the wrist collapses or the fingers flatten, the coin would drop. Slow down until it stays put.",
        },
      },
      {
        kind: "quiz",
        question: {
          fr: "Quelle hauteur de banc choisir ?",
          en: "How high should the bench be?",
        },
        options: [
          {
            fr: "Le plus haut possible pour dominer le clavier",
            en: "As high as possible, to lean over the keyboard",
          },
          {
            fr: "Assez haut pour que les avant-bras restent à peu près horizontaux",
            en: "High enough that the forearms stay roughly level",
          },
          {
            fr: "Le plus bas possible pour avoir les bras tendus",
            en: "As low as possible, so the arms stretch down",
          },
        ],
        answer: 1,
        explain: {
          fr: "Un avant-bras horizontal laisse le poids du bras tomber dans les doigts sans lever les épaules ni casser le poignet. C'est la position la moins fatigante pour jouer longtemps.",
          en: "Level forearms let arm weight fall into the fingers without raising the shoulders or breaking the wrist. It is the least tiring position for long practice.",
        },
      },
      {
        kind: "p",
        text: {
          fr: "Faites le tour de la question maintenant, avant de prendre une habitude : montez et descendez les cinq touches très lentement, en gardant la main ronde et les épaules basses. Deux minutes de ce travail valent mieux qu'une heure corrigée plus tard.",
          en: "Settle this now, before a habit forms: walk up and down the five keys very slowly, keeping the hand rounded and the shoulders low. Two minutes of this is worth more than an hour of correcting it later.",
        },
      },
    ],
  },
  {
    slug: "the-staff",
    level: 2,
    category: "reading",
    minutes: 7,
    title: { fr: "La portée", en: "Meet the staff" },
    summary: {
      fr: "Cinq lignes, quatre interlignes, et la règle simple qui transforme les points en notes.",
      en: "Five lines, four spaces, and the simple rule that turns dots into notes.",
    },
    blocks: [
      {
        kind: "p",
        text: {
          fr: "La musique écrite est une carte des hauteurs. Cinq lignes horizontales et les quatre espaces entre elles forment la portée. Plus haut sur la page signifie plus aigu. C'est toute l'idée.",
          en: "Written music is a map of pitch. Five horizontal lines and the four spaces between them form the staff. Higher on the page means higher in sound. That's the whole idea.",
        },
      },
      {
        kind: "staff",
        notes: [60, 62, 64, 65, 67],
        clef: "treble",
        names: ["C", "D", "E", "F", "G"],
        caption: {
          fr: "Le {{C}} central, puis {{D}} {{E}} {{F}} {{G}}. Chaque note est un cran plus haut que la précédente.",
          en: "Middle {{C}}, then {{D}} {{E}} {{F}} {{G}}. Each note is one step higher than the last.",
        },
      },
      {
        kind: "p",
        text: {
          fr: "Remarquez que monter d'un cran signifie passer à la ligne ou à l'interligne immédiatement au-dessus — jamais en sautant. Une note sur une ligne est plus grave que la note de l'interligne juste au-dessus.",
          en: "Notice that moving up one step means moving to the very next line or space — never skipping one. A note on a line is lower than the note in the space directly above it.",
        },
      },
      {
        kind: "p",
        text: {
          fr: "Le symbole au début s'appelle la clé de sol. Elle indique quelles lignes correspondent à quelles notes. La musique de la main droite s'écrit généralement en clé de sol.",
          en: "The curly symbol at the left is a treble clef. It tells you which lines are which. Music for the right hand is usually written in treble clef.",
        },
      },
      {
        kind: "tip",
        title: { fr: "Le {{C}} central pend sous la portée", en: "Middle {{C}} hangs below the staff" },
        text: {
          fr: "Le {{C}} central ne tient pas sur les cinq lignes : il s'écrit sur une petite ligne supplémentaire juste en dessous, appelée ligne supplémentaire. Si vous voyez une note traversée par une ligne sous la portée, c'est {{C4}}.",
          en: "Middle {{C}} doesn't fit on the five lines, so it sits on a short extra line just underneath, called a ledger line. If you see a note with a line through it below the staff, that's {{C4}}.",
        },
      },
      {
        kind: "staff",
        notes: [60],
        clef: "treble",
        names: ["C4"],
        caption: {
          fr: "Le {{C}} central, sur sa ligne supplémentaire.",
          en: "Middle {{C}} on its own ledger line.",
        },
      },
    ],
    drill: {
      mode: "staff",
      clef: "treble",
      pool: [60, 62, 64, 65, 67],
      matchOctave: true,
      length: 10,
      prompt: { fr: "Quelle est cette note ?", en: "Which note is this?" },
    },
  },
  {
    slug: "treble-clef",
    level: 2,
    category: "reading",
    minutes: 9,
    title: { fr: "Lire la clé de sol", en: "Reading the treble clef" },
    summary: {
      fr: "Lignes et interlignes, deux moyens mnémotechniques, et votre première vraie lecture.",
      en: "Lines and spaces, two mnemonics, and your first real reading practice.",
    },
    blocks: [
      {
        kind: "p",
        text: {
          fr: "La portée en clé de sol a cinq lignes. De bas en haut, leurs notes sont {{E}}, {{G}}, {{B}}, {{D}}, {{F}}. Beaucoup de méthodes anglophones retiennent la phrase « Every Good Boy Deserves Fudge ».",
          en: "The treble staff has five lines. From bottom to top their notes are {{E}}, {{G}}, {{B}}, {{D}}, {{F}}. Most people learn the sentence Every Good Boy Deserves Fudge.",
        },
      },
      {
        kind: "staff",
        notes: [64, 67, 71, 74, 77],
        clef: "treble",
        names: ["E", "G", "B", "D", "F"],
        caption: {
          fr: "Les cinq lignes de la portée en clé de sol.",
          en: "The five lines of the treble staff.",
        },
      },
      {
        kind: "p",
        text: {
          fr: "Les quatre interlignes forment {{F}}, {{A}}, {{C}}, {{E}} — de bas en haut.",
          en: "The four spaces spell a word: {{F}}, {{A}}, {{C}}, {{E}} — from the bottom space up.",
        },
      },
      {
        kind: "staff",
        notes: [65, 69, 72, 76],
        clef: "treble",
        names: ["F", "A", "C", "E"],
        caption: {
          fr: "Les quatre interlignes de la portée en clé de sol.",
          en: "The four spaces of the treble staff.",
        },
      },
      {
        kind: "tip",
        title: { fr: "Ne mémorisez pas, comptez", en: "Don't memorise, count" },
        text: {
          fr: "Les moyens mnémotechniques sont un raccourci, pas la compétence. La vraie compétence, c'est de compter les crans depuis une note que vous connaissez. Partez du {{C}} central, puis montez : ligne, interligne, ligne, interligne. Dans quelques jours, vous ne comptez plus, vous voyez.",
          en: "Mnemonics are a shortcut, not the skill. The real skill is counting steps from a note you know. Start at middle {{C}}, then count up: line, space, line, space. In a few days you'll stop counting and start seeing.",
        },
      },
      {
        kind: "p",
        text: {
          fr: "Lisez maintenant une octave entière : de {{C4}} à {{C5}}, toutes les touches blanches. C'est la plage utilisée par la plupart des morceaux de débutant.",
          en: "Now read a full octave: {{C4}} up to {{C5}}, all white keys. This is the range most beginner piano music uses.",
        },
      },
      {
        kind: "staff",
        notes: [60, 62, 64, 65, 67, 69, 71, 72],
        clef: "treble",
        names: ["C", "D", "E", "F", "G", "A", "B", "C"],
        caption: {
          fr: "Une octave en clé de sol.",
          en: "One octave in treble clef.",
        },
      },
    ],
    drill: {
      mode: "staff",
      clef: "treble",
      pool: [60, 62, 64, 65, 67, 69, 71, 72],
      matchOctave: true,
      length: 12,
      prompt: { fr: "Nommez-la, puis jouez-la", en: "Name it, then play it" },
    },
  },
  {
    slug: "rhythm",
    level: 2,
    category: "rhythm",
    minutes: 8,
    title: { fr: "Sentir le tempo", en: "Feel the beat" },
    summary: {
      fr: "La hauteur, c'est quelle note. Le rythme, c'est quand. Commencez par le pouls.",
      en: "Pitch is what note. Rhythm is when. Start with the pulse.",
    },
    blocks: [
      {
        kind: "p",
        text: {
          fr: "Chaque morceau a un pouls, comme un battement de cœur. On regroupe ces temps en mesures. En 4/4 — le plus courant — il y a quatre temps par mesure, comptés 1 2 3 4, avec un accent plus marqué sur le temps 1.",
          en: "Every piece of music has a pulse, like a heartbeat. We group those beats into bars. In 4/4 time — the most common — there are four beats in a bar, counted 1 2 3 4, with a slightly stronger accent on beat 1.",
        },
      },
      { kind: "metronome" },
      {
        kind: "p",
        text: {
          fr: "Les symboles de notes indiquent combien de temps tenir chaque note. En 4/4 :",
          en: "Note symbols tell you how long to hold each note. In 4/4 time:",
        },
      },
      {
        kind: "p",
        text: {
          fr: "Une ronde dure 4 temps. Une blanche dure 2 temps. Une noire dure 1 temps. Une croche dure un demi-temps — deux croches tiennent dans un temps.",
          en: "A whole note takes 4 beats. A half note takes 2. A quarter note takes 1. An eighth note takes half a beat — two of them fit in one beat.",
        },
      },
      {
        kind: "tip",
        title: { fr: "Comptez à voix haute", en: "Count out loud" },
        text: {
          fr: "Compter à voix haute paraît ridicule et fonctionne. Dites 1 – 2 – 3 – 4 en jouant. Vos mains suivent votre voix bien plus facilement qu'un métronome.",
          en: "Counting out loud feels silly and works. Say 1 – 2 – 3 – 4 while you play. Your hands follow your voice much more easily than they follow a metronome.",
        },
      },
      {
        kind: "quiz",
        question: {
          fr: "En 4/4, combien de temps dure une blanche ?",
          en: "In 4/4 time, how many beats does a half note get?",
        },
        options: [
          { fr: "Un demi-temps", en: "Half a beat" },
          { fr: "Un temps", en: "One beat" },
          { fr: "Deux temps", en: "Two beats" },
          { fr: "Quatre temps", en: "Four beats" },
        ],
        answer: 2,
        explain: {
          fr: "La moitié d'une ronde (4 temps) fait 2 temps. C'est pour cela qu'on l'appelle une blanche.",
          en: "Half of a whole note (4 beats) is 2 beats. That's why it's called a half note.",
        },
      },
      {
        kind: "quiz",
        question: {
          fr: "Combien de noires tiennent dans une mesure 4/4 ?",
          en: "How many quarter notes fit in one 4/4 bar?",
        },
        options: [
          { fr: "2", en: "2" },
          { fr: "3", en: "3" },
          { fr: "4", en: "4" },
          { fr: "8", en: "8" },
        ],
        answer: 2,
        explain: {
          fr: "Quatre temps par mesure, un temps par noire : quatre noires remplissent la mesure.",
          en: "Four beats per bar, one beat per quarter note — so four quarter notes fill the bar.",
        },
      },
    ],
  },
  {
    slug: "rests-dots-ties",
    level: 2,
    category: "rhythm",
    minutes: 7,
    title: { fr: "Silences, points et liaisons", en: "Rests, dots and ties" },
    summary: {
      fr: "La musique est aussi faite de silence. Les points allongent, les liaisons prolongent.",
      en: "Music is made of silence too. Dots lengthen, ties extend.",
    },
    blocks: [
      {
        kind: "p",
        text: {
          fr: "Un silence s'écrit comme une note, avec sa propre durée. La pause vaut 4 temps, la demi-pause 2 temps, le soupir 1 temps, et le demi-soupir un demi-temps. Un silence n'est pas un trou : c'est une note que l'on n'entend pas, mais qui compte dans la mesure.",
          en: "A rest is written like a note, with its own length. A whole rest lasts 4 beats, a half rest 2, a quarter rest 1, and an eighth rest half a beat. A rest is not a hole: it is a note you do not hear, but it still counts in the bar.",
        },
      },
      {
        kind: "p",
        text: {
          fr: "Un point placé après une note ajoute la moitié de sa valeur. Une blanche pointée vaut 2 + 1 = 3 temps. Une noire pointée vaut 1 + 0,5 = 1,5 temps. Le point ne change pas la hauteur : il change seulement la durée.",
          en: "A dot after a note adds half its value. A dotted half note is 2 + 1 = 3 beats. A dotted quarter note is 1 + 0.5 = 1.5 beats. The dot does not change the pitch: only the length.",
        },
      },
      {
        kind: "staff",
        notes: [60, 60],
        clef: "treble",
        durations: [1.5, 0.5],
        timeSignature: "4/4",
        caption: {
          fr: "Une noire pointée (1,5 temps), puis une croche (0,5 temps). Ensemble : 2 temps.",
          en: "A dotted quarter note (1.5 beats), then an eighth note (0.5 beats). Together: 2 beats.",
        },
      },
      {
        kind: "staff",
        notes: [60, 62],
        clef: "treble",
        durations: [1, 1],
        rests: [{ after: 0, beats: 1 }],
        timeSignature: "4/4",
        caption: {
          fr: "Noire, soupir, noire : le silence compte autant que la note.",
          en: "Quarter note, quarter rest, quarter note: silence counts as much as sound.",
        },
      },
      {
        kind: "staff",
        notes: [60, 60],
        clef: "treble",
        durations: [2, 2],
        ties: [[0, 1]],
        timeSignature: "4/4",
        caption: {
          fr: "Deux blanches liées : on tient le {{C}} pendant quatre temps.",
          en: "Two tied half notes: the {{C}} is held for four beats.",
        },
      },
      {
        kind: "p",
        text: {
          fr: "Une liaison est une courbe entre deux notes de même hauteur : on ne rejoue pas la deuxième, on tient la première plus longtemps. Ne confondez pas avec le phrasé, qui relie des notes différentes et indique un jeu lié, sans allonger la durée écrite.",
          en: "A tie is a curve between two notes of the same pitch: you do not replay the second, you hold the first longer. Do not confuse it with a slur, which connects different notes and asks for legato without changing the written duration.",
        },
      },
      {
        kind: "tip",
        title: { fr: "Comptez le point à voix haute", en: "Count the dot out loud" },
        text: {
          fr: "Pour une blanche pointée en 4/4, dites « 1 – 2 – 3 » et gardez le silence du quatrième temps. Pour une noire pointée, dites « 1 – et – 2 ». Le corps doit ressentir la durée, pas seulement la lire.",
          en: "For a dotted half note in 4/4, say “1 – 2 – 3” and keep beat four silent. For a dotted quarter, say “1 – and – 2”. Your body should feel the length, not only read it.",
        },
      },
      {
        kind: "quiz",
        question: {
          fr: "Combien de temps dure une blanche pointée en 4/4 ?",
          en: "How many beats does a dotted half note last in 4/4?",
        },
        options: [
          { fr: "Deux temps", en: "Two beats" },
          { fr: "Trois temps", en: "Three beats" },
          { fr: "Quatre temps", en: "Four beats" },
        ],
        answer: 1,
        explain: {
          fr: "La blanche vaut 2 temps ; le point ajoute la moitié, soit 1 temps. Total : 3 temps.",
          en: "The half note is 2 beats; the dot adds half of that, 1 beat. Total: 3 beats.",
        },
      },
      { kind: "metronome" },
    ],
  },
  {
    slug: "steps-skips-repeats",
    level: 2,
    category: "reading",
    minutes: 6,
    title: { fr: "Pas, sauts et répétitions", en: "Steps, skips and repeats" },
    summary: {
      fr: "Lire la distance entre deux notes est plus rapide que nommer chaque note une par une.",
      en: "Reading the distance between notes is faster than naming every note one at a time.",
    },
    blocks: [
      {
        kind: "p",
        text: {
          fr: "Un intervalle est la distance entre deux notes. Sur la portée, cette distance se voit : une note sur une ligne, la suivante dans l'interligne juste au-dessus, c'est un pas. Ligne à ligne, ou interligne à interligne, c'est un saut. La même hauteur répétée, c'est une répétition.",
          en: "An interval is the distance between two notes. On the staff you can see it: a note on a line and the next one in the space directly above is a step. Line to line, or space to space, is a skip. The same pitch again is a repeat.",
        },
      },
      {
        kind: "staff",
        notes: [60, 62, 64, 65],
        clef: "treble",
        names: ["C", "D", "E", "F"],
        caption: {
          fr: "Des pas : chaque note avance d'un cran seulement.",
          en: "Steps: each note moves to the very next line or space.",
        },
      },
      {
        kind: "staff",
        notes: [60, 64, 67],
        clef: "treble",
        names: ["C", "E", "G"],
        caption: {
          fr: "Des sauts : on saute un cran à chaque fois, ligne à ligne.",
          en: "Skips: one line or space is passed each time.",
        },
      },
      {
        kind: "p",
        text: {
          fr: "Quand vous lisez un morceau, ne repartez pas de {{C}} à chaque note. Regardez la forme du contour : « je monte d'un pas, je saute, je répète ». Votre œil apprend le dessin, et vos doigts suivent la distance.",
          en: "When you read a piece, don't restart from {{C}} for every note. Look at the shape of the line: “up a step, skip, repeat”. Your eye learns the contour and your fingers follow the distance.",
        },
      },
      {
        kind: "tip",
        title: { fr: "Nommez la distance, pas seulement la note", en: "Name the distance, not just the note" },
        text: {
          fr: "Dire « de {{C}} à {{E}}, c'est une tierce » est plus utile que de compter « {{C}}, {{D}}, {{E}} ». Les intervalles reviennent partout : c'est le vocabulaire de la lecture.",
          en: "Saying “{{C}} to {{E}} is a third” is more useful than counting “{{C}}, {{D}}, {{E}}”. Intervals recur everywhere — they are the vocabulary of reading.",
        },
      },
      {
        kind: "quiz",
        question: {
          fr: "De {{C}} à {{E}}, quel est l'intervalle ?",
          en: "From {{C}} to {{E}}, what is the interval?",
        },
        options: [
          { fr: "Un pas (seconde)", en: "A step (second)" },
          { fr: "Un saut (tierce)", en: "A skip (third)" },
          { fr: "Une octave", en: "An octave" },
        ],
        answer: 1,
        explain: {
          fr: "{{C}}, {{D}}, {{E}} : on passe une note, donc c'est une tierce. Sur la portée, les deux notes sont séparées d'un cran.",
          en: "{{C}}, {{D}}, {{E}}: one note is passed, so it is a third. On the staff the two notes sit one step apart.",
        },
      },
    ],
    drill: {
      mode: "staff",
      clef: "treble",
      pool: [60, 62, 64, 65, 67, 69, 71, 72],
      matchOctave: true,
      length: 10,
      prompt: { fr: "Quelle note est-ce ?", en: "Which note is this?" },
    },
  },
  {
    slug: "time-signatures",
    level: 3,
    category: "rhythm",
    minutes: 7,
    title: { fr: "Les chiffres de mesure", en: "Time signatures" },
    summary: {
      fr: "Deux chiffres au début de la portée décident combien de temps compte chaque mesure.",
      en: "Two numbers at the start of the staff decide how many beats each bar holds.",
    },
    blocks: [
      {
        kind: "p",
        text: {
          fr: "La mesure est indiquée par deux chiffres empilés après la clé. Le chiffre du haut donne le nombre de temps par mesure. Le chiffre du bas indique quelle valeur de note vaut un temps : 4 signifie la noire, 8 la croche. En 4/4, il y a donc quatre noires par mesure.",
          en: "The metre is shown by two stacked numbers after the clef. The top number gives the number of beats per bar. The bottom number says which note value gets one beat: 4 means the quarter note, 8 the eighth note. In 4/4 there are therefore four quarter notes per bar.",
        },
      },
      {
        kind: "p",
        text: {
          fr: "En 3/4, chaque mesure contient trois noires : c'est la mesure de la valse, avec un appui fort sur le premier temps et deux temps plus légers. En 2/4, deux noires par mesure, comme une marche. En 6/8, six croches regroupées en deux temps de trois.",
          en: "In 3/4 each bar holds three quarter notes: the waltz metre, with a strong first beat and two lighter beats. In 2/4, two quarter notes per bar, like a march. In 6/8, six eighth notes grouped into two beats of three.",
        },
      },
      {
        kind: "staff",
        notes: [60, 62, 64],
        clef: "treble",
        durations: [1, 1, 1],
        timeSignature: "3/4",
        caption: {
          fr: "Une mesure 3/4 : trois noires, trois temps.",
          en: "A 3/4 bar: three quarter notes, three beats.",
        },
      },
      {
        kind: "staff",
        notes: [60, 62, 64, 65, 67, 69],
        clef: "treble",
        durations: [0.5, 0.5, 0.5, 0.5, 0.5, 0.5],
        timeSignature: "6/8",
        caption: {
          fr: "Une mesure 6/8 : six croches, senties en deux groupes de trois.",
          en: "A 6/8 bar: six eighth notes, felt as two groups of three.",
        },
      },
      { kind: "metronome" },
      {
        kind: "tip",
        title: { fr: "Le haut compte, le bas pèse", en: "The top counts, the bottom weighs" },
        text: {
          fr: "Le chiffre du haut répond à « combien ? », celui du bas à « de quoi ? ». 3/4 = trois temps, chacun valant une noire. 6/8 = six temps, chacun valant une croche. Lisez-les toujours dans cet ordre.",
          en: "The top number answers “how many?”, the bottom “of what?”. 3/4 = three beats, each worth a quarter note. 6/8 = six beats, each worth an eighth note. Always read them in that order.",
        },
      },
      {
        kind: "quiz",
        question: {
          fr: "Combien de noires contient une mesure 3/4 ?",
          en: "How many quarter notes are in a 3/4 bar?",
        },
        options: [
          { fr: "Deux", en: "Two" },
          { fr: "Trois", en: "Three" },
          { fr: "Quatre", en: "Four" },
        ],
        answer: 1,
        explain: {
          fr: "Le 3 indique trois temps, et le 4 indique que chaque temps vaut une noire. Trois noires remplissent la mesure.",
          en: "The 3 means three beats, and the 4 means each beat is a quarter note. Three quarter notes fill the bar.",
        },
      },
      {
        kind: "p",
        text: {
          fr: "Quand la mesure change au milieu d'un morceau, un nouveau chiffre apparaît. Ne continuez pas à compter l'ancienne mesure : cherchez le nouveau pouls et laissez le premier temps s'installer avant de reprendre.",
          en: "When the metre changes mid-piece, a new number appears. Do not keep counting the old bar: find the new pulse and let the first beat settle before continuing.",
        },
      },
    ],
  },
  {
    slug: "bass-clef",
    level: 3,
    category: "reading",
    minutes: 9,
    title: { fr: "La clé de fa et la main gauche", en: "The bass clef and your left hand" },
    summary: {
      fr: "L'autre moitié de la page, là où vit votre main gauche.",
      en: "The other half of the page, where your left hand lives.",
    },
    blocks: [
      {
        kind: "p",
        text: {
          fr: "La musique pour piano s'écrit généralement sur deux portées réunies par une accolade. La portée du haut est en clé de sol, pour la main droite. Celle du bas est en clé de fa, pour la main gauche.",
          en: "Piano music is usually written on two staves joined together, like a bracket. The top staff is the treble clef for your right hand. The bottom is the bass clef for your left hand.",
        },
      },
      {
        kind: "p",
        text: {
          fr: "La clé de fa s'appelle aussi clé de F, parce que ses deux points encadrent la ligne du F. Elle couvre les sons graves.",
          en: "The bass clef is also called the F clef, because its two dots sit either side of the F line. It covers the lower, deeper sounds.",
        },
      },
      {
        kind: "p",
        text: {
          fr: "Les lignes de la portée en clé de fa, de bas en haut : {{G}}, {{B}}, {{D}}, {{F}}, {{A}}. Les interlignes : {{A}}, {{C}}, {{E}}, {{G}}.",
          en: "Bass staff lines, bottom to top: {{G}}, {{B}}, {{D}}, {{F}}, {{A}} — Good Boys Do Fine Always. The spaces spell {{A}}, {{C}}, {{E}}, {{G}} — All Cows Eat Grass.",
        },
      },
      {
        kind: "staff",
        notes: [43, 47, 50, 53, 57],
        clef: "bass",
        names: ["G", "B", "D", "F", "A"],
        caption: {
          fr: "Les cinq lignes de la portée en clé de fa.",
          en: "The five lines of the bass staff.",
        },
      },
      {
        kind: "staff",
        notes: [45, 48, 52, 55],
        clef: "bass",
        names: ["A", "C", "E", "G"],
        caption: {
          fr: "Les quatre interlignes de la portée en clé de fa.",
          en: "The four spaces of the bass staff.",
        },
      },
      {
        kind: "tip",
        title: { fr: "Le {{C}} central est le pont", en: "Middle {{C}} is the bridge" },
        text: {
          fr: "Le {{C}} central se place juste sous la portée en clé de sol et juste au-dessus de la portée en clé de fa. C'est la même touche du piano — écrite à deux endroits. Quand vous le voyez sur une ligne supplémentaire au-dessus de la portée en clé de fa, c'est {{C4}}.",
          en: "Middle {{C}} sits just below the treble staff and just above the bass staff. It's the same physical key on the piano — only written in two places. When you see it with one ledger line above the bass staff, it's {{C4}}.",
        },
      },
      {
        kind: "staff",
        notes: [48, 50, 52, 53, 55, 57, 59, 60],
        clef: "bass",
        names: ["C", "D", "E", "F", "G", "A", "B", "C"],
        caption: {
          fr: "Une octave en clé de fa, de {{C3}} au {{C}} central.",
          en: "One octave in bass clef, {{C3}} to middle {{C}}.",
        },
      },
    ],
    drill: {
      mode: "staff",
      clef: "bass",
      pool: [48, 50, 52, 53, 55, 57, 59, 60],
      matchOctave: true,
      length: 12,
      prompt: { fr: "Clé de fa — quelle note ?", en: "Bass clef — which note?" },
    },
  },
  {
    slug: "repeat-signs-navigation",
    level: 3,
    category: "reading",
    minutes: 6,
    title: { fr: "Reprises et panneaux de signalisation", en: "Repeat signs and navigation" },
    summary: {
      fr: "La partition n'avance pas toujours de gauche à droite. Apprenez à lire la route avant de jouer.",
      en: "A score does not always move left to right. Read the route before you play.",
    },
    blocks: [
      {
        kind: "p",
        text: {
          fr: "Un signe de reprise ressemble à deux points entourés de barres. S'il est seul à la fin d'une section, on revient au début. S'il apparaît au début et à la fin, on rejoue seulement la section encadrée. Quand vous voyez une reprise, jouez la section deux fois, sauf indication contraire.",
          en: "A repeat sign looks like two dots framed by bars. If it appears only at the end of a section, go back to the beginning. If it appears at both ends, replay only the enclosed section. When you see a repeat, play the section twice unless told otherwise.",
        },
      },
      {
        kind: "staff",
        notes: [60, 62, 64, 65],
        clef: "treble",
        durations: [1, 1, 1, 1],
        timeSignature: "4/4",
        repeat: "both",
        coda: true,
        caption: {
          fr: "Les barres de reprise encadrent la section ; le symbole de coda marque le saut final.",
          en: "The repeat barlines frame the section; the coda symbol marks the final jump.",
        },
      },
      {
        kind: "p",
        text: {
          fr: "Les première et deuxième fins servent à terminer une reprise différemment. La première fois, vous jouez la première fin puis vous revenez au signe de reprise. La deuxième fois, vous sautez la première fin et jouez la deuxième. C'est une bifurcation, pas une répétition de plus.",
          en: "First and second endings let a repeat finish differently. The first time, play the first ending and return to the repeat sign. The second time, skip the first ending and play the second. It is a fork in the road, not an extra repetition.",
        },
      },
      {
        kind: "p",
        text: {
          fr: "D'autres panneaux déplacent la lecture. D.C. al Fine signifie « retour au début, puis jouez jusqu'au mot Fine ». D.S. al Coda signifie « retour au signe, puis sautez à la coda ». La coda est la section finale repérée par un symbole en forme de cercle barré. Une couronne (fermata) demande de tenir la note ou le silence plus longtemps que sa valeur écrite.",
          en: "Other signs move the reading. D.C. al Fine means “go back to the start, then play to the word Fine”. D.S. al Coda means “go back to the sign, then jump to the coda”. The coda is the final section marked by a crossed-circle symbol. A fermata asks you to hold the note or rest longer than its written value.",
        },
      },
      {
        kind: "tip",
        title: { fr: "Tracez la route au crayon", en: "Map the route in pencil" },
        text: {
          fr: "Avant de jouer un morceau avec des reprises, numérotez les mesures et tracez les flèches du parcours. Un pianiste perdu ne lit pas mal : il a simplement sauté un panneau. La carte se fait avant, pas pendant.",
          en: "Before playing a piece with repeats, number the bars and draw arrows for the route. A lost pianist is not reading badly: they simply missed a sign. Make the map beforehand, not during.",
        },
      },
      {
        kind: "quiz",
        question: {
          fr: "Que signifie « D.C. al Fine » ?",
          en: "What does “D.C. al Fine” mean?",
        },
        options: [
          {
            fr: "Retourner au début et jouer jusqu'au mot Fine",
            en: "Go back to the beginning and play to the word Fine",
          },
          { fr: "Répéter la dernière mesure", en: "Repeat the last bar" },
          { fr: "Ralentir progressivement", en: "Gradually slow down" },
        ],
        answer: 0,
        explain: {
          fr: "D.C. est l'abréviation de Da Capo, « depuis le début ». Al Fine indique où s'arrêter. C'est un aller-retour, pas une reprise locale.",
          en: "D.C. stands for Da Capo, “from the beginning”. Al Fine says where to stop. It is a round trip, not a local repeat.",
        },
      },
    ],
  },
  {
    slug: "ledger-lines-grand-staff",
    level: 3,
    category: "reading",
    minutes: 7,
    title: { fr: "Lignes supplémentaires et grande portée", en: "Ledger lines and the grand staff" },
    summary: {
      fr: "Quand les notes sortent des cinq lignes, on ajoute des lignes courtes. La grande portée relie les deux mains.",
      en: "When notes leave the five lines, short lines are added. The grand staff connects both hands.",
    },
    blocks: [
      {
        kind: "p",
        text: {
          fr: "Les cinq lignes ne suffisent pas à couvrir tout le clavier. Pour les notes plus graves ou plus aiguës, on ajoute des lignes supplémentaires, courtes, appelées lignes supplémentaires. Plus on s'éloigne de la portée, plus il y en a. Chaque ligne ajoutée représente une nouvelle hauteur.",
          en: "Five lines cannot cover the whole keyboard. For notes higher or lower, short extra lines are added, called ledger lines. The further you move from the staff, the more there are. Each added line represents another pitch.",
        },
      },
      {
        kind: "staff",
        notes: [81],
        clef: "treble",
        names: ["A"],
        caption: {
          fr: "{{A5}} : une ligne supplémentaire au-dessus de la portée en clé de sol.",
          en: "{{A5}}: one ledger line above the treble staff.",
        },
      },
      {
        kind: "staff",
        notes: [60],
        clef: "bass",
        names: ["C"],
        caption: {
          fr: "{{C4}} : une ligne supplémentaire au-dessus de la portée en clé de fa.",
          en: "{{C4}}: one ledger line above the bass staff.",
        },
      },
      {
        kind: "p",
        text: {
          fr: "La grande portée réunit les deux portées, clé de sol en haut et clé de fa en bas. Le {{C}} central est la charnière : une ligne supplémentaire sous la portée du haut, une ligne supplémentaire au-dessus de la portée du bas. C'est la même touche, écrite deux fois.",
          en: "The grand staff joins both staves, treble on top and bass below. Middle {{C}} is the hinge: one ledger line below the upper staff and one above the lower staff. It is the same key, written twice.",
        },
      },
      {
        kind: "tip",
        title: { fr: "Comptez depuis la ligne la plus proche", en: "Count from the nearest line" },
        text: {
          fr: "N'apprenez pas chaque note supplémentaire par cœur. Partez de la ligne ou de l'interligne le plus proche que vous connaissez, puis comptez les crans. Une note sur la première ligne supplémentaire est à deux crans de la portée, pas dans un autre monde.",
          en: "Do not memorise every ledger note. Start from the nearest line or space you know, then count the steps. A note on the first ledger line is two steps from the staff, not in another world.",
        },
      },
      {
        kind: "quiz",
        question: {
          fr: "En clé de fa, où se trouve le {{C}} central ?",
          en: "In the bass clef, where is middle {{C}}?",
        },
        options: [
          { fr: "Sur la première ligne de la portée", en: "On the first line of the staff" },
          {
            fr: "Sur une ligne supplémentaire au-dessus de la portée",
            en: "On a ledger line above the staff",
          },
          { fr: "Dans le troisième interligne", en: "In the third space" },
        ],
        answer: 1,
        explain: {
          fr: "Le {{C}} central est juste au-dessus de la portée en clé de fa, sur sa propre ligne supplémentaire. C'est la même note que sous la portée en clé de sol.",
          en: "Middle {{C}} sits just above the bass staff, on its own ledger line. It is the same note as the one below the treble staff.",
        },
      },
    ],
    drill: {
      mode: "staff",
      clef: "treble",
      pool: [57, 59, 60, 72, 74, 76, 77, 79],
      matchOctave: true,
      length: 10,
      prompt: {
        fr: "Lisez la ligne supplémentaire, puis jouez",
        en: "Read the ledger line, then play",
      },
    },
  },
  {
    slug: "two-hands",
    level: 3,
    category: "technique",
    minutes: 7,
    title: { fr: "Deux mains, un cerveau", en: "Two hands, one brain" },
    summary: {
      fr: "Pourquoi jouer des deux mains paraît impossible, et l'astuce qui débloque tout.",
      en: "Why hands-together feels impossible, and the trick that makes it work.",
    },
    blocks: [
      {
        kind: "p",
        text: {
          fr: "Jouer des deux mains, c'est comme se taper la tête et se frotter le ventre : parce que c'est exactement ça. Chaque main fait un travail indépendant et votre cerveau doit mener les deux de front. C'est une compétence de coordination, pas un talent, et elle s'entraîne comme n'importe quelle autre.",
          en: "Playing with two hands feels like patting your head and rubbing your stomach — because it is. Each hand is doing an independent job, and your brain has to run both at once. This is a coordination skill, not a talent, and it's trained the same way as any other.",
        },
      },
      {
        kind: "p",
        text: {
          fr: "Commencez en position de {{C}} : pouce de la main droite sur {{C4}}, petit doigt de la main gauche sur {{C3}}. Cinq doigts couvrent cinq touches blanches dans chaque main.",
          en: "Start in {{C}} position: right-hand thumb on {{C4}}, left-hand little finger on {{C3}}. Five fingers cover five white keys in each hand.",
        },
      },
      {
        kind: "keyboard",
        highlight: [48, 50, 52, 53, 55],
        caption: {
          fr: "Main gauche, position de {{C}} : 5-4-3-2-1 sur {{C3}} {{D3}} {{E3}} {{F3}} {{G3}}.",
          en: "Left hand, {{C}} position: 5-4-3-2-1 on {{C3}} {{D3}} {{E3}} {{F3}} {{G3}}.",
        },
      },
      {
        kind: "keyboard",
        highlight: [60, 62, 64, 65, 67],
        caption: {
          fr: "Main droite, position de {{C}} : 1-2-3-4-5 sur {{C4}} {{D4}} {{E4}} {{F4}} {{G4}}.",
          en: "Right hand, {{C}} position: 1-2-3-4-5 on {{C4}} {{D4}} {{E4}} {{F4}} {{G4}}.",
        },
      },
      {
        kind: "tip",
        title: {
          fr: "La règle qui vous fait gagner des heures",
          en: "The rule that saves you hours",
        },
        text: {
          fr: "Travaillez chaque main séparément jusqu'à l'ennui. Puis réunissez-les à moitié vitesse. Si vous ne pouvez pas jouer lentement, vous ne pouvez pas jouer — la vitesse est un résultat, jamais une méthode.",
          en: "Practise each hand alone until it is boring. Then put them together at half speed. If you can't play it slowly, you can't play it — speed is a result, never a method.",
        },
      },
      {
        kind: "p",
        text: {
          fr: "Un bon premier objectif : jouez {{C}}–{{D}}–{{E}}–{{F}}–{{G}} à la main droite pendant que la main gauche tient un {{C}}. Puis échangez. Puis essayez les deux mains montant ensemble les cinq touches. Lent et régulier bat rapide et brouillon, à chaque fois.",
          en: "A good first target: play {{C}}–{{D}}–{{E}}–{{F}}–{{G}} with the right hand while the left hand holds a single {{C}}. Then swap. Then try both hands walking up the five keys together. Slow and even beats fast and messy, every time.",
        },
      },
      {
        kind: "quiz",
        question: {
          fr: "Vous butez quand les deux mains jouent ensemble. Quel est le meilleur réflexe ?",
          en: "You keep stumbling when both hands play together. What's the best next move?",
        },
        options: [
          {
            fr: "Jouer plus vite pour que ça devienne automatique",
            en: "Play faster so it becomes automatic",
          },
          {
            fr: "Ralentir jusqu'à l'égalité, mains séparées d'abord",
            en: "Slow down until it's even, hands separately first",
          },
          {
            fr: "Ne plus travailler que la main droite",
            en: "Only practise the right hand from now on",
          },
        ],
        answer: 1,
        explain: {
          fr: "La coordination se construit à une vitesse que le cerveau peut suivre. Des répétitions lentes et régulières apprennent le motif ; des répétitions rapides et brouillonnes enseignent les erreurs.",
          en: "Coordination is built at a speed your brain can track. Slow, even repetitions teach the pattern; fast, messy ones teach mistakes.",
        },
      },
    ],
  },
  {
    slug: "dynamics-and-articulation",
    level: 3,
    category: "technique",
    minutes: 7,
    title: { fr: "Nuances et articulations", en: "Dynamics and articulation" },
    summary: {
      fr: "Les signes sous la portée ne changent pas les notes : ils changent la façon de les toucher.",
      en: "The signs under the staff do not change the notes: they change how you touch them.",
    },
    blocks: [
      {
        kind: "p",
        text: {
          fr: "Les nuances indiquent le volume relatif. p (piano) signifie doux, f (forte) fort, mf (mezzo-forte) moyennement fort, mp (mezzo-piano) moyennement doux. Un crescendo (<) demande d'augmenter progressivement, un diminuendo (>) de diminuer. Ce sont des directions, pas des interrupteurs.",
          en: "Dynamics indicate relative volume. p (piano) means soft, f (forte) loud, mf (mezzo-forte) moderately loud, mp (mezzo-piano) moderately soft. A crescendo (<) asks you to increase gradually, a diminuendo (>) to decrease. They are directions, not switches.",
        },
      },
      {
        kind: "p",
        text: {
          fr: "L'articulation indique comment les notes se touchent. Legato : lié, sans silence entre les notes, souvent marqué par une courbe de phrasé. Staccato : détaché, marqué d'un point au-dessus ou en dessous de la note. Un accent (>) demande plus de poids au début de la note. Un tenuto (trait) demande de tenir la note pleine.",
          en: "Articulation tells you how notes connect. Legato: smooth, with no gap, often marked by a slur. Staccato: detached, marked by a dot above or below the note. An accent (>) asks for more weight at the start. A tenuto (line) asks you to hold the note full.",
        },
      },
      {
        kind: "staff",
        notes: [60, 62, 64, 65],
        clef: "treble",
        durations: [1, 1, 1, 1],
        timeSignature: "4/4",
        dynamics: [
          { index: 0, mark: "p" },
          { index: 2, mark: "f" },
        ],
        articulations: [
          { index: 2, mark: "staccato" },
          { index: 3, mark: "accent" },
        ],
        slurs: [[0, 1]],
        caption: {
          fr: "Doux et lié, puis staccato, puis fort et accentué : quatre notes, quatre touches différentes.",
          en: "Soft and slurred, then staccato, then loud and accented: four notes, four different touches.",
        },
      },
      {
        kind: "tip",
        title: { fr: "La nuance est relative", en: "Dynamics are relative" },
        text: {
          fr: "Un forte dans une berceuse n'est pas un forte dans une marche. La nuance se mesure par rapport au contexte et à la salle, pas sur un cadran. Cherchez le contraste audible, pas le volume maximal.",
          en: "A forte in a lullaby is not a forte in a march. Dynamics are measured against the context and the room, not on a dial. Aim for an audible contrast, not maximum volume.",
        },
      },
      {
        kind: "p",
        text: {
          fr: "Pour travailler une nuance, isolez une phrase et jouez-la trois fois : trop doux, trop fort, puis juste. Votre oreille apprend par comparaison. Pour un staccato, pensez à rebondir sur la touche plutôt qu'à frapper ; pour un legato, pensez à transférer le poids d'un doigt au suivant.",
          en: "To practise a dynamic, isolate one phrase and play it three times: too soft, too loud, then right. Your ear learns by comparison. For staccato, think of bouncing off the key rather than hitting it; for legato, think of transferring weight from one finger to the next.",
        },
      },
      {
        kind: "quiz",
        question: {
          fr: "Que signifie un point placé au-dessus ou en dessous d'une note ?",
          en: "What does a dot above or below a note mean?",
        },
        options: [
          { fr: "Staccato, la note est détachée", en: "Staccato, the note is detached" },
          { fr: "Accent, la note est plus forte", en: "Accent, the note is louder" },
          { fr: "Fermata, la note est tenue", en: "Fermata, the note is held" },
        ],
        answer: 0,
        explain: {
          fr: "Le point d'articulation raccourcit la note et la détache de la suivante. L'accent est un chevron, la fermata une couronne avec un point.",
          en: "The articulation dot shortens the note and detaches it from the next. An accent is a wedge; a fermata is a curved symbol with a dot.",
        },
      },
    ],
  },
  {
    slug: "first-piece",
    level: 3,
    category: "repertoire",
    minutes: 10,
    title: { fr: "Votre premier morceau", en: "Your first piece" },
    summary: {
      fr: "L'Ode à la joie, une note à la fois. L'appli vous attend.",
      en: "Ode to Joy, one note at a time. The app waits for you.",
    },
    blocks: [
      {
        kind: "p",
        text: {
          fr: "Vous savez maintenant assez de choses pour jouer de la vraie musique. L'Ode à la joie n'utilise que cinq touches blanches — {{C}}, {{D}}, {{E}}, {{F}}, {{G}} — et vous savez déjà où elles sont et à quoi elles ressemblent sur la portée.",
          en: "You now know enough to play real music. Ode to Joy uses only five white keys — {{C}}, {{D}}, {{E}}, {{F}}, {{G}} — and you already know where they are and how they look on the staff.",
        },
      },
      {
        kind: "p",
        text: {
          fr: "Dans le lecteur ci-dessous, la mélodie est écrite et l'appli écoute et attend chaque note. Jouez à la vitesse qu'il vous faut — la musique n'avance que quand vous avancez. Si vous jouez une fausse note, elle vous montre ce qu'elle a entendu.",
          en: "In the player below the melody is written out and the app listens and waits for each note. Play at whatever speed you need — the music only moves when you do. If you play a wrong note, it will show you what it heard.",
        },
      },
      { kind: "piece", slug: "ode-to-joy" },
      {
        kind: "tip",
        title: {
          fr: "Comment travailler ce morceau correctement",
          en: "How to practise this properly",
        },
        text: {
          fr: "Jouez les quatre premières notes jusqu'à ce qu'elles soient fluides. Puis les quatre suivantes. Puis réunissez les deux groupes. Ne repartez jamais du début à chaque erreur — c'est comme ça qu'on devient très bon sur la première mesure et nulle part ailleurs.",
          en: "Play the first four notes until they're smooth. Then the next four. Then join the two groups. Never restart from the beginning every time you make a mistake — that's how you get very good at the first bar and nothing else.",
        },
      },
    ],
  },
  {
    slug: "c-major-scale",
    level: 3,
    category: "technique",
    minutes: 8,
    title: { fr: "La gamme de {{C}} majeur", en: "The {{C}} major scale" },
    summary: {
      fr: "Huit notes, un doigté qui se répète, et le passage du pouce qui ouvre tout le clavier.",
      en: "Eight notes, one repeating fingering, and the thumb pass that opens up the whole keyboard.",
    },
    blocks: [
      {
        kind: "p",
        text: {
          fr: "Une gamme est une échelle de notes qui monte ou descend par pas. La gamme de {{C}} majeur n'utilise que des touches blanches : {{C}}, {{D}}, {{E}}, {{F}}, {{G}}, {{A}}, {{B}}, {{C}}. C'est la première gamme à apprendre parce qu'elle rend le clavier visible.",
          en: "A scale is a ladder of notes moving up or down by step. {{C}} major uses only white keys: {{C}}, {{D}}, {{E}}, {{F}}, {{G}}, {{A}}, {{B}}, {{C}}. It is the first scale to learn because it makes the keyboard visible.",
        },
      },
      {
        kind: "staff",
        notes: [60, 62, 64, 65, 67, 69, 71, 72],
        clef: "treble",
        names: ["C", "D", "E", "F", "G", "A", "B", "C"],
        caption: {
          fr: "La gamme de {{C}} majeur sur une octave.",
          en: "The {{C}} major scale over one octave.",
        },
      },
      {
        kind: "p",
        text: {
          fr: "À la main droite, le doigté est 1 2 3 (pouce, index, majeur) sur {{C}}–{{D}}–{{E}}, puis le pouce passe sous la main pour jouer {{F}}, et les doigts continuent 2 3 4 5 sur {{G}}–{{A}}–{{B}}–{{C}}. Le passage du pouce est le geste essentiel : la main reste stable, seul le pouce voyage.",
          en: "In the right hand the fingering is 1 2 3 (thumb, index, middle) on {{C}}–{{D}}–{{E}}, then the thumb passes under the hand for {{F}}, and fingers 2 3 4 5 continue on {{G}}–{{A}}–{{B}}–{{C}}. The thumb pass is the essential gesture: the hand stays still and only the thumb travels.",
        },
      },
      {
        kind: "keyboard",
        highlight: [60, 62, 64, 65, 67, 69, 71, 72],
        caption: {
          fr: "Une octave de {{C}} majeur : sept touches blanches, puis le {{C}} de l'octave suivante.",
          en: "One octave of {{C}} major: seven white keys, then the {{C}} of the next octave.",
        },
      },
      {
        kind: "tip",
        title: { fr: "Le pouce passe, il ne saute pas", en: "The thumb passes, it doesn't jump" },
        text: {
          fr: "Jouez très lentement et écoutez le moment du passage. Si le coude part sur le côté ou si le poignet se lève, ralentissez encore. Une gamme régulière et lente vaut mieux qu'une gamme rapide avec un trou au milieu.",
          en: "Play very slowly and listen at the moment of the pass. If the elbow swings out or the wrist lifts, slow down further. An even, slow scale is better than a fast one with a hole in the middle.",
        },
      },
    ],
    drill: {
      mode: "play",
      clef: "treble",
      pool: [60, 62, 64, 65, 67, 69, 71, 72],
      matchOctave: true,
      length: 12,
      prompt: { fr: "Jouez la note de la gamme affichée", en: "Play the scale note shown" },
    },
  },
  {
    slug: "chords-and-cadence",
    level: 3,
    category: "theory",
    minutes: 7,
    title: { fr: "Accords et cadence", en: "Chords and the cadence" },
    summary: {
      fr: "Trois notes empilées, quatre accords, et la formule qui termine la moitié des morceaux.",
      en: "Three stacked notes, four chords, and the formula that ends half of all music.",
    },
    blocks: [
      {
        kind: "p",
        text: {
          fr: "Un accord est un groupe de notes jouées ensemble. Le plus courant est l'accord parfait majeur : une fondamentale, une tierce et une quinte. En {{C}} majeur, c'est {{C}}–{{E}}–{{G}}. Ces trois notes suffisent à donner une couleur d'accord complète.",
          en: "A chord is a group of notes played together. The most common is the major triad: a root, a third and a fifth. In {{C}} major that is {{C}}–{{E}}–{{G}}. Those three notes are enough to give a complete chord colour.",
        },
      },
      {
        kind: "keyboard",
        highlight: [60, 64, 67],
        caption: {
          fr: "L'accord de {{C}} majeur : fondamentale {{C}}, tierce {{E}}, quinte {{G}}.",
          en: "The {{C}} major triad: root {{C}}, third {{E}}, fifth {{G}}.",
        },
      },
      {
        kind: "p",
        text: {
          fr: "En {{C}} majeur, les trois accords principaux sont {{C}} (I), {{F}} (IV) et {{G}} (V). Enchaînés I–IV–V–I, ils forment une cadence : une phrase qui part de chez elle, voyage, et revient. Des milliers de chansons utilisent exactement cette boucle.",
          en: "In {{C}} major the three primary chords are {{C}} (I), {{F}} (IV) and {{G}} (V). Chained as I–IV–V–I they form a cadence: a phrase that leaves home, travels, and returns. Thousands of songs use exactly this loop.",
        },
      },
      {
        kind: "tip",
        title: { fr: "Une note à la fois dans cet exercice", en: "One note at a time in this app" },
        text: {
          fr: "L'application note une note à la fois : travaillez chaque note de l'accord séparément, puis jouez-les ensemble à la main. La théorie se comprend au clavier, pas seulement sur une feuille.",
          en: "The app grades one note at a time: practise each chord tone separately, then play them together by hand. Theory is understood at the keyboard, not only on paper.",
        },
      },
      {
        kind: "quiz",
        question: {
          fr: "En {{C}} majeur, quel accord joue le rôle de V ?",
          en: "In {{C}} major, which chord is the V chord?",
        },
        options: [
          { fr: "{{C}}", en: "{{C}}" },
          { fr: "{{F}}", en: "{{F}}" },
          { fr: "{{G}}", en: "{{G}}" },
        ],
        answer: 2,
        explain: {
          fr: "Le Ve degré de {{C}} majeur est {{G}}. L'accord de {{G}} majeur ({{G}}–{{B}}–{{D}}) crée la tension qui ramène naturellement à {{C}}.",
          en: "The fifth degree of {{C}} major is {{G}}. The {{G}} major chord ({{G}}–{{B}}–{{D}}) creates the tension that naturally pulls back to {{C}}.",
        },
      },
    ],
  },
  {
    slug: "key-signatures",
    level: 4,
    category: "theory",
    minutes: 8,
    title: { fr: "Armures et tonalités", en: "Key signatures and keys" },
    summary: {
      fr: "Les dièses et les bémols au début de la portée changent toutes les notes d'une même lettre.",
      en: "The sharps and flats at the start of the staff change every note of that letter.",
    },
    blocks: [
      {
        kind: "p",
        text: {
          fr: "Une armure est un petit groupe de dièses ou de bémols placé au début de chaque portée. Elle vaut pour toute la pièce : si l'armure contient un {{F♯}}, chaque {{F}} devient {{F♯}}, sans avoir à l'écrire à chaque fois.",
          en: "A key signature is a small group of sharps or flats placed at the start of every staff. It applies to the whole piece: if the signature contains an {{F♯}}, every {{F}} becomes {{F♯}} without being written each time.",
        },
      },
      {
        kind: "staff",
        notes: [67, 69, 71, 72, 74, 76, 78, 79],
        clef: "treble",
        keySignature: "G",
        timeSignature: "4/4",
        names: ["G", "A", "B", "C", "D", "E", "F", "G"],
        caption: {
          fr: "L'armure de {{G}} majeur place le dièse sur la ligne du {{F}}. Aucune altération n'est réécrite à chaque note.",
          en: "The {{G}} major key signature puts the sharp on the {{F}} line. No accidental is rewritten on each note.",
        },
      },
      {
        kind: "p",
        text: {
          fr: "L'ordre des dièses est toujours le même : {{F}}, {{C}}, {{G}}, {{D}}, {{A}}, {{E}}, {{B}}. Celui des bémols est l'inverse : {{B}}, {{E}}, {{A}}, {{D}}, {{G}}, {{C}}, {{F}}. Connaître cet ordre permet de lire une armure en quelques secondes.",
          en: "The order of sharps is always the same: {{F}}, {{C}}, {{G}}, {{D}}, {{A}}, {{E}}, {{B}}. The order of flats is the reverse: {{B}}, {{E}}, {{A}}, {{D}}, {{G}}, {{C}}, {{F}}. Knowing that order lets you read a key signature in seconds.",
        },
      },
      {
        kind: "tip",
        title: { fr: "Le cycle des quintes", en: "The circle of fifths" },
        text: {
          fr: "Chaque tonalité ajoute un dièse quand on monte d'une quinte : {{C}} → {{G}} → {{D}} → {{A}} → {{E}}. Chaque bémol apparaît quand on descend d'une quinte : {{C}} → {{F}} → {{B♭}} → {{E♭}}. C'est une carte, pas une liste à mémoriser.",
          en: "Each key adds one sharp as you go up a fifth: {{C}} → {{G}} → {{D}} → {{A}} → {{E}}. Each flat appears as you go down a fifth: {{C}} → {{F}} → {{B♭}} → {{E♭}}. It is a map, not a list to memorise.",
        },
      },
      {
        kind: "quiz",
        question: {
          fr: "Combien de dièses compte la tonalité de {{D}} majeur ?",
          en: "How many sharps does {{D}} major have?",
        },
        options: [
          { fr: "Aucun", en: "None" },
          { fr: "Un ({{F♯}})", en: "One ({{F♯}})" },
          { fr: "Deux ({{F♯}}, {{C♯}})", en: "Two ({{F♯}}, {{C♯}})" },
          { fr: "Trois", en: "Three" },
        ],
        answer: 2,
        explain: {
          fr: "{{D}} majeur est une quinte au-dessus de {{G}} majeur : elle garde le {{F♯}} et ajoute le {{C♯}}.",
          en: "{{D}} major is one fifth above {{G}} major: it keeps {{F♯}} and adds {{C♯}}.",
        },
      },
    ],
    drill: {
      mode: "staff",
      clef: "treble",
      pool: [60, 62, 64, 65, 66, 67, 69, 71],
      keySignature: "G",
      matchOctave: true,
      length: 10,
      prompt: { fr: "Lisez la note, altération comprise", en: "Read the note, accidental included" },
    },
  },
  {
    slug: "scales-g-f-d",
    level: 4,
    category: "technique",
    minutes: 9,
    title: { fr: "Les gammes de {{G}}, {{F}} et {{D}}", en: "The {{G}}, {{F}} and {{D}} scales" },
    summary: {
      fr: "Une gamme n'est pas un motif de touches blanches : c'est une formule de tons et de demi-tons qui se transpose.",
      en: "A scale is not a pattern of white keys: it is a formula of tones and semitones that transposes.",
    },
    blocks: [
      {
        kind: "p",
        text: {
          fr: "La gamme majeure suit toujours la même formule : ton, ton, demi-ton, ton, ton, ton, demi-ton. En {{C}} majeur, cette formule tombe sur les touches blanches. Dans les autres tonalités, elle oblige à ajouter des dièses ou des bémols.",
          en: "The major scale always follows the same formula: tone, tone, semitone, tone, tone, tone, semitone. In {{C}} major it lands on the white keys. In other keys it forces sharps or flats.",
        },
      },
      {
        kind: "staff",
        notes: [67, 69, 71, 72, 74, 76, 78, 79],
        clef: "treble",
        keySignature: "G",
        timeSignature: "4/4",
        names: ["G", "A", "B", "C", "D", "E", "F♯", "G"],
        caption: {
          fr: "{{G}} majeur : un seul dièse, le {{F♯}}, déjà dans l'armure.",
          en: "{{G}} major: one sharp, {{F♯}}, already in the key signature.",
        },
      },
      {
        kind: "p",
        text: {
          fr: "{{G}} majeur utilise le même doigté que {{C}} majeur : 1 2 3, passage du pouce, puis 2 3 4 5. {{F}} majeur ajoute un {{B♭}}, {{D}} majeur ajoute {{F♯}} et {{C♯}}. Le doigté reste souvent le même ; ce sont les touches noires qui changent.",
          en: "{{G}} major uses the same fingering as {{C}} major: 1 2 3, thumb pass, then 2 3 4 5. {{F}} major adds {{B♭}}; {{D}} major adds {{F♯}} and {{C♯}}. The fingering often stays the same; the black keys are what change.",
        },
      },
      {
        kind: "p",
        text: {
          fr: "Un arpège est une gamme d'accord : fondamentale, tierce, quinte, octave. En {{G}} majeur : {{G}}–{{B}}–{{D}}–{{G}}. On le joue souvent sur plusieurs octaves, avec le même passage du pouce. La gamme chauffe les doigts, l'arpège apprend les distances de l'accord.",
          en: "An arpeggio is a chord spelled out: root, third, fifth, octave. In {{G}} major: {{G}}–{{B}}–{{D}}–{{G}}. It is often played over several octaves with the same thumb pass. The scale warms up the fingers; the arpeggio teaches chord distances.",
        },
      },
      {
        kind: "keyboard",
        highlight: [67, 69, 71, 72, 74, 76, 78, 79],
        caption: {
          fr: "{{G}} majeur sur une octave : le {{F♯}} est la seule touche noire.",
          en: "{{G}} major over one octave: {{F♯}} is the only black key.",
        },
      },
      {
        kind: "tip",
        title: { fr: "Travaillez la formule, pas la photo", en: "Learn the formula, not the photograph" },
        text: {
          fr: "Si vous mémorisez seulement l'image des touches d'une gamme, vous serez perdu dans la tonalité suivante. Dites la formule à voix haute en jouant : ton, ton, demi-ton… Elle fonctionne dans les douze tonalités.",
          en: "If you memorise only the picture of one scale's keys, you will be lost in the next key. Say the formula out loud while playing: tone, tone, semitone… It works in all twelve keys.",
        },
      },
      {
        kind: "quiz",
        question: {
          fr: "Quel bémol contient la gamme de {{F}} majeur ?",
          en: "Which flat does {{F}} major contain?",
        },
        options: [
          { fr: "{{B♭}}", en: "{{B♭}}" },
          { fr: "{{E♭}}", en: "{{E♭}}" },
          { fr: "Aucun", en: "None" },
        ],
        answer: 0,
        explain: {
          fr: "{{F}} majeur a un seul bémol : {{B♭}}. C'est l'armure qui permet à la formule majeure de fonctionner en partant de {{F}}.",
          en: "{{F}} major has a single flat: {{B♭}}. It is the signature that makes the major formula work starting from {{F}}.",
        },
      },
    ],
    drill: {
      mode: "play",
      clef: "treble",
      pool: [67, 69, 71, 72, 74, 76, 78, 79],
      matchOctave: true,
      length: 12,
      prompt: { fr: "Jouez la note de {{G}} majeur affichée", en: "Play the {{G}} major note shown" },
    },
  },
  {
    slug: "reading-chords-inversions",
    level: 4,
    category: "reading",
    minutes: 8,
    title: { fr: "Lire les accords et les renversements", en: "Reading chords and inversions" },
    summary: {
      fr: "Trois notes empilées se lisent de bas en haut, et le même accord peut se présenter dans trois positions.",
      en: "Three stacked notes are read bottom-up, and the same chord can appear in three positions.",
    },
    blocks: [
      {
        kind: "p",
        text: {
          fr: "Un accord écrit sur la portée se lit de bas en haut. Les notes empilées verticalement se jouent ensemble. En {{C}} majeur, l'accord parfait se présente {{C}}–{{E}}–{{G}} : c'est la position fondamentale, avec la fondamentale en bas.",
          en: "A chord written on the staff is read from bottom to top. Vertically stacked notes are played together. In {{C}} major the triad appears as {{C}}–{{E}}–{{G}}: root position, with the root in the bass.",
        },
      },
      {
        kind: "staff",
        notes: [67],
        chords: [[60, 64, 67]],
        clef: "treble",
        timeSignature: "4/4",
        caption: {
          fr: "Position fondamentale écrite : les trois notes sont empilées.",
          en: "Root position on the staff: the three notes are stacked.",
        },
      },
      {
        kind: "keyboard",
        highlight: [60, 64, 67],
        caption: {
          fr: "Position fondamentale : {{C}}–{{E}}–{{G}}, la fondamentale en bas.",
          en: "Root position: {{C}}–{{E}}–{{G}}, the root at the bottom.",
        },
      },
      {
        kind: "p",
        text: {
          fr: "Un renversement déplace la note la plus basse sans changer l'accord. Premier renversement de {{C}} majeur : {{E}}–{{G}}–{{C}}. Deuxième renversement : {{G}}–{{C}}–{{E}}. Ce sont toujours les mêmes trois notes, mais la basse change, et donc la couleur et la conduite des voix.",
          en: "An inversion moves the lowest note without changing the chord. First inversion of {{C}} major: {{E}}–{{G}}–{{C}}. Second inversion: {{G}}–{{C}}–{{E}}. They are still the same three notes, but the bass changes, and with it the colour and voice leading.",
        },
      },
      {
        kind: "staff",
        notes: [72],
        chords: [[64, 67, 72]],
        clef: "treble",
        timeSignature: "4/4",
        caption: {
          fr: "Premier renversement écrit : {{E}}–{{G}}–{{C}}.",
          en: "First inversion on the staff: {{E}}–{{G}}–{{C}}.",
        },
      },
      {
        kind: "keyboard",
        highlight: [64, 67, 72],
        caption: {
          fr: "Premier renversement de {{C}} majeur : {{E}}–{{G}}–{{C}}.",
          en: "First inversion of {{C}} major: {{E}}–{{G}}–{{C}}.",
        },
      },
      {
        kind: "staff",
        notes: [76],
        chords: [[67, 72, 76]],
        clef: "treble",
        timeSignature: "4/4",
        caption: {
          fr: "Deuxième renversement écrit : {{G}}–{{C}}–{{E}}.",
          en: "Second inversion on the staff: {{G}}–{{C}}–{{E}}.",
        },
      },
      {
        kind: "tip",
        title: { fr: "Déployez l'accord pour l'entendre", en: "Spread the chord to hear it" },
        text: {
          fr: "Sans MIDI, l'application note la note supérieure ; avec un clavier MIDI, elle vérifie les trois notes de l'accord. Dans les deux cas, jouez d'abord l'accord en arpège, puis rassemblez les doigts.",
          en: "Without MIDI the app grades the top note; with a MIDI keyboard it checks all three chord tones. Either way, play the chord as an arpeggio first, then gather the fingers.",
        },
      },
      {
        kind: "quiz",
        question: {
          fr: "Quelle note est à la basse dans le premier renversement de {{C}} majeur ?",
          en: "Which note is in the bass in the first inversion of {{C}} major?",
        },
        options: [
          { fr: "{{C}}", en: "{{C}}" },
          { fr: "{{E}}", en: "{{E}}" },
          { fr: "{{G}}", en: "{{G}}" },
        ],
        answer: 1,
        explain: {
          fr: "Le premier renversement place la tierce ({{E}}) à la basse, puis {{G}} et {{C}}. L'accord reste {{C}} majeur, mais sa basse est {{E}}.",
          en: "First inversion puts the third ({{E}}) in the bass, then {{G}} and {{C}}. The chord is still {{C}} major, but its bass is {{E}}.",
        },
      },
    ],
  },
  {
    slug: "sight-reading-method",
    level: 4,
    category: "reading",
    minutes: 8,
    title: { fr: "La méthode de lecture à vue", en: "The sight-reading method" },
    summary: {
      fr: "La lecture à vue n'est pas un test : c'est une méthode de balayage, de comptage et de lâcher-prise.",
      en: "Sight-reading is not a test: it is a method of scanning, counting and letting go.",
    },
    blocks: [
      {
        kind: "p",
        text: {
          fr: "La lecture à vue est une compétence à part. Un bon lecteur ne déchiffre pas plus vite note par note : il reconnaît des groupes, des intervalles et des formules rythmiques. C'est pourquoi il faut la travailler séparément, avec du matériel plus facile que le répertoire en cours.",
          en: "Sight-reading is its own skill. A good reader does not decode faster note by note: they recognise groups, intervals and rhythmic formulas. That is why it needs separate practice, with material easier than current repertoire.",
        },
      },
      {
        kind: "p",
        text: {
          fr: "Avant de jouer, faites un balayage de quelques secondes : armure, mesure, ambitus, figures rythmiques, reprises, et la mesure qui semble la plus difficile. Puis comptez une mesure à vide et commencez. Si vous vous trompez, continuez : s'arrêter pour corriger détruit le rythme et l'écoute.",
          en: "Before playing, scan for a few seconds: key signature, metre, range, rhythmic figures, repeats, and the bar that looks hardest. Then count one empty bar and begin. If you make a mistake, keep going: stopping to correct destroys the rhythm and the listening.",
        },
      },
      {
        kind: "tip",
        title: { fr: "Les yeux une mesure en avance", en: "Eyes one bar ahead" },
        text: {
          fr: "Vos yeux doivent lire la mesure suivante pendant que vos mains jouent celle-ci. C'est inconfortable au début, comme conduire en regardant loin devant. Commencez très lentement, puis laissez la lecture prendre de l'avance.",
          en: "Your eyes should read the next bar while your hands play the current one. It is uncomfortable at first, like driving while looking far ahead. Start very slowly, then let the reading run ahead.",
        },
      },
      {
        kind: "quiz",
        question: {
          fr: "Quel matériel choisir pour progresser en lecture à vue ?",
          en: "What material should you choose to improve sight-reading?",
        },
        options: [
          {
            fr: "Un morceau à la limite de vos capacités",
            en: "A piece at the edge of your ability",
          },
          {
            fr: "Un morceau un niveau en dessous de votre répertoire",
            en: "A piece one level below your repertoire",
          },
          { fr: "Un morceau beaucoup plus difficile", en: "A much harder piece" },
        ],
        answer: 1,
        explain: {
          fr: "La lecture à vue s'entraîne en fluence, pas en survie. Un niveau en dessous permet de lire des groupes et de garder le rythme ; trop difficile, on déchiffre note à note et on perd l'écoute.",
          en: "Sight-reading trains fluency, not survival. One level below lets you read groups and keep the rhythm; too hard and you decode note by note and lose the listening.",
        },
      },
    ],
    drill: {
      mode: "staff",
      clef: "treble",
      pool: [60, 62, 64, 65, 67, 69, 71, 72],
      matchOctave: true,
      length: 12,
      prompt: {
        fr: "Balayez, comptez, puis jouez sans vous arrêter",
        en: "Scan, count, then play without stopping",
      },
    },
  },
  {
    slug: "pedal",
    level: 4,
    category: "technique",
    minutes: 7,
    title: { fr: "La pédale de sustain", en: "The sustain pedal" },
    summary: {
      fr: "La pédale ne rend pas seulement plus fort : elle relie les harmonies et donne de l'espace au son.",
      en: "The pedal does not just make things louder: it connects harmonies and gives the sound room.",
    },
    blocks: [
      {
        kind: "p",
        text: {
          fr: "La pédale de droite, dite de sustain, relève les étouffoirs et laisse les cordes continuer à sonner après que la touche est relâchée. C'est ce qui permet d'enchaîner un accord avec le suivant sans coupure.",
          en: "The right pedal, the sustain pedal, lifts the dampers and lets the strings keep ringing after the key is released. That is what lets one chord connect to the next without a gap.",
        },
      },
      {
        kind: "p",
        text: {
          fr: "La technique de base est la pédale syncopée : jouez l'accord, puis appuyez sur la pédale juste après, pendant que le son est encore là. Gardez-la pendant l'accord, puis relevez et réappuyez au moment du changement d'harmonie. On change la pédale sur le changement d'accord, pas sur chaque note.",
          en: "The basic technique is syncopated pedalling: play the chord, then press the pedal just after, while the sound is still ringing. Hold it through the chord, then lift and press again at the harmony change. You change the pedal when the chord changes, not on every note.",
        },
      },
      {
        kind: "tip",
        title: { fr: "La pédale s'écoute", en: "Pedal with your ears" },
        text: {
          fr: "Si deux harmonies se mélangent et que le son devient boueux, vous avez changé la pédale trop tard. Si le son s'arrête net, vous l'avez changée trop tôt. Le bon moment est celui où l'oreille n'entend ni trou ni flou.",
          en: "If two harmonies blur together and the sound turns muddy, you changed the pedal too late. If the sound stops dead, you changed it too early. The right moment is where the ear hears neither a hole nor a smear.",
        },
      },
      {
        kind: "quiz",
        question: {
          fr: "Quand faut-il changer la pédale de sustain ?",
          en: "When should you change the sustain pedal?",
        },
        options: [
          { fr: "Sur chaque note", en: "On every note" },
          { fr: "À chaque changement d'harmonie", en: "At every harmony change" },
          { fr: "Le moins souvent possible", en: "As rarely as possible" },
        ],
        answer: 1,
        explain: {
          fr: "La pédale relie les notes d'une même harmonie et se renouvelle quand l'accord change. C'est l'oreille qui décide, pas le pied.",
          en: "The pedal connects the notes of one harmony and resets when the chord changes. The ear decides, not the foot.",
        },
      },
    ],
  },
  {
    slug: "intervals",
    level: 4,
    category: "ear",
    minutes: 7,
    title: { fr: "Reconnaître les intervalles", en: "Recognise intervals" },
    summary: {
      fr: "Une tierce, une quinte, une octave : les distances ont un son, et ce son s'apprend.",
      en: "A third, a fifth, an octave: distances have a sound, and that sound can be learned.",
    },
    blocks: [
      {
        kind: "p",
        text: {
          fr: "Un intervalle se compte en incluant la première et la dernière note. De {{C}} à {{E}}, on compte {{C}}, {{D}}, {{E}} : c'est une tierce. De {{C}} à {{G}} : {{C}}, {{D}}, {{E}}, {{F}}, {{G}}, une quinte. De {{C}} au {{C}} suivant : une octave.",
          en: "An interval is counted inclusively, from the first note to the last. {{C}} to {{E}} is {{C}}, {{D}}, {{E}} — a third. {{C}} to {{G}} is {{C}}, {{D}}, {{E}}, {{F}}, {{G}} — a fifth. {{C}} to the next {{C}} is an octave.",
        },
      },
      {
        kind: "staff",
        notes: [60, 64],
        clef: "treble",
        names: ["C", "E"],
        caption: { fr: "Une tierce majeure : {{C}}–{{E}}.", en: "A major third: {{C}}–{{E}}." },
      },
      {
        kind: "staff",
        notes: [60, 67],
        clef: "treble",
        names: ["C", "G"],
        caption: { fr: "Une quinte juste : {{C}}–{{G}}.", en: "A perfect fifth: {{C}}–{{G}}." },
      },
      {
        kind: "staff",
        notes: [60, 72],
        clef: "treble",
        names: ["C", "C"],
        caption: { fr: "Une octave : {{C}}–{{C}}.", en: "An octave: {{C}}–{{C}}." },
      },
      {
        kind: "tip",
        title: { fr: "Ancrez chaque intervalle dans une chanson", en: "Anchor each interval in a song" },
        text: {
          fr: "Une quinte juste, c'est le premier saut de « Ah ! vous dirai-je, maman ». Une octave, c'est « Somewhere Over the Rainbow ». Une tierce majeure, c'est le début de « Kumbaya ». Chanter l'intervalle avant de le jouer est la façon la plus rapide de l'entendre.",
          en: "The first leap of “Twinkle, Twinkle, Little Star” is a perfect fifth. An octave is “Somewhere Over the Rainbow”. A major third is the opening of “Kumbaya”. Singing the interval before playing it is the fastest way to hear it.",
        },
      },
      {
        kind: "quiz",
        question: {
          fr: "Quel intervalle sépare {{C}} de {{G}} ?",
          en: "Which interval separates {{C}} and {{G}}?",
        },
        options: [
          { fr: "Une tierce", en: "A third" },
          { fr: "Une quinte", en: "A fifth" },
          { fr: "Une octave", en: "An octave" },
        ],
        answer: 1,
        explain: {
          fr: "{{C}}, {{D}}, {{E}}, {{F}}, {{G}} : cinq degrés, donc une quinte. C'est l'intervalle le plus stable après l'octave.",
          en: "{{C}}, {{D}}, {{E}}, {{F}}, {{G}}: five degrees, so a fifth. It is the most stable interval after the octave.",
        },
      },
    ],
  },
  {
    slug: "syncopation-and-6-8",
    level: 4,
    category: "rhythm",
    minutes: 7,
    title: { fr: "Syncopes et mesure 6/8", en: "Syncopation and 6/8 time" },
    summary: {
      fr: "Quand l'accent tombe entre les temps, la musique respire autrement.",
      en: "When the accent falls between the beats, the music breathes differently.",
    },
    blocks: [
      {
        kind: "p",
        text: {
          fr: "Une syncope place l'accent sur un temps faible, ou entre deux temps. Au lieu de 1 2 3 4, vous entendez 1 et 2 et 3 et 4. C'est ce qui donne du mouvement au jazz, au reggae et à beaucoup de musique populaire.",
          en: "Syncopation places the accent on a weak beat, or between beats. Instead of 1 2 3 4 you hear 1 and 2 and 3 and 4. It is what gives jazz, reggae and much popular music its push.",
        },
      },
      {
        kind: "p",
        text: {
          fr: "La mesure 6/8 compte six croches par mesure, mais elle se sent en deux grands temps de trois croches : ONE-two-three FOUR-five-six. C'est une mesure composée : chaque grand temps contient trois subdivisions. Une valse se sent en trois, un 6/8 en deux groupes de trois.",
          en: "6/8 has six eighth notes per bar, but it feels like two big beats of three: ONE-two-three FOUR-five-six. It is a compound metre: each big beat contains three subdivisions. A waltz feels like three; 6/8 feels like two groups of three.",
        },
      },
      {
        kind: "staff",
        notes: [60, 62, 64, 65, 67, 69],
        clef: "treble",
        durations: [0.5, 0.5, 0.5, 0.5, 0.5, 0.5],
        timeSignature: "4/4",
        tuplets: [{ from: 0, to: 2, numNotes: 3, notesOccupied: 2 }],
        rests: [{ after: 5, beats: 1 }],
        caption: {
          fr: "Un triolet : trois croches dans le temps de deux. Le chiffre 3 coiffe le groupe.",
          en: "A triplet: three eighth notes in the time of two. The number 3 brackets the group.",
        },
      },
      { kind: "metronome" },
      {
        kind: "tip",
        title: { fr: "Comptez la subdivision", en: "Count the subdivision" },
        text: {
          fr: "Pour sentir un 6/8, comptez à voix haute « 1 2 3 4 5 6 » en accentuant le 1 et le 4. Puis retirez les chiffres et gardez seulement le balancement. La main doit suivre le grand balancement, pas chacune des six croches.",
          en: "To feel 6/8, count “1 2 3 4 5 6” out loud with a stronger 1 and 4. Then drop the numbers and keep only the sway. The hand follows the big sway, not each of the six eighth notes.",
        },
      },
      {
        kind: "quiz",
        question: {
          fr: "Combien de croches contient une mesure 6/8 ?",
          en: "How many eighth notes are in a 6/8 bar?",
        },
        options: [
          { fr: "Trois", en: "Three" },
          { fr: "Quatre", en: "Four" },
          { fr: "Six", en: "Six" },
        ],
        answer: 2,
        explain: {
          fr: "Le chiffre du haut indique six croches, regroupées en deux temps de trois. C'est pour cela que la mesure se sent en deux, pas en six.",
          en: "The top number says six eighth notes, grouped into two beats of three. That is why the metre feels in two, not in six.",
        },
      },
    ],
  },
  {
    slug: "counterpoint",
    level: 5,
    category: "theory",
    minutes: 8,
    title: { fr: "Le contrepoint", en: "Counterpoint" },
    summary: {
      fr: "Deux mélodies indépendantes qui marchent ensemble, sans qu'aucune ne devienne un simple accompagnement.",
      en: "Two independent melodies walking together, with neither reduced to a mere accompaniment.",
    },
    blocks: [
      {
        kind: "p",
        text: {
          fr: "Le contrepoint est l'art de faire entendre plusieurs lignes mélodiques en même temps. Ce n'est pas une mélodie avec des accords dessous : chaque voix a son propre contour, son propre rythme, et pourtant elles forment un ensemble cohérent. Bach en est le maître absolu.",
          en: "Counterpoint is the art of hearing several melodic lines at once. It is not a melody with chords underneath: each voice has its own shape and rhythm, yet together they make a coherent whole. Bach is its absolute master.",
        },
      },
      {
        kind: "p",
        text: {
          fr: "Dans une invention de Bach, une voix présente un motif — le sujet — puis l'autre voix le reprend, souvent une quinte plus haut ou plus bas. Les voix se répondent, se croisent et se poursuivent. C'est une conversation, pas un discours avec fond sonore.",
          en: "In a Bach invention one voice presents a motif — the subject — then the other voice takes it up, often a fifth higher or lower. The voices answer, cross and chase each other. It is a conversation, not a speech with background sound.",
        },
      },
      {
        kind: "staff",
        notes: [60, 62, 64, 65, 67, 69, 71, 72],
        clef: "treble",
        names: ["C", "D", "E", "F", "G", "A", "B", "C"],
        caption: {
          fr: "Un motif qui monte par pas : dans une invention, il sera repris par l'autre voix.",
          en: "A motif rising by step: in an invention the other voice will take it up.",
        },
      },
      {
        kind: "tip",
        title: { fr: "Travaillez chaque voix séparément", en: "Learn each voice alone" },
        text: {
          fr: "Jouez d'abord la voix du haut seule, puis celle du bas, jusqu'à pouvoir chanter l'une pendant que vous jouez l'autre. Réunir deux lignes sans les connaître séparément, c'est comme réciter un dialogue sans savoir qui parle.",
          en: "Play the upper voice alone, then the lower, until you can sing one while playing the other. Joining two lines without knowing them separately is like reciting a dialogue without knowing who is speaking.",
        },
      },
      {
        kind: "quiz",
        question: {
          fr: "Qu'est-ce qui distingue le contrepoint d'une mélodie accompagnée ?",
          en: "What distinguishes counterpoint from a melody with accompaniment?",
        },
        options: [
          { fr: "Toutes les voix ont la même rythmique", en: "All voices share the same rhythm" },
          { fr: "Chaque voix est une ligne mélodique indépendante", en: "Each voice is an independent melodic line" },
          { fr: "Il n'y a jamais d'accords", en: "There are never any chords" },
        ],
        answer: 1,
        explain: {
          fr: "Dans le contrepoint, l'accompagnement n'existe pas au sens habituel : chaque voix pourrait être chantée seule. Les accords sont le résultat des lignes, pas leur point de départ.",
          en: "In counterpoint there is no accompaniment in the usual sense: each voice could be sung alone. Chords are the result of the lines, not their starting point.",
        },
      },
    ],
  },
  {
    slug: "style-and-ornaments",
    level: 5,
    category: "repertoire",
    minutes: 8,
    title: { fr: "Style et ornements", en: "Style and ornaments" },
    summary: {
      fr: "La même note ne se joue pas de la même façon en 1720 et en 1890. Le style, c'est choisir comment.",
      en: "The same note is not played the same way in 1720 and in 1890. Style is choosing how.",
    },
    blocks: [
      {
        kind: "p",
        text: {
          fr: "Chaque époque a ses habitudes de toucher, d'articulation et de tempo. Le baroque privilégie un toucher clair, peu de pédale et des ornements nombreux. Le classique recherche l'équilibre et la transparence. Le romantique chante, rubato et pédale large. Le XXe siècle peut être percussif, dissonant ou minimaliste.",
          en: "Each era has habits of touch, articulation and tempo. Baroque favours clear touch, little pedal and many ornaments. Classical seeks balance and transparency. Romantic music sings, with rubato and generous pedal. The twentieth century can be percussive, dissonant or minimalist.",
        },
      },
      {
        kind: "p",
        text: {
          fr: "Un ornement est une note ou un groupe de notes ajouté pour décorer une ligne. Le trille alterne rapidement entre la note et sa voisine supérieure. Le mordant fait un aller-retour rapide. La note de passage orne une note plus longue. Dans la musique baroque, le trille commence souvent sur la note supérieure, pas sur la note principale.",
          en: "An ornament is a note or group of notes added to decorate a line. A trill alternates quickly between the note and its upper neighbour. A mordent makes a quick turn. A grace note decorates a longer note. In Baroque music the trill often starts on the upper note, not the main note.",
        },
      },
      {
        kind: "staff",
        notes: [72, 74, 72, 71, 72],
        clef: "treble",
        durations: [0.5, 0.5, 0.5, 0.5, 2],
        timeSignature: "4/4",
        names: ["C", "D", "C", "B", "C"],
        ornaments: [{ index: 0, mark: "tr" }],
        fingerings: [
          { index: 0, finger: "1" },
          { index: 1, finger: "2" },
          { index: 2, finger: "1" },
          { index: 3, finger: "2" },
          { index: 4, finger: "1" },
        ],
        texts: [{ index: 0, text: "trille" }],
        caption: {
          fr: "Un trille écrit en toutes notes : {{C}}–{{D}}–{{C}}–{{B}}–{{C}}, avec doigté et symbole.",
          en: "A trill written out: {{C}}–{{D}}–{{C}}–{{B}}–{{C}}, with fingering and the ornament symbol.",
        },
      },
      {
        kind: "tip",
        title: { fr: "Écoutez avant de décider", en: "Listen before deciding" },
        text: {
          fr: "Le style ne se réduit pas à des règles : c'est un ensemble de décisions au service de la phrase. Écoutez plusieurs interprétations du même morceau, puis choisissez celle qui rend la ligne la plus claire pour vous.",
          en: "Style is not just rules: it is a set of decisions in service of the phrase. Listen to several interpretations of the same piece, then choose the one that makes the line clearest to you.",
        },
      },
      {
        kind: "quiz",
        question: {
          fr: "Dans la musique baroque, un trille commence souvent sur…",
          en: "In Baroque music a trill often starts on…",
        },
        options: [
          { fr: "La note principale", en: "The main note" },
          { fr: "La note supérieure", en: "The upper note" },
          { fr: "La note inférieure", en: "The lower note" },
        ],
        answer: 1,
        explain: {
          fr: "La convention baroque veut que le trille commence sur la note supérieure, ce qui crée une dissonance expressive avant de résoudre. Les habitudes changent selon les époques et les traités.",
          en: "Baroque convention starts the trill on the upper note, creating an expressive dissonance before resolving. Habits change with era and treatise.",
        },
      },
    ],
  },
  {
    slug: "minor-scales",
    level: 5,
    category: "technique",
    minutes: 9,
    title: { fr: "Les gammes mineures", en: "Minor scales" },
    summary: {
      fr: "Trois formes pour une même couleur : naturelle, harmonique, mélodique.",
      en: "Three forms for one colour: natural, harmonic and melodic.",
    },
    blocks: [
      {
        kind: "p",
        text: {
          fr: "Une gamme mineure a trois formes. La mineure naturelle suit l'armure sans altération supplémentaire : {{A}} mineur = {{A}}, {{B}}, {{C}}, {{D}}, {{E}}, {{F}}, {{G}}, {{A}}. La mineure harmonique monte le septième degré d'un demi-ton ({{G♯}}) pour créer une tension vers la tonique. La mineure mélodique monte en plus le sixième degré à la montée ({{F♯}} et {{G♯}}), puis revient à la forme naturelle à la descente.",
          en: "A minor scale has three forms. Natural minor follows the key signature with no extra accidentals: {{A}} minor = {{A}}, {{B}}, {{C}}, {{D}}, {{E}}, {{F}}, {{G}}, {{A}}. Harmonic minor raises the seventh degree by a semitone ({{G♯}}) to create tension toward the tonic. Melodic minor also raises the sixth degree ascending ({{F♯}} and {{G♯}}), then returns to natural minor descending.",
        },
      },
      {
        kind: "staff",
        notes: [57, 59, 60, 62, 64, 65, 67, 69],
        clef: "treble",
        keySignature: "Am",
        timeSignature: "4/4",
        names: ["A", "B", "C", "D", "E", "F", "G", "A"],
        caption: {
          fr: "{{A}} mineur naturelle : aucune altération, même armure que {{C}} majeur.",
          en: "{{A}} natural minor: no accidentals, same signature as {{C}} major.",
        },
      },
      {
        kind: "staff",
        notes: [57, 59, 60, 62, 64, 65, 68, 69],
        clef: "treble",
        keySignature: "Am",
        timeSignature: "4/4",
        names: ["A", "B", "C", "D", "E", "F", "G♯", "A"],
        caption: {
          fr: "{{A}} mineur harmonique : le {{G}} devient {{G♯}}.",
          en: "{{A}} harmonic minor: {{G}} becomes {{G♯}}.",
        },
      },
      {
        kind: "keyboard",
        highlight: [57, 59, 60, 62, 64, 65, 68, 69],
        caption: {
          fr: "{{A}} mineur harmonique : la seule touche noire est le {{G♯}}.",
          en: "{{A}} harmonic minor: the only black key is {{G♯}}.",
        },
      },
      {
        kind: "tip",
        title: { fr: "La relative mineure", en: "The relative minor" },
        text: {
          fr: "Chaque majeur a une relative mineure qui partage son armure, une tierce mineure plus bas. {{C}} majeur et {{A}} mineur ont la même armure. {{G}} majeur et {{E}} mineur aussi. C'est pourquoi une armure ne dit pas à elle seule si le morceau est majeur ou mineur : la tonique et la cadence le disent.",
          en: "Every major key has a relative minor sharing its signature, a minor third below. {{C}} major and {{A}} minor share a signature. {{G}} major and {{E}} minor do too. That is why a key signature alone does not tell you major or minor: the tonic and the cadence do.",
        },
      },
      {
        kind: "quiz",
        question: {
          fr: "Quelle est la relative mineure de {{C}} majeur ?",
          en: "What is the relative minor of {{C}} major?",
        },
        options: [
          { fr: "{{A}} mineur", en: "{{A}} minor" },
          { fr: "{{E}} mineur", en: "{{E}} minor" },
          { fr: "{{D}} mineur", en: "{{D}} minor" },
        ],
        answer: 0,
        explain: {
          fr: "La relative mineure se trouve une tierce mineure sous la tonique majeure : {{C}} → {{A}}. Elle partage l'armure de {{C}} majeur.",
          en: "The relative minor is a minor third below the major tonic: {{C}} → {{A}}. It shares {{C}} major's key signature.",
        },
      },
    ],
    drill: {
      mode: "play",
      clef: "treble",
      pool: [57, 59, 60, 62, 64, 65, 68, 69],
      matchOctave: true,
      length: 12,
      prompt: { fr: "Jouez la note de {{A}} mineur affichée", en: "Play the {{A}} minor note shown" },
    },
  },
  {
    slug: "arpeggios-and-keys",
    level: 5,
    category: "technique",
    minutes: 9,
    title: { fr: "Arpèges et nouvelles tonalités", en: "Arpeggios and new keys" },
    summary: {
      fr: "Un arpège est un accord déployé. Changement de tonalité, même geste.",
      en: "An arpeggio is a chord spread out. New key, same gesture.",
    },
    blocks: [
      {
        kind: "p",
        text: {
          fr: "Un arpège déploie les notes d'un accord : fondamentale, tierce, quinte, octave. En {{C}} majeur : {{C}}, {{E}}, {{G}}, {{C}}. On le joue souvent sur deux ou trois octaves, avec un passage du pouce au même endroit que dans la gamme. L'arpège apprend les distances de l'accord, la gamme apprend le pas à pas.",
          en: "An arpeggio spreads out a chord: root, third, fifth, octave. In {{C}} major: {{C}}, {{E}}, {{G}}, {{C}}. It is often played over two or three octaves, with the thumb pass in the same place as the scale. The arpeggio teaches chord distances; the scale teaches step-by-step motion.",
        },
      },
      {
        kind: "staff",
        notes: [60, 64, 67, 72],
        clef: "treble",
        timeSignature: "4/4",
        names: ["C", "E", "G", "C"],
        caption: {
          fr: "L'arpège de {{C}} majeur : fondamentale, tierce, quinte, octave.",
          en: "The {{C}} major arpeggio: root, third, fifth, octave.",
        },
      },
      {
        kind: "p",
        text: {
          fr: "Les mêmes gestes fonctionnent en {{G}} majeur ({{G}}–{{B}}–{{D}}–{{G}}), en {{F}} majeur ({{F}}–{{A}}–{{C}}–{{F}}), en {{D}} majeur ({{D}}–{{F♯}}–{{A}}–{{D}}). Ce qui change, ce sont les touches noires et l'armure. Travaillez une tonalité par semaine plutôt que toutes à la fois.",
          en: "The same gestures work in {{G}} major ({{G}}–{{B}}–{{D}}–{{G}}), {{F}} major ({{F}}–{{A}}–{{C}}–{{F}}) and {{D}} major ({{D}}–{{F♯}}–{{A}}–{{D}}). What changes is the black keys and the signature. Work one key per week rather than all at once.",
        },
      },
      {
        kind: "tip",
        title: { fr: "Écoutez la quinte", en: "Listen for the fifth" },
        text: {
          fr: "Dans un arpège, la quinte est le point d'appui. Si elle sonne faux, l'accord entier paraît faux. Jouez lentement en écoutant la tierce, puis la quinte, puis l'octave, avant de tout enchaîner.",
          en: "In an arpeggio the fifth is the anchor. If it sounds wrong, the whole chord feels wrong. Play slowly, listening to the third, then the fifth, then the octave, before joining everything.",
        },
      },
      {
        kind: "quiz",
        question: {
          fr: "Quelles notes forment l'arpège de {{F}} majeur ?",
          en: "Which notes make up the {{F}} major arpeggio?",
        },
        options: [
          { fr: "{{F}}–{{A}}–{{C}}–{{F}}", en: "{{F}}–{{A}}–{{C}}–{{F}}" },
          { fr: "{{F}}–{{G}}–{{A}}–{{F}}", en: "{{F}}–{{G}}–{{A}}–{{F}}" },
          { fr: "{{F}}–{{A♭}}–{{C}}–{{F}}", en: "{{F}}–{{A♭}}–{{C}}–{{F}}" },
        ],
        answer: 0,
        explain: {
          fr: "{{F}} majeur a un {{B♭}} à l'armure, mais l'arpège de {{F}} majeur est {{F}}–{{A}}–{{C}}–{{F}} : fondamentale, tierce majeure, quinte, octave.",
          en: "{{F}} major has a {{B♭}} in its signature, but the {{F}} major arpeggio is {{F}}–{{A}}–{{C}}–{{F}}: root, major third, fifth, octave.",
        },
      },
    ],
    drill: {
      mode: "play",
      clef: "treble",
      pool: [60, 64, 67, 72],
      matchOctave: true,
      length: 10,
      prompt: { fr: "Jouez la note de l'arpège de {{C}} affichée", en: "Play the {{C}} arpeggio note shown" },
    },
  },
  {
    slug: "improvise",
    level: 5,
    category: "performance",
    minutes: 8,
    title: { fr: "Improviser sans peur", en: "Improvise without fear" },
    summary: {
      fr: "Improviser, ce n'est pas inventer à partir de rien : c'est choisir des contraintes et les répéter.",
      en: "Improvising is not inventing from nothing: it is choosing constraints and repeating them.",
    },
    blocks: [
      {
        kind: "p",
        text: {
          fr: "L'improvisation fait peur parce qu'on croit devoir trouver des notes neuves à chaque seconde. En réalité, elle repose sur des motifs répétés, variés et déplacés. Commencez avec cinq notes — {{C}}, {{D}}, {{E}}, {{F}}, {{G}} — et une seule cellule rythmique. Vous avez déjà un vocabulaire.",
          en: "Improvisation feels scary because you think you must find new notes every second. In reality it rests on motifs repeated, varied and moved. Start with five notes — {{C}}, {{D}}, {{E}}, {{F}}, {{G}} — and a single rhythmic cell. You already have a vocabulary.",
        },
      },
      {
        kind: "p",
        text: {
          fr: "La main gauche peut tenir une note ou un rythme simple : un bourdon sur {{C}}, ou une basse {{C}}–{{G}}. La main droite joue trois ou quatre notes, s'arrête, écoute, puis répond. Le silence fait partie de l'improvisation : il donne de l'espace à la phrase suivante.",
          en: "The left hand can hold a note or a simple rhythm: a {{C}} drone, or a {{C}}–{{G}} bass. The right hand plays three or four notes, stops, listens, then answers. Silence is part of improvisation: it gives the next phrase room.",
        },
      },
      {
        kind: "tip",
        title: { fr: "La contrainte libère", en: "Constraint frees you" },
        text: {
          fr: "Plus les règles sont simples, plus vous pouvez écouter. Essayez : une note tenue à la main gauche, quatre notes à la main droite, une phrase de deux mesures, puis silence. Recommencez en changeant une seule chose.",
          en: "The simpler the rules, the more you can listen. Try: one held note in the left hand, four notes in the right, a two-bar phrase, then silence. Repeat changing only one thing.",
        },
      },
      {
        kind: "quiz",
        question: {
          fr: "Quel est le meilleur point de départ pour une première improvisation ?",
          en: "What is the best starting point for a first improvisation?",
        },
        options: [
          {
            fr: "Une gamme de cinq notes, un rythme simple et une note tenue",
            en: "A five-note scale, a simple rhythm and a held note",
          },
          { fr: "Toutes les touches du clavier", en: "Every key on the piano" },
          { fr: "Un morceau difficile appris par cœur", en: "A hard piece learned by heart" },
        ],
        answer: 0,
        explain: {
          fr: "Les contraintes réduisent le nombre de décisions et libèrent l'oreille. Une gamme de cinq notes et un rythme suffisent pour commencer à parler.",
          en: "Constraints reduce the number of decisions and free the ear. A five-note scale and a rhythm are enough to start speaking.",
        },
      },
    ],
  },
  {
    slug: "compose-a-melody",
    level: 5,
    category: "performance",
    minutes: 8,
    title: { fr: "Composer une mélodie", en: "Compose a melody" },
    summary: {
      fr: "Une mélodie est une phrase : un motif, une répétition, une réponse, et une cadence.",
      en: "A melody is a sentence: a motif, a repetition, an answer, and a cadence.",
    },
    blocks: [
      {
        kind: "p",
        text: {
          fr: "Une phrase musicale fonctionne comme une phrase parlée. Elle a un début, un développement et une fin. Le motif est la plus petite idée reconnaissable : trois ou quatre notes avec un rythme. Répétez-le, varié-le, puis terminez par une cadence.",
          en: "A musical phrase works like a spoken sentence. It has a beginning, a development and an end. The motif is the smallest recognisable idea: three or four notes with a rhythm. Repeat it, vary it, then finish with a cadence.",
        },
      },
      {
        kind: "p",
        text: {
          fr: "La forme la plus simple est la phrase de quatre mesures : deux mesures « question », deux mesures « réponse ». La question peut finir sur la dominante ({{G}}), la réponse sur la tonique ({{C}}). C'est ce retour à la tonique qui donne le sentiment d'achèvement.",
          en: "The simplest shape is a four-bar phrase: two bars of “question”, two bars of “answer”. The question can end on the dominant ({{G}}), the answer on the tonic ({{C}}). That return to the tonic creates the sense of completion.",
        },
      },
      {
        kind: "tip",
        title: { fr: "Chantez avant d'écrire", en: "Sing before you write" },
        text: {
          fr: "Si vous pouvez chanter votre mélodie, elle existe déjà. Écrivez-la ensuite, ou jouez-la à l'application pour la garder. La notation est un aide-mémoire, pas la source de l'idée.",
          en: "If you can sing your melody, it already exists. Write it down afterwards, or play it into the app to keep it. Notation is a memory aid, not the source of the idea.",
        },
      },
      {
        kind: "quiz",
        question: {
          fr: "Qu'est-ce qui donne à une phrase son sentiment de fin ?",
          en: "What gives a phrase its feeling of ending?",
        },
        options: [
          { fr: "Une cadence qui revient à la tonique", en: "A cadence returning to the tonic" },
          { fr: "Le plus grand nombre de notes possible", en: "As many notes as possible" },
          { fr: "Un changement de tempo au hasard", en: "A random tempo change" },
        ],
        answer: 0,
        explain: {
          fr: "La cadence est la ponctuation de la musique. Une cadence parfaite sur la tonique termine la phrase ; une demi-cadence sur la dominante la laisse ouverte.",
          en: "The cadence is music's punctuation. A perfect cadence on the tonic closes the phrase; a half cadence on the dominant leaves it open.",
        },
      },
    ],
  },
  {
    slug: "sonata-form",
    level: 6,
    category: "theory",
    minutes: 8,
    title: { fr: "La forme sonate", en: "Sonata form" },
    summary: {
      fr: "Le voyage en trois étapes qui structure des centaines de premiers mouvements.",
      en: "The three-stage journey that structures hundreds of first movements.",
    },
    blocks: [
      {
        kind: "p",
        text: {
          fr: "La forme sonate organise un mouvement en trois grandes parties. L'exposition présente deux thèmes contrastants, souvent l'un énergique et l'autre lyrique. Le développement prend des fragments de ces thèmes, les transforme et module dans des tonalités lointaines. La réexposition ramène les deux thèmes, cette fois dans la tonalité principale.",
          en: "Sonata form organises a movement in three large parts. The exposition presents two contrasting themes, often one energetic and one lyrical. The development takes fragments of those themes, transforms them and modulates to distant keys. The recapitulation brings both themes back, this time in the home key.",
        },
      },
      {
        kind: "p",
        text: {
          fr: "Écoutez le début d'une sonate de Mozart ou de Beethoven comme un retour à la maison. L'exposition part de la tonique, le développement s'en éloigne et crée une tension, la réexposition revient et résout. Reconnaître ce trajet change complètement la façon d'écouter et de mémoriser.",
          en: "Hear the opening of a Mozart or Beethoven sonata as a journey home. The exposition starts in the tonic, the development moves away and builds tension, the recapitulation returns and resolves. Recognising that route changes how you listen and memorise.",
        },
      },
      {
        kind: "tip",
        title: { fr: "Suivez les cadences", en: "Follow the cadences" },
        text: {
          fr: "Pour repérer les sections à l'oreille, écoutez les cadences : les moments où la musique semble respirer et conclure. Une cadence parfaite dans la tonique signale souvent la fin de l'exposition ou de la réexposition.",
          en: "To find the sections by ear, listen for cadences: the moments where the music seems to breathe and conclude. A perfect cadence in the tonic often signals the end of the exposition or the recapitulation.",
        },
      },
      {
        kind: "quiz",
        question: {
          fr: "Quelle section ramène les thèmes dans la tonalité principale ?",
          en: "Which section brings the themes back in the home key?",
        },
        options: [
          { fr: "L'exposition", en: "The exposition" },
          { fr: "Le développement", en: "The development" },
          { fr: "La réexposition", en: "The recapitulation" },
        ],
        answer: 2,
        explain: {
          fr: "La réexposition reprend le matériau de l'exposition, mais réorganise les tonalités pour que tout rentre à la maison. C'est ce retour qui donne le sentiment d'achèvement.",
          en: "The recapitulation restates the exposition's material but reorganises the keys so everything comes home. That return creates the sense of completion.",
        },
      },
    ],
  },
  {
    slug: "performance-and-memory",
    level: 6,
    category: "performance",
    minutes: 8,
    title: { fr: "Mémoriser et se produire", en: "Memory and performance" },
    summary: {
      fr: "La mémoire n'est pas un don : c'est quatre systèmes qu'on entraîne, et une scène qu'on apprivoise.",
      en: "Memory is not a gift: it is four systems you train, and a stage you get used to.",
    },
    blocks: [
      {
        kind: "p",
        text: {
          fr: "Une pièce mémorisée repose sur quatre appuis. La mémoire musculaire retient les gestes. La mémoire visuelle retient l'image du clavier et de la partition. La mémoire auditive retient le son de la suite. La mémoire analytique retient la structure, les accords et les points de repère. Les pianistes solides en utilisent au moins trois.",
          en: "A memorised piece rests on four supports. Muscle memory holds the gestures. Visual memory holds the image of the keyboard and the score. Aural memory holds the sound of what comes next. Analytical memory holds the structure, chords and landmarks. Secure pianists use at least three.",
        },
      },
      {
        kind: "p",
        text: {
          fr: "Pour vérifier une mémoire, jouez la pièce en partant de plusieurs endroits, pas seulement du début. Si vous ne pouvez commencer qu'au début, vous connaissez le chemin, pas la musique. Chantez la ligne pendant que vous jouez, ou jouez une main pendant que vous chantez l'autre.",
          en: "To test a memory, start the piece from several places, not only the beginning. If you can only start at the start, you know the route, not the music. Sing the line while you play, or play one hand while singing the other.",
        },
      },
      {
        kind: "tip",
        title: { fr: "Répétez la performance, pas seulement les notes", en: "Rehearse the performance, not just the notes" },
        text: {
          fr: "Faites des essais sans arrêter, même si vous vous trompez. Enregistrez-vous, jouez devant une personne, puis devant deux. Le trac est une activation du corps, pas une preuve d'incompétence : respirez lentement, sentez le banc, écoutez le premier son avant de bouger.",
          en: "Do run-throughs without stopping, even if you make a mistake. Record yourself, play for one person, then two. Stage fright is bodily arousal, not proof of incompetence: breathe slowly, feel the bench, hear the first sound before you move.",
        },
      },
      {
        kind: "quiz",
        question: {
          fr: "Quelle est la manière la plus solide de mémoriser une pièce ?",
          en: "What is the most secure way to memorise a piece?",
        },
        options: [
          {
            fr: "La jouer très souvent, vite, jusqu'à ce que les doigts la connaissent",
            en: "Play it very often, fast, until the fingers know it",
          },
          {
            fr: "Combiner mémoire auditive, visuelle, analytique et musculaire",
            en: "Combine aural, visual, analytical and muscle memory",
          },
          {
            fr: "Ne travailler que les passages difficiles",
            en: "Practise only the difficult passages",
          },
        ],
        answer: 1,
        explain: {
          fr: "La mémoire musculaire seule s'effondre sous le trac. Quatre appuis qui se vérifient mutuellement résistent au stress et aux interruptions.",
          en: "Muscle memory alone collapses under pressure. Four supports that check each other resist stress and interruptions.",
        },
      },
    ],
  },
];

export function lessonBySlug(slug: string): Lesson | undefined {
  return LESSONS.find((lesson) => lesson.slug === slug);
}

export function pieceBySlug(slug: string): Piece | undefined {
  return PIECES.find((piece) => piece.slug === slug);
}
