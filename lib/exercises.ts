import type { Piece } from "@/lib/curriculum";
import type { Localized } from "@/lib/i18n/config";

type Key = {
  slug: string;
  label: Localized;
  root: number;
  signature: string;
};

const KEYS: Key[] = [
  { slug: "c", label: { fr: "do", en: "C" }, root: 60, signature: "C" },
  { slug: "db", label: { fr: "ré♭", en: "D♭" }, root: 61, signature: "Db" },
  { slug: "d", label: { fr: "ré", en: "D" }, root: 62, signature: "D" },
  { slug: "eb", label: { fr: "mi♭", en: "E♭" }, root: 63, signature: "Eb" },
  { slug: "e", label: { fr: "mi", en: "E" }, root: 64, signature: "E" },
  { slug: "f", label: { fr: "fa", en: "F" }, root: 65, signature: "F" },
  { slug: "fs", label: { fr: "fa♯", en: "F♯" }, root: 66, signature: "F#" },
  { slug: "g", label: { fr: "sol", en: "G" }, root: 67, signature: "G" },
  { slug: "ab", label: { fr: "la♭", en: "A♭" }, root: 68, signature: "Ab" },
  { slug: "a", label: { fr: "la", en: "A" }, root: 69, signature: "A" },
  { slug: "bb", label: { fr: "si♭", en: "B♭" }, root: 70, signature: "Bb" },
  { slug: "b", label: { fr: "si", en: "B" }, root: 71, signature: "B" },
];

const MAJOR = [0, 2, 4, 5, 7, 9, 11, 12];
const NATURAL_MINOR = [0, 2, 3, 5, 7, 8, 10, 12];
const HARMONIC_MINOR = [0, 2, 3, 5, 7, 8, 11, 12];
const MELODIC_MINOR = [0, 2, 3, 5, 7, 9, 11, 12];
const FIVE_FINGER = [0, 2, 4, 5, 7, 4, 2, 0];
const ARPEGGIO = [0, 4, 7, 12, 7, 4, 0];
const BROKEN = [0, 4, 7, 12, 7, 4, 0, 4, 7, 12];
const CONTRARY = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 11, 10, 9, 8, 7, 6, 5, 4, 3, 2, 1, 0];
const CHROMATIC = Array.from({ length: 13 }, (_, index) => index).concat(
  Array.from({ length: 12 }, (_, index) => 11 - index),
);
const SIGHT = [0, 2, 4, 7, 4, 2, 0, 4, 7, 9, 7, 4, 2, 0];

function notes(root: number, intervals: number[], lastBeats = 2) {
  return intervals.map((interval, index) => ({
    midi: root + interval,
    beats: index === intervals.length - 1 ? lastBeats : 1,
  }));
}

function chord(root: number, intervals: number[], beats = 2) {
  const midis = intervals.map((interval) => root + interval).sort((a, b) => a - b);
  return { midi: midis[midis.length - 1], beats, midis };
}

function exercise(
  key: Key,
  type: string,
  level: Piece["level"],
  bpm: number,
  notesValue: Piece["notes"],
  title: Localized,
  hint: Localized,
): Piece {
  return {
    slug: `exercise-${type}-${key.slug}`,
    title,
    composer: {
      fr: "Mozart Teacher · exercice généré",
      en: "Mozart Teacher · generated exercise",
    },
    category: "exercise",
    collection: "exercise",
    level,
    bpm,
    keySignature: key.signature,
    meter: [4, 4],
    notes: notesValue,
    hint,
  };
}

function buildExercises(): Piece[] {
  const out: Piece[] = [];
  for (const key of KEYS) {
    out.push(
      exercise(
        key,
        "five-finger",
        1,
        72,
        notes(key.root, FIVE_FINGER),
        {
          fr: `Position à cinq doigts en ${key.label.fr}`,
          en: `Five-finger pattern in ${key.label.en}`,
        },
        {
          fr: "Cinq doigts, cinq touches, puis retour. Gardez la main ronde.",
          en: "Five fingers, five keys, then back. Keep the hand rounded.",
        },
      ),
      exercise(
        key,
        "sight-reading",
        2,
        66,
        notes(key.root, SIGHT),
        {
          fr: `Lecture à vue en ${key.label.fr}`,
          en: `Sight-reading in ${key.label.en}`,
        },
        {
          fr: "Balayez la forme avant de jouer : pas, saut, retour.",
          en: "Scan the shape before playing: step, skip, return.",
        },
      ),
      exercise(
        key,
        "major-scale",
        3,
        60,
        notes(key.root, MAJOR),
        {
          fr: `Gamme majeure de ${key.label.fr}`,
          en: `${key.label.en} major scale`,
        },
        {
          fr: "Ton, ton, demi-ton, ton, ton, ton, demi-ton. Passage du pouce après le troisième doigt.",
          en: "Tone, tone, semitone, tone, tone, tone, semitone. Thumb passes after the third finger.",
        },
      ),
      exercise(
        key,
        "cadence",
        3,
        66,
        [
          chord(key.root, [0, 4, 7]),
          chord(key.root, [5, 9, 12]),
          chord(key.root, [7, 11, 14]),
          chord(key.root, [0, 4, 7]),
        ],
        {
          fr: `Cadence I–IV–V–I en ${key.label.fr}`,
          en: `I–IV–V–I cadence in ${key.label.en}`,
        },
        {
          fr: "Quatre accords, quatre temps forts. Avec MIDI, l'appli vérifie les trois notes.",
          en: "Four chords, four strong beats. With MIDI, the app checks all three notes.",
        },
      ),
      exercise(
        key,
        "arpeggio",
        4,
        60,
        notes(key.root, ARPEGGIO),
        {
          fr: `Arpège majeur de ${key.label.fr}`,
          en: `${key.label.en} major arpeggio`,
        },
        {
          fr: "Fondamentale, tierce, quinte, octave, puis retour.",
          en: "Root, third, fifth, octave, then back.",
        },
      ),
      exercise(
        key,
        "natural-minor",
        4,
        60,
        notes(key.root, NATURAL_MINOR),
        {
          fr: `Mineure naturelle de ${key.label.fr}`,
          en: `${key.label.en} natural minor`,
        },
        {
          fr: "La mineure naturelle suit l'armure, sans altération ajoutée.",
          en: "Natural minor follows the key signature with no extra accidentals.",
        },
      ),
      exercise(
        key,
        "broken-chord",
        4,
        66,
        notes(key.root, BROKEN),
        {
          fr: `Accord brisé en ${key.label.fr}`,
          en: `Broken chord in ${key.label.en}`,
        },
        {
          fr: "L'accord déployé en croches : écoutez la quinte, puis l'octave.",
          en: "The chord spread into eighth notes: listen for the fifth, then the octave.",
        },
      ),
      exercise(
        key,
        "harmonic-minor",
        5,
        58,
        notes(key.root, HARMONIC_MINOR),
        {
          fr: `Mineure harmonique de ${key.label.fr}`,
          en: `${key.label.en} harmonic minor`,
        },
        {
          fr: "Le septième degré monte d'un demi-ton et tire vers la tonique.",
          en: "The seventh degree rises a semitone and pulls toward the tonic.",
        },
      ),
      exercise(
        key,
        "melodic-minor",
        5,
        58,
        notes(key.root, MELODIC_MINOR),
        {
          fr: `Mineure mélodique de ${key.label.fr}`,
          en: `${key.label.en} melodic minor`,
        },
        {
          fr: "Sixième et septième montent à la montée ; la descente redevient naturelle.",
          en: "Sixth and seventh rise ascending; the descent returns to natural minor.",
        },
      ),
      exercise(
        key,
        "contrary",
        5,
        60,
        notes(key.root, CONTRARY),
        {
          fr: `Mouvement contraire en ${key.label.fr}`,
          en: `Contrary motion in ${key.label.en}`,
        },
        {
          fr: "Montez puis descendez sans trou. La régularité compte plus que la vitesse.",
          en: "Rise then fall without gaps. Evenness matters more than speed.",
        },
      ),
      exercise(
        key,
        "chromatic",
        5,
        60,
        notes(key.root, CHROMATIC),
        {
          fr: `Gamme chromatique en ${key.label.fr}`,
          en: `Chromatic scale in ${key.label.en}`,
        },
        {
          fr: "Toutes les touches, une par une. Gardez le pouce léger.",
          en: "Every key, one by one. Keep the thumb light.",
        },
      ),
    );
  }
  return out.sort((a, b) => a.level - b.level || a.slug.localeCompare(b.slug));
}

export const EXERCISES: Piece[] = buildExercises();
