import type { Clef } from "./music";

export type DrillMode = "staff" | "play";

export type DrillConfig = {
  mode: DrillMode;
  clef: Clef;
  pool: number[];
  matchOctave: boolean;
  length: number;
  prompt?: string;
};

export type Block =
  | { kind: "p"; text: string }
  | { kind: "h"; text: string }
  | { kind: "staff"; notes: number[]; clef: Clef; caption?: string; names?: string[] }
  | { kind: "keyboard"; highlight: number[]; caption?: string }
  | { kind: "tip"; title: string; text: string }
  | { kind: "quiz"; question: string; options: string[]; answer: number; explain: string }
  | { kind: "metronome" }
  | {
      kind: "piece";
      slug: string;
      title: string;
      bpm: number;
      notes: { midi: number; beats: number }[];
      hint: string;
    };

export type Lesson = {
  slug: string;
  title: string;
  level: 1 | 2 | 3;
  minutes: number;
  summary: string;
  blocks: Block[];
  drill?: DrillConfig;
};

export type Piece = {
  slug: string;
  title: string;
  composer: string;
  bpm: number;
  notes: { midi: number; beats: number }[];
  hint: string;
};

export const PIECES: Piece[] = [
  {
    slug: "hot-cross-buns",
    title: "Hot Cross Buns",
    composer: "Traditional · three notes",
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
      { midi: 62, beats: 2 },
      { midi: 62, beats: 2 },
      { midi: 64, beats: 2 },
      { midi: 62, beats: 2 },
      { midi: 60, beats: 4 },
    ],
    hint: "Only E, D and C. If you can find C, you can play this tonight.",
  },
  {
    slug: "ode-to-joy",
    title: "Ode to Joy",
    composer: "Beethoven · right hand",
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
    hint: "The tune lives between C4 and G4 — five white keys, no black keys.",
  },
];

export const LESSONS: Lesson[] = [
  {
    slug: "find-c",
    title: "Find your way around the keys",
    level: 1,
    minutes: 6,
    summary: "The black keys are a map. Learn to find C without looking at a label.",
    blocks: [
      {
        kind: "p",
        text: "A piano can look like a wall of identical keys, but it's actually a repeating pattern with clear landmarks. Once you can see those landmarks, finding any note becomes easy — and you never have to memorise 88 keys.",
      },
      {
        kind: "p",
        text: "Look at the black keys. They are never evenly spaced: they come in repeating groups of two and three.",
      },
      {
        kind: "keyboard",
        highlight: [60],
        caption: "The white key just left of a group of two black keys is C.",
      },
      {
        kind: "tip",
        title: "The one rule that unlocks the keyboard",
        text: "C is always the white key immediately to the left of a group of two black keys. Find any group of two, step one white key to the left, and you've found a C.",
      },
      {
        kind: "p",
        text: "The pattern repeats every twelve keys. That distance is called an octave: the same letter, but higher or lower. The C nearest the middle of the keyboard is called middle C, or C4.",
      },
      {
        kind: "keyboard",
        highlight: [48, 60, 72],
        caption: "Three different C's, one octave apart. Same letter, different pitch.",
      },
      {
        kind: "p",
        text: "Try it on your own piano: play the three C's below. Listen to how they sound like the same note in different sizes.",
      },
    ],
    drill: {
      mode: "play",
      clef: "treble",
      pool: [48, 60, 72],
      matchOctave: true,
      length: 8,
      prompt: "Play the C shown",
    },
  },
  {
    slug: "note-names",
    title: "The musical alphabet",
    level: 1,
    minutes: 7,
    summary: "Seven letters, then it repeats. Plus the two names every black key has.",
    blocks: [
      {
        kind: "p",
        text: "Music uses only seven letters: A, B, C, D, E, F, G. After G it goes straight back to A. There is no H.",
      },
      {
        kind: "keyboard",
        highlight: [60, 62, 64, 65, 67, 69, 71],
        caption: "C D E F G A B — the seven white keys, then C again.",
      },
      {
        kind: "p",
        text: "The black keys are named with sharps and flats. A sharp (♯) raises a note by one key; a flat (♭) lowers it by one key. So the black key between C and D is both C♯ and D♭ — the same key, two names, depending on which direction you're thinking.",
      },
      {
        kind: "tip",
        title: "Say the pattern out loud",
        text: "C, D, E, F, G, A, B. When you're lost on the keyboard, find a C, then walk up the white keys saying the letters. That's the whole map.",
      },
      {
        kind: "quiz",
        question: "Which note comes immediately after G?",
        options: ["H", "A", "F"],
        answer: 1,
        explain: "The alphabet restarts after G. Music only uses A through G.",
      },
      {
        kind: "p",
        text: "Octave numbers tell you which version of a letter you mean. C4 is middle C, C5 is the next C up, C3 the next one down. The number changes at C, not at A.",
      },
    ],
    drill: {
      mode: "play",
      clef: "treble",
      pool: [60, 62, 64, 65, 67, 69, 71],
      matchOctave: true,
      length: 10,
      prompt: "Play this note on your piano",
    },
  },
  {
    slug: "the-staff",
    title: "Meet the staff",
    level: 2,
    minutes: 7,
    summary: "Five lines, four spaces, and the simple rule that turns dots into notes.",
    blocks: [
      {
        kind: "p",
        text: "Written music is a map of pitch. Five horizontal lines and the four spaces between them form the staff. Higher on the page means higher in sound. That's the whole idea.",
      },
      {
        kind: "staff",
        notes: [60, 62, 64, 65, 67],
        clef: "treble",
        names: ["C", "D", "E", "F", "G"],
        caption: "Middle C, then D E F G. Each note is one step higher than the last.",
      },
      {
        kind: "p",
        text: "Notice that moving up one step means moving to the very next line or space — never skipping one. A note on a line is lower than the note in the space directly above it.",
      },
      {
        kind: "p",
        text: "The curly symbol at the left is a treble clef. It tells you which lines are which. Music for the right hand is usually written in treble clef.",
      },
      {
        kind: "tip",
        title: "Middle C hangs below the staff",
        text: "Middle C doesn't fit on the five lines, so it sits on a short extra line just underneath, called a ledger line. If you see a note with a line through it below the staff, that's C4.",
      },
      {
        kind: "staff",
        notes: [60],
        clef: "treble",
        names: ["C4"],
        caption: "Middle C on its own ledger line.",
      },
    ],
    drill: {
      mode: "staff",
      clef: "treble",
      pool: [60, 62, 64, 65, 67],
      matchOctave: true,
      length: 10,
      prompt: "Which note is this?",
    },
  },
  {
    slug: "treble-clef",
    title: "Reading the treble clef",
    level: 2,
    minutes: 9,
    summary: "Lines and spaces, two mnemonics, and your first real reading practice.",
    blocks: [
      {
        kind: "p",
        text: "The treble staff has five lines. From bottom to top their notes are E, G, B, D, F. Most people learn the sentence Every Good Boy Deserves Fudge.",
      },
      {
        kind: "staff",
        notes: [64, 67, 71, 74, 77],
        clef: "treble",
        names: ["E", "G", "B", "D", "F"],
        caption: "The five lines of the treble staff.",
      },
      {
        kind: "p",
        text: "The four spaces spell a word: F, A, C, E — from the bottom space up.",
      },
      {
        kind: "staff",
        notes: [65, 69, 72, 76],
        clef: "treble",
        names: ["F", "A", "C", "E"],
        caption: "The four spaces of the treble staff.",
      },
      {
        kind: "tip",
        title: "Don't memorise, count",
        text: "Mnemonics are a shortcut, not the skill. The real skill is counting steps from a note you know. Start at middle C, then count up: line, space, line, space. In a few days you'll stop counting and start seeing.",
      },
      {
        kind: "p",
        text: "Now read a full octave: C4 up to C5, all white keys. This is the range most beginner piano music uses.",
      },
      {
        kind: "staff",
        notes: [60, 62, 64, 65, 67, 69, 71, 72],
        clef: "treble",
        names: ["C", "D", "E", "F", "G", "A", "B", "C"],
        caption: "One octave in treble clef.",
      },
    ],
    drill: {
      mode: "staff",
      clef: "treble",
      pool: [60, 62, 64, 65, 67, 69, 71, 72],
      matchOctave: true,
      length: 12,
      prompt: "Name it, then play it",
    },
  },
  {
    slug: "rhythm",
    title: "Feel the beat",
    level: 2,
    minutes: 8,
    summary: "Pitch is what note. Rhythm is when. Start with the pulse.",
    blocks: [
      {
        kind: "p",
        text: "Every piece of music has a pulse, like a heartbeat. We group those beats into bars. In 4/4 time — the most common — there are four beats in a bar, counted 1 2 3 4, with a slightly stronger accent on beat 1.",
      },
      {
        kind: "metronome",
      },
      {
        kind: "p",
        text: "Note symbols tell you how long to hold each note. In 4/4 time:",
      },
      {
        kind: "p",
        text: "A whole note takes 4 beats. A half note takes 2. A quarter note takes 1. An eighth note takes half a beat — two of them fit in one beat.",
      },
      {
        kind: "tip",
        title: "Count out loud",
        text: "Counting out loud feels silly and works. Say 1 – 2 – 3 – 4 while you play. Your hands follow your voice much more easily than they follow a metronome.",
      },
      {
        kind: "quiz",
        question: "In 4/4 time, how many beats does a half note get?",
        options: ["Half a beat", "One beat", "Two beats", "Four beats"],
        answer: 2,
        explain: "Half of a whole note (4 beats) is 2 beats. That's why it's called a half note.",
      },
      {
        kind: "quiz",
        question: "How many quarter notes fit in one 4/4 bar?",
        options: ["2", "3", "4", "8"],
        answer: 2,
        explain: "Four beats per bar, one beat per quarter note — so four quarter notes fill the bar.",
      },
    ],
  },
  {
    slug: "bass-clef",
    title: "The bass clef and your left hand",
    level: 3,
    minutes: 9,
    summary: "The other half of the page, where your left hand lives.",
    blocks: [
      {
        kind: "p",
        text: "Piano music is usually written on two staves joined together, like a bracket. The top staff is the treble clef for your right hand. The bottom is the bass clef for your left hand.",
      },
      {
        kind: "p",
        text: "The bass clef is also called the F clef, because its two dots sit either side of the F line. It covers the lower, deeper sounds.",
      },
      {
        kind: "p",
        text: "Bass staff lines, bottom to top: G, B, D, F, A — Good Boys Do Fine Always. The spaces spell A, C, E, G — All Cows Eat Grass.",
      },
      {
        kind: "staff",
        notes: [43, 47, 50, 53, 57],
        clef: "bass",
        names: ["G", "B", "D", "F", "A"],
        caption: "The five lines of the bass staff.",
      },
      {
        kind: "staff",
        notes: [45, 48, 52, 55],
        clef: "bass",
        names: ["A", "C", "E", "G"],
        caption: "The four spaces of the bass staff.",
      },
      {
        kind: "tip",
        title: "Middle C is the bridge",
        text: "Middle C sits just below the treble staff and just above the bass staff. It's the same physical key on the piano — only written in two places. When you see it with one ledger line above the bass staff, it's C4.",
      },
      {
        kind: "staff",
        notes: [48, 50, 52, 53, 55, 57, 59, 60],
        clef: "bass",
        names: ["C", "D", "E", "F", "G", "A", "B", "C"],
        caption: "One octave in bass clef, C3 to middle C.",
      },
    ],
    drill: {
      mode: "staff",
      clef: "bass",
      pool: [48, 50, 52, 53, 55, 57, 59, 60],
      matchOctave: true,
      length: 12,
      prompt: "Bass clef — which note?",
    },
  },
  {
    slug: "two-hands",
    title: "Two hands, one brain",
    level: 3,
    minutes: 7,
    summary: "Why hands-together feels impossible, and the trick that makes it work.",
    blocks: [
      {
        kind: "p",
        text: "Playing with two hands feels like patting your head and rubbing your stomach — because it is. Each hand is doing an independent job, and your brain has to run both at once. This is a coordination skill, not a talent, and it's trained the same way as any other.",
      },
      {
        kind: "p",
        text: "Start in C position: right-hand thumb on C4, left-hand little finger on C3. Five fingers cover five white keys in each hand.",
      },
      {
        kind: "keyboard",
        highlight: [48, 50, 52, 53, 55],
        caption: "Left hand, C position: 5-4-3-2-1 on C3 D3 E3 F3 G3.",
      },
      {
        kind: "keyboard",
        highlight: [60, 62, 64, 65, 67],
        caption: "Right hand, C position: 1-2-3-4-5 on C4 D4 E4 F4 G4.",
      },
      {
        kind: "tip",
        title: "The rule that saves you hours",
        text: "Practise each hand alone until it is boring. Then put them together at half speed. If you can't play it slowly, you can't play it — speed is a result, never a method.",
      },
      {
        kind: "p",
        text: "A good first target: play C–D–E–F–G with the right hand while the left hand holds a single C. Then swap. Then try both hands walking up the five keys together. Slow and even beats fast and messy, every time.",
      },
      {
        kind: "quiz",
        question: "You keep stumbling when both hands play together. What's the best next move?",
        options: [
          "Play faster so it becomes automatic",
          "Slow down until it's even, hands separately first",
          "Only practise the right hand from now on",
        ],
        answer: 1,
        explain: "Coordination is built at a speed your brain can track. Slow, even repetitions teach the pattern; fast, messy ones teach mistakes.",
      },
    ],
  },
  {
    slug: "first-piece",
    title: "Your first piece",
    level: 3,
    minutes: 10,
    summary: "Ode to Joy, one note at a time. The app waits for you.",
    blocks: [
      {
        kind: "p",
        text: "You now know enough to play real music. Ode to Joy uses only five white keys — C, D, E, F, G — and you already know where they are and how they look on the staff.",
      },
      {
        kind: "p",
        text: "In the player below the melody is written out and the app listens and waits for each note. Play at whatever speed you need — the music only moves when you do. If you play a wrong note, it will show you what it heard.",
      },
      {
        kind: "piece",
        slug: "ode-to-joy",
        title: "Ode to Joy",
        bpm: 96,
        notes: [],
        hint: "",
      },
      {
        kind: "tip",
        title: "How to practise this properly",
        text: "Play the first four notes until they're smooth. Then the next four. Then join the two groups. Never restart from the beginning every time you make a mistake — that's how you get very good at the first bar and nothing else.",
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

export const LEVEL_TITLES: Record<1 | 2 | 3, string> = {
  1: "Find the notes",
  2: "Read the page",
  3: "Play music",
};
