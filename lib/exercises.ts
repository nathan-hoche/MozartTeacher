import type { Piece } from "@/lib/curriculum";
import type { Localized } from "@/lib/i18n/config";

type Key = {
  slug: string;
  /** Note token, rendered with the visitor's naming system. */
  label: string;
  root: number;
  signature: string;
};

const KEYS: Key[] = [
  { slug: "c", label: "{{C}}", root: 60, signature: "C" },
  { slug: "db", label: "{{D♭}}", root: 61, signature: "Db" },
  { slug: "d", label: "{{D}}", root: 62, signature: "D" },
  { slug: "eb", label: "{{E♭}}", root: 63, signature: "Eb" },
  { slug: "e", label: "{{E}}", root: 64, signature: "E" },
  { slug: "f", label: "{{F}}", root: 65, signature: "F" },
  { slug: "fs", label: "{{F♯}}", root: 66, signature: "F#" },
  { slug: "g", label: "{{G}}", root: 67, signature: "G" },
  { slug: "ab", label: "{{A♭}}", root: 68, signature: "Ab" },
  { slug: "a", label: "{{A}}", root: 69, signature: "A" },
  { slug: "bb", label: "{{B♭}}", root: 70, signature: "Bb" },
  { slug: "b", label: "{{B}}", root: 71, signature: "B" },
];

const MAJOR = [0, 2, 4, 5, 7, 9, 11, 12];
const NATURAL_MINOR = [0, 2, 3, 5, 7, 8, 10, 12];
const HARMONIC_MINOR = [0, 2, 3, 5, 7, 8, 11, 12];
const MELODIC_MINOR = [0, 2, 3, 5, 7, 9, 11, 12];
const FIVE_FINGER = [0, 2, 4, 5, 7, 4, 2, 0];
const ARPEGGIO = [0, 4, 7, 12, 7, 4, 0];
const BROKEN = [0, 4, 7, 12, 7, 4, 0, 4, 7, 12];
const CONTRARY = [
  0, 12, 1, 11, 2, 10, 3, 9, 4, 8, 5, 7, 6, 6, 7, 5, 8, 4, 9, 3, 10, 2, 11, 1, 12,
];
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
  keySignature: string = key.signature,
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
    keySignature,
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
          fr: `Position à cinq doigts en ${key.label}`,
          en: `Five-finger pattern in ${key.label}`,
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
          fr: `Lecture à vue en ${key.label}`,
          en: `Sight-reading in ${key.label}`,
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
          fr: `Gamme majeure de ${key.label}`,
          en: `${key.label} major scale`,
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
          fr: `Cadence I–IV–V–I en ${key.label}`,
          en: `I–IV–V–I cadence in ${key.label}`,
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
          fr: `Arpège majeur de ${key.label}`,
          en: `${key.label} major arpeggio`,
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
          fr: `Mineure naturelle de ${key.label}`,
          en: `${key.label} natural minor`,
        },
        {
          fr: "La mineure naturelle suit l'armure, sans altération ajoutée.",
          en: "Natural minor follows the key signature with no extra accidentals.",
        },
        `${key.signature}m`,
      ),
      exercise(
        key,
        "broken-chord",
        4,
        66,
        notes(key.root, BROKEN),
        {
          fr: `Accord brisé en ${key.label}`,
          en: `Broken chord in ${key.label}`,
        },
        {
          fr: "L'accord déployé en noires : écoutez la quinte, puis l'octave.",
          en: "The chord spread out in quarter notes: listen for the fifth, then the octave.",
        },
      ),
      exercise(
        key,
        "harmonic-minor",
        5,
        58,
        notes(key.root, HARMONIC_MINOR),
        {
          fr: `Mineure harmonique de ${key.label}`,
          en: `${key.label} harmonic minor`,
        },
        {
          fr: "Le septième degré monte d'un demi-ton et tire vers la tonique.",
          en: "The seventh degree rises a semitone and pulls toward the tonic.",
        },
        `${key.signature}m`,
      ),
      exercise(
        key,
        "melodic-minor",
        5,
        58,
        notes(key.root, MELODIC_MINOR),
        {
          fr: `Mineure mélodique de ${key.label}`,
          en: `${key.label} melodic minor`,
        },
        {
          fr: "Sixième et septième montent : cet exercice travaille la forme ascendante.",
          en: "Sixth and seventh rise: this exercise works the ascending form.",
        },
        `${key.signature}m`,
      ),
      exercise(
        key,
        "contrary",
        5,
        60,
        notes(key.root, CONTRARY),
        {
          fr: `Mouvement contraire en ${key.label}`,
          en: `Contrary motion in ${key.label}`,
        },
        {
          fr: "Deux voix virtuelles vont en sens opposé : écoutez l'écart se resserrer puis s'ouvrir.",
          en: "Two virtual voices move in opposite directions: hear the gap close, then open.",
        },
      ),
      exercise(
        key,
        "chromatic",
        5,
        60,
        notes(key.root, CHROMATIC),
        {
          fr: `Gamme chromatique en ${key.label}`,
          en: `Chromatic scale in ${key.label}`,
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
