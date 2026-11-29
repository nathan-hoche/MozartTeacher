import type { Clef } from "./music";
import type { Localized } from "./i18n/config";

export type DrillMode = "staff" | "play";

export type DrillConfig = {
  mode: DrillMode;
  clef: Clef;
  pool: number[];
  matchOctave: boolean;
  length: number;
  prompt?: Localized;
};

export type Block =
  | { kind: "p"; text: Localized }
  | { kind: "h"; text: Localized }
  | { kind: "staff"; notes: number[]; clef: Clef; caption?: Localized; names?: string[] }
  | { kind: "keyboard"; highlight: number[]; caption?: Localized }
  | { kind: "tip"; title: Localized; text: Localized }
  | { kind: "quiz"; question: Localized; options: Localized[]; answer: number; explain: Localized }
  | { kind: "metronome" }
  | { kind: "piece"; slug: string };

export type Lesson = {
  slug: string;
  level: 1 | 2 | 3;
  minutes: number;
  title: Localized;
  summary: Localized;
  blocks: Block[];
  drill?: DrillConfig;
};

export type PieceCategory = "children" | "traditional" | "classical" | "christmas";

export const PIECE_CATEGORY_KEY: Record<PieceCategory, string> = {
  children: "categoryChildren",
  traditional: "categoryTraditional",
  classical: "categoryClassical",
  christmas: "categoryChristmas",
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
  level: 1 | 2 | 3;
  bpm: number;
  notes: { midi: number; beats: number }[];
  /** optional left-hand part (simplified bass line) */
  left?: { midi: number; beats: number }[];
  hint: Localized;
  /** Time signature in quarter-note beats, used for phrases and labels. */
  meter?: [number, number];
  /** Where the piece lives: the graded course, the bundled library, or this browser. */
  collection?: "course" | "library" | "custom";
  source?: PieceSource;
};

export function pieceCollection(piece: Piece): "course" | "library" | "custom" {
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
      fr: "Trois notes seulement. Si vous trouvez do, vous pouvez le jouer ce soir.",
      en: "Only three notes. If you can find C, you can play this tonight.",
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
      { midi: 64, beats: 1 },
      { midi: 64, beats: 1 },
      { midi: 62, beats: 1 },
      { midi: 62, beats: 1 },
      { midi: 64, beats: 1 },
      { midi: 62, beats: 1 },
      { midi: 60, beats: 4 },
    ],
    hint: {
      fr: "Une mélodie qui descend et remonte, sans jamais quitter les trois mêmes touches.",
      en: "A tune that walks down and back up without leaving the same three keys.",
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
      { midi: 48, beats: 7 },
      { midi: 53, beats: 7 },
      { midi: 48, beats: 7 },
      { midi: 43, beats: 7 },
      { midi: 48, beats: 7 },
      { midi: 48, beats: 7 },
    ],
    hint: {
      fr: "La comptine la plus utile du piano : cinq notes, deux phrases, et elle se répète.",
      en: "The most useful nursery rhyme on the piano: five notes, two phrases, and it repeats.",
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
      fr: "Le « ding dang dong » descend sous le do central : un petit saut de la main, puis on revient.",
      en: "The “ding dang dong” dips below middle C: one small hand jump, then back up.",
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
      fr: "La mélodie vit entre do4 et sol4 (C4–G4) — cinq touches blanches, aucune touche noire.",
      en: "The tune lives between C4 and G4 — five white keys, no black keys.",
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
      { midi: 60, beats: 3 },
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
      { midi: 60, beats: 2 },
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
      { midi: 62, beats: 2 },
      { midi: 60, beats: 1 },
      { midi: 64, beats: 1 },
      { midi: 62, beats: 1 },
      { midi: 62, beats: 1 },
      { midi: 60, beats: 2 },
    ],
    left: [
      { midi: 48, beats: 7 },
      { midi: 43, beats: 6 },
      { midi: 48, beats: 7 },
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
      { midi: 43, beats: 8 },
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
      { midi: 69, beats: 1.5 },
      { midi: 76, beats: 0.5 },
      { midi: 75, beats: 0.5 },
      { midi: 76, beats: 0.5 },
      { midi: 75, beats: 0.5 },
      { midi: 76, beats: 0.5 },
      { midi: 71, beats: 0.5 },
      { midi: 74, beats: 0.5 },
      { midi: 72, beats: 0.5 },
      { midi: 69, beats: 1.5 },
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
      fr: "Le motif le plus célèbre du piano, avec deux touches noires. Lentement et régulièrement d'abord.",
      en: "The most famous motif on the piano, with two black keys. Slowly and evenly first.",
    },
  },
];

// Keep the library in teaching order and the prev/next links coherent.
PIECES.sort((a, b) => a.level - b.level);

export const LESSONS: Lesson[] = [
  {
    slug: "find-c",
    level: 1,
    minutes: 6,
    title: { fr: "Trouver ses repères sur le clavier", en: "Find your way around the keys" },
    summary: {
      fr: "Les touches noires sont une carte. Apprenez à trouver C sans regarder les étiquettes.",
      en: "The black keys are a map. Learn to find C without looking at a label.",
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
          fr: "La touche blanche juste à gauche d'un groupe de deux touches noires, c'est do (C).",
          en: "The white key just left of a group of two black keys is C.",
        },
      },
      {
        kind: "tip",
        title: {
          fr: "La règle qui ouvre tout le clavier",
          en: "The one rule that unlocks the keyboard",
        },
        text: {
          fr: "C se trouve toujours sur la touche blanche immédiatement à gauche d'un groupe de deux touches noires. Trouvez un groupe de deux, avancez d'une touche blanche vers la gauche, et vous avez un C.",
          en: "C is always the white key immediately to the left of a group of two black keys. Find any group of two, step one white key to the left, and you've found a C.",
        },
      },
      {
        kind: "p",
        text: {
          fr: "Le motif se répète toutes les douze touches. Cette distance s'appelle une octave : la même note, mais plus haut ou plus bas. Le do le plus proche du milieu du clavier s'appelle le do central, ou C4.",
          en: "The pattern repeats every twelve keys. That distance is called an octave: the same letter, but higher or lower. The C nearest the middle of the keyboard is called middle C, or C4.",
        },
      },
      {
        kind: "keyboard",
        highlight: [48, 60, 72],
        caption: {
          fr: "Trois C différents, séparés d'une octave. Même nom, hauteur différente.",
          en: "Three different C's, one octave apart. Same letter, different pitch.",
        },
      },
      {
        kind: "p",
        text: {
          fr: "Essayez sur votre piano : jouez les trois C ci-dessous. Écoutez comme ils sonnent comme la même note, en plus grave ou plus aigu.",
          en: "Try it on your own piano: play the three C's below. Listen to how they sound like the same note in different sizes.",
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
        highlight: [60, 62, 64, 65, 67, 69, 71],
        caption: {
          fr: "C D E F G A B — les sept touches blanches, puis C à nouveau.",
          en: "C D E F G A B — the seven white keys, then C again.",
        },
      },
      {
        kind: "p",
        text: {
          fr: "Les touches noires se nomment avec des dièses et des bémols. Un dièse (♯) monte la note d'une touche ; un bémol (♭) la descend d'une touche. La touche noire entre C et D est donc à la fois C♯ et D♭ — la même touche, deux noms, selon le sens dans lequel on pense.",
          en: "The black keys are named with sharps and flats. A sharp (♯) raises a note by one key; a flat (♭) lowers it by one key. So the black key between C and D is both C♯ and D♭ — the same key, two names, depending on which direction you're thinking.",
        },
      },
      {
        kind: "tip",
        title: { fr: "Dites le motif à voix haute", en: "Say the pattern out loud" },
        text: {
          fr: "C, D, E, F, G, A, B. Si vous êtes perdu sur le clavier, trouvez un C, puis montez les touches blanches en nommant les lettres. C'est toute la carte.",
          en: "C, D, E, F, G, A, B. When you're lost on the keyboard, find a C, then walk up the white keys saying the letters. That's the whole map.",
        },
      },
      {
        kind: "quiz",
        question: {
          fr: "Quelle note vient immédiatement après G ?",
          en: "Which note comes immediately after G?",
        },
        options: [
          { fr: "H", en: "H" },
          { fr: "A", en: "A" },
          { fr: "F", en: "F" },
        ],
        answer: 1,
        explain: {
          fr: "L'alphabet musical reprend après G. La musique n'utilise que sept lettres, de A à G.",
          en: "The alphabet restarts after G. Music only uses A through G.",
        },
      },
      {
        kind: "p",
        text: {
          fr: "Les chiffres indiquent de quelle version d'une lettre il s'agit. C4 est le do central, C5 le C du dessus, C3 celui du dessous. Le chiffre change au C, pas au A.",
          en: "Octave numbers tell you which version of a letter you mean. C4 is middle C, C5 is the next C up, C3 the next one down. The number changes at C, not at A.",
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
    slug: "the-staff",
    level: 2,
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
          fr: "Le do central, puis D E F G. Chaque note est un cran plus haut que la précédente.",
          en: "Middle C, then D E F G. Each note is one step higher than the last.",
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
        title: { fr: "Le do central pend sous la portée", en: "Middle C hangs below the staff" },
        text: {
          fr: "Le do central ne tient pas sur les cinq lignes : il s'écrit sur une petite ligne supplémentaire juste en dessous, appelée ligne supplémentaire. Si vous voyez une note traversée par une ligne sous la portée, c'est do4 (C4).",
          en: "Middle C doesn't fit on the five lines, so it sits on a short extra line just underneath, called a ledger line. If you see a note with a line through it below the staff, that's C4.",
        },
      },
      {
        kind: "staff",
        notes: [60],
        clef: "treble",
        names: ["C4"],
        caption: {
          fr: "Le do central, sur sa ligne supplémentaire.",
          en: "Middle C on its own ledger line.",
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
          fr: "La portée en clé de sol a cinq lignes. De bas en haut, leurs notes sont E, G, B, D, F — en français : mi, sol, si, ré, fa. Beaucoup de méthodes anglophones retiennent la phrase « Every Good Boy Deserves Fudge ».",
          en: "The treble staff has five lines. From bottom to top their notes are E, G, B, D, F. Most people learn the sentence Every Good Boy Deserves Fudge.",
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
          fr: "Les quatre interlignes forment F, A, C, E — de bas en haut, soit fa, la, do, mi en français.",
          en: "The four spaces spell a word: F, A, C, E — from the bottom space up.",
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
          fr: "Les moyens mnémotechniques sont un raccourci, pas la compétence. La vraie compétence, c'est de compter les crans depuis une note que vous connaissez. Partez du do central, puis montez : ligne, interligne, ligne, interligne. Dans quelques jours, vous ne comptez plus, vous voyez.",
          en: "Mnemonics are a shortcut, not the skill. The real skill is counting steps from a note you know. Start at middle C, then count up: line, space, line, space. In a few days you'll stop counting and start seeing.",
        },
      },
      {
        kind: "p",
        text: {
          fr: "Lisez maintenant une octave entière : de do4 à do5 (C4–C5), toutes les touches blanches. C'est la plage utilisée par la plupart des morceaux de débutant.",
          en: "Now read a full octave: C4 up to C5, all white keys. This is the range most beginner piano music uses.",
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
    slug: "bass-clef",
    level: 3,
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
          fr: "Les lignes de la portée en clé de fa, de bas en haut : G, B, D, F, A (sol, si, ré, fa, la). Les interlignes : A, C, E, G (la, do, mi, sol).",
          en: "Bass staff lines, bottom to top: G, B, D, F, A — Good Boys Do Fine Always. The spaces spell A, C, E, G — All Cows Eat Grass.",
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
        title: { fr: "Le do central est le pont", en: "Middle C is the bridge" },
        text: {
          fr: "Le do central se place juste sous la portée en clé de sol et juste au-dessus de la portée en clé de fa. C'est la même touche du piano — écrite à deux endroits. Quand vous le voyez sur une ligne supplémentaire au-dessus de la portée en clé de fa, c'est do4 (C4).",
          en: "Middle C sits just below the treble staff and just above the bass staff. It's the same physical key on the piano — only written in two places. When you see it with one ledger line above the bass staff, it's C4.",
        },
      },
      {
        kind: "staff",
        notes: [48, 50, 52, 53, 55, 57, 59, 60],
        clef: "bass",
        names: ["C", "D", "E", "F", "G", "A", "B", "C"],
        caption: {
          fr: "Une octave en clé de fa, de C3 au do central.",
          en: "One octave in bass clef, C3 to middle C.",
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
    slug: "two-hands",
    level: 3,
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
          fr: "Commencez en position de do : pouce de la main droite sur do4 (C4), petit doigt de la main gauche sur do3 (C3). Cinq doigts couvrent cinq touches blanches dans chaque main.",
          en: "Start in C position: right-hand thumb on C4, left-hand little finger on C3. Five fingers cover five white keys in each hand.",
        },
      },
      {
        kind: "keyboard",
        highlight: [48, 50, 52, 53, 55],
        caption: {
          fr: "Main gauche, position de do : 5-4-3-2-1 sur do3 ré3 mi3 fa3 sol3.",
          en: "Left hand, C position: 5-4-3-2-1 on C3 D3 E3 F3 G3.",
        },
      },
      {
        kind: "keyboard",
        highlight: [60, 62, 64, 65, 67],
        caption: {
          fr: "Main droite, position de do : 1-2-3-4-5 sur do4 ré4 mi4 fa4 sol4.",
          en: "Right hand, C position: 1-2-3-4-5 on C4 D4 E4 F4 G4.",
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
          fr: "Un bon premier objectif : jouez do–ré–mi–fa–sol à la main droite pendant que la main gauche tient un do. Puis échangez. Puis essayez les deux mains montant ensemble les cinq touches. Lent et régulier bat rapide et brouillon, à chaque fois.",
          en: "A good first target: play C–D–E–F–G with the right hand while the left hand holds a single C. Then swap. Then try both hands walking up the five keys together. Slow and even beats fast and messy, every time.",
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
    slug: "first-piece",
    level: 3,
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
          fr: "Vous savez maintenant assez de choses pour jouer de la vraie musique. L'Ode à la joie n'utilise que cinq touches blanches — do, ré, mi, fa, sol (C, D, E, F, G) — et vous savez déjà où elles sont et à quoi elles ressemblent sur la portée.",
          en: "You now know enough to play real music. Ode to Joy uses only five white keys — C, D, E, F, G — and you already know where they are and how they look on the staff.",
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
];

export function lessonBySlug(slug: string): Lesson | undefined {
  return LESSONS.find((lesson) => lesson.slug === slug);
}

export function pieceBySlug(slug: string): Piece | undefined {
  return PIECES.find((piece) => piece.slug === slug);
}
