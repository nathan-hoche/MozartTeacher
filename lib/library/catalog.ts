import type { Localized } from "@/lib/i18n/config";
import type { PieceCategory, PieceSource } from "@/lib/curriculum";

export type LibraryTune = {
  slug: string;
  title: Localized;
  composer: Localized;
  category: PieceCategory;
  level?: 1 | 2 | 3 | 4 | 5 | 6;
  hint: Localized;
  source: PieceSource;
  /** ABC source. Kept readable so the library can be audited and edited. */
  abc: string;
};

const TRADITIONAL = (fr: string, en: string): PieceSource => ({
  name: "Traditional",
  license: { fr: "Domaine public", en: "Public domain" },
  attribution: {
    fr: `${fr} ; transcription ABC simplifiée par Mozart Teacher.`,
    en: `${en}; simplified ABC transcription by Mozart Teacher.`,
  },
});

const CLASSICAL = (composer: string, fr: string, en: string): PieceSource => ({
  name: composer,
  license: { fr: "Domaine public", en: "Public domain" },
  attribution: {
    fr: `${fr} ; transcription ABC simplifiée par Mozart Teacher.`,
    en: `${en}; simplified ABC transcription by Mozart Teacher.`,
  },
});

const CHRISTMAS = (fr: string, en: string): PieceSource => ({
  name: "Traditional",
  license: { fr: "Domaine public", en: "Public domain" },
  attribution: {
    fr: `${fr} ; transcription ABC simplifiée par Mozart Teacher.`,
    en: `${en}; simplified ABC transcription by Mozart Teacher.`,
  },
});

export const LIBRARY_TUNES: LibraryTune[] = [
  {
    slug: "amazing-grace",
    title: { fr: "Amazing Grace", en: "Amazing Grace" },
    composer: { fr: "John Newton · traditionnel", en: "John Newton · traditional" },
    category: "traditional",
    level: 2,
    hint: {
      fr: "Trois temps par mesure, beaucoup de notes tenues. Laissez la main se poser sur chaque note longue.",
      en: "Three beats per bar and plenty of long notes. Let the hand settle on every held note.",
    },
    source: TRADITIONAL("Mélodie de cantique traditionnelle", "Traditional hymn melody"),
    abc: `X:1
T:Amazing Grace
C:Traditional
M:3/4
L:1/4
Q:1/4=80
K:C
G | C2 E | C2 E | D3 | C2 A, | G,3 |
G2 C | E2 D | C3 |
G | C2 E | C2 E | D3 | C2 A, | G,3 |
G2 C | E2 D | C3 |`,
  },
  {
    slug: "auld-lang-syne",
    title: { fr: "Auld Lang Syne", en: "Auld Lang Syne" },
    composer: { fr: "Traditionnel écossais", en: "Scottish traditional" },
    category: "traditional",
    level: 2,
    hint: {
      fr: "La levée d'une note avant chaque phrase est l'occasion de respirer. Comptez-la à voix haute.",
      en: "The one-note pickup before each phrase is your breath. Count it out loud.",
    },
    source: TRADITIONAL("Mélodie traditionnelle écossaise", "Traditional Scottish melody"),
    abc: `X:1
T:Auld Lang Syne
C:Traditional Scottish
M:4/4
L:1/4
Q:1/4=92
K:C
G | C C C E | D C D E | C C E G | A2 G2 |
E | C C C E | D C D E | C E G A | G2 E2 |
D | C C C E | D C D E | C E G A | G2 E2 |
C | C C C E | D C D E | C E G A | G2 E2 | C4 |`,
  },
  {
    slug: "yankee-doodle",
    title: { fr: "Yankee Doodle", en: "Yankee Doodle" },
    composer: { fr: "Traditionnel américain", en: "American traditional" },
    category: "traditional",
    level: 1,
    hint: {
      fr: "Sept touches blanches, un rythme très régulier. Le passage vers le bas est le seul endroit à surveiller.",
      en: "Seven white keys and a very steady rhythm. The dip below {{C}} is the only place to watch.",
    },
    source: TRADITIONAL("Mélodie traditionnelle américaine", "Traditional American melody"),
    abc: `X:1
T:Yankee Doodle
C:Traditional
M:4/4
L:1/4
Q:1/4=112
K:C
C C D E | C E D2 | C C D E | C2 B,2 |
C C D E | F E D C | B, G, A, B, | C2 C2 |`,
  },
  {
    slug: "oh-susanna",
    title: { fr: "Oh! Susanna", en: "Oh! Susanna" },
    composer: { fr: "Stephen Foster", en: "Stephen Foster" },
    category: "traditional",
    level: 2,
    hint: {
      fr: "La mélodie monte et redescend en escalier. Gardez le poignet souple sur les notes répétées.",
      en: "The tune climbs and steps back down. Keep the wrist light on the repeated notes.",
    },
    source: TRADITIONAL("Mélodie de Stephen Foster", "Stephen Foster melody"),
    abc: `X:1
T:Oh! Susanna
C:Stephen Foster
M:4/4
L:1/4
Q:1/4=104
K:C
C C E G | G A G E | C C E G | G2 E2 |
C C E G | G A G E | C C E G | E D C2 |`,
  },
  {
    slug: "camptown-races",
    title: { fr: "Camptown Races", en: "Camptown Races" },
    composer: { fr: "Stephen Foster", en: "Stephen Foster" },
    category: "traditional",
    level: 2,
    hint: {
      fr: "Les « doo-dah » sont des notes courtes et détachées. Jouez-les plus légères que le reste.",
      en: "The “doo-dah” notes are short and detached. Play them lighter than the rest.",
    },
    source: TRADITIONAL("Mélodie de Stephen Foster", "Stephen Foster melody"),
    abc: `X:1
T:Camptown Races
C:Stephen Foster
M:4/4
L:1/4
Q:1/4=108
K:C
C E G G | A G E C | A G A G | C2 C2 |
C E G G | A G E C | D D E D | C2 C2 |`,
  },
  {
    slug: "skip-to-my-lou",
    title: { fr: "Skip to My Lou", en: "Skip to My Lou" },
    composer: { fr: "Traditionnel américain", en: "American traditional" },
    category: "children",
    level: 1,
    hint: {
      fr: "Trois notes identiques puis un petit saut. C'est un excellent morceau pour débuter.",
      en: "Three identical notes, then a small jump. A perfect first tune.",
    },
    source: TRADITIONAL("Mélodie traditionnelle américaine", "Traditional American melody"),
    abc: `X:1
T:Skip to My Lou
C:Traditional
M:4/4
L:1/4
Q:1/4=112
K:C
C C C E | D C C2 | C C C E | D C C2 |
C C C E | D C C2 | E E D C | D E C2 |`,
  },
  {
    slug: "this-old-man",
    title: { fr: "This Old Man", en: "This Old Man" },
    composer: { fr: "Comptine traditionnelle", en: "Traditional nursery rhyme" },
    category: "children",
    level: 1,
    hint: {
      fr: "La même phrase revient deux fois. Écoutez-la, puis laissez vos doigts la retrouver.",
      en: "The same phrase comes back twice. Listen to it, then let your fingers find it.",
    },
    source: TRADITIONAL("Comptine traditionnelle", "Traditional nursery rhyme"),
    abc: `X:1
T:This Old Man
C:Traditional
M:4/4
L:1/4
Q:1/4=104
K:C
G G G A | G E G2 | G G G A | G E G2 |
D D E D | C D E G | G G A G | E C C2 |`,
  },
  {
    slug: "happy-birthday",
    title: { fr: "Joyeux anniversaire", en: "Happy Birthday" },
    composer: { fr: "Patty et Mildred Hill", en: "Patty and Mildred Hill" },
    category: "children",
    level: 2,
    hint: {
      fr: "Deux notes longues à la fin de chaque phrase. Elles donnent au morceau son balancement.",
      en: "Two long notes close each phrase. They give the song its swing.",
    },
    source: CLASSICAL("Patty and Mildred Hill", "Mélodie « Good Morning to All »", "“Good Morning to All” melody"),
    abc: `X:1
T:Happy Birthday
C:Patty and Mildred Hill
M:4/4
L:1/4
Q:1/4=96
K:C
G G A G | C2 B2 | G G A G | D2 C2 |
G G G E | C2 B A | F F E C | D2 C2 |`,
  },
  {
    slug: "ode-to-joy-full",
    title: { fr: "Ode à la joie (thème complet)", en: "Ode to Joy (full theme)" },
    composer: { fr: "Beethoven", en: "Beethoven" },
    category: "classical",
    level: 2,
    hint: {
      fr: "La version complète du thème : deux phrases, une section contrastante, puis le retour. Repérez le retour à l'oreille.",
      en: "The complete theme: two phrases, a contrasting section, then the return. Hear the return before you play it.",
    },
    source: CLASSICAL("Beethoven", "Symphonie n° 9, thème du quatrième mouvement", "Symphony No. 9, fourth movement theme"),
    abc: `X:1
T:Ode to Joy
C:Beethoven
M:4/4
L:1/4
Q:1/4=100
K:C
E E F G | G F E D | C C D E | E3/2 D/2 D2 |
E E F G | G F E D | C C D E | D3/2 C/2 C2 |
D D E C | D E3/2 F/2 E | D C D G, |
E E F G | G F E D | C C D E | D3/2 C/2 C2 |`,
  },
  {
    slug: "korobeiniki",
    title: { fr: "Korobeiniki (thème de Tetris)", en: "Korobeiniki (Tetris theme)" },
    composer: { fr: "Traditionnel russe", en: "Russian traditional" },
    category: "traditional",
    level: 2,
    hint: {
      fr: "Un motif court qui se répète avec une note de plus chaque fois. La main reste dans la même position.",
      en: "A short motif that repeats with one extra note each time. The hand stays in one position.",
    },
    source: TRADITIONAL("Chanson folklorique russe traditionnelle", "Traditional Russian folk song"),
    abc: `X:1
T:Korobeiniki
C:Traditional Russian
M:4/4
L:1/4
Q:1/4=132
K:Am
e B c d | c B A2 | c e d c | B c d e |
c A A2 | e B c d | c B A2 | c e d c |
B c d e | c2 A2 |`,
  },
  {
    slug: "mountain-king",
    title: { fr: "Dans l'antre du roi de la montagne", en: "In the Hall of the Mountain King" },
    composer: { fr: "Edvard Grieg", en: "Edvard Grieg" },
    category: "classical",
    level: 2,
    hint: {
      fr: "Un thème qui monte par petits pas. Jouez-le d'abord très lentement, puis accélérez sans perdre la régularité.",
      en: "A theme that climbs in small steps. Play it very slowly first, then speed up without losing evenness.",
    },
    source: CLASSICAL("Edvard Grieg", "Peer Gynt, op. 23", "Peer Gynt, Op. 23"),
    abc: `X:1
T:In the Hall of the Mountain King
C:Edvard Grieg
M:4/4
L:1/4
Q:1/4=116
K:Bm
B, D E F# | F# E D B, | B, D E F# | F# E D B, |
B, D E F# | F# E D B, | D E F# G | F# E D B, |`,
  },
  {
    slug: "minuet-in-g",
    title: { fr: "Menuet en {{G}}", en: "Minuet in {{G}}" },
    composer: { fr: "Christian Petzold", en: "Christian Petzold" },
    category: "classical",
    level: 3,
    hint: {
      fr: "Trois temps par mesure, avec des croches qui dansent. Comptez 1 – 2 – 3 et laissez la dernière croche respirer.",
      en: "Three beats per bar with dancing eighth notes. Count 1 – 2 – 3 and let the last eighth note breathe.",
    },
    source: CLASSICAL("Christian Petzold", "Menuet en sol, BWV Anh. 114", "Minuet in G, BWV Anh. 114"),
    abc: `X:1
T:Minuet in G
C:Christian Petzold
M:3/4
L:1/8
Q:1/4=120
K:G
d2 GABc | d2 G2 G2 | e2 cdef | g2 G2 G2 | c2 dcBA |
B2 cBAG | F2 GABG | A2 DCB,A, | A2 BAGF | G6 |`,
  },
  {
    slug: "greensleeves",
    title: { fr: "Greensleeves", en: "Greensleeves" },
    composer: { fr: "Traditionnel anglais", en: "English traditional" },
    category: "traditional",
    level: 3,
    hint: {
      fr: "Une phrase longue qui descend, avec des rythmes pointés. Laissez la main suivre la ligne au lieu de sauter.",
      en: "A long descending phrase with dotted rhythms. Let the hand follow the line instead of jumping.",
    },
    source: TRADITIONAL("Mélodie anglaise traditionnelle, publiée pour la première fois en 1580", "Traditional English melody, first published 1580"),
    abc: `X:1
T:Greensleeves
C:Traditional English
M:3/4
L:1/8
Q:1/4=100
K:Am
A2 | c4 d2 | e3 f e2 | d4 B2 | G3 A B2 |
c4 A2 | A3 G A2 | B4 G2 | E4 A2 |
c4 d2 | e3 f e2 | d4 B2 | G3 A B2 |
c3 B A2 | A3 G A2 | B4 G2 | E4 A2 | A6 |`,
  },
  {
    slug: "scarborough-fair",
    title: { fr: "Scarborough Fair", en: "Scarborough Fair" },
    composer: { fr: "Traditionnel anglais", en: "English traditional" },
    category: "traditional",
    level: 2,
    hint: {
      fr: "Un mode dorien : la note {{F}} naturelle donne sa couleur ancienne. Écoutez-la avant de la jouer.",
      en: "A Dorian tune: the natural {{F}} gives it its old colour. Listen for it before you play it.",
    },
    source: TRADITIONAL("Ballade anglaise traditionnelle, variante dorienne", "Traditional English ballad, Dorian variant"),
    abc: `X:1
T:Scarborough Fair
C:Traditional English
M:3/4
L:1/4
Q:1/4=84
K:Ddor
D2 D | A/ A3/2 A | E3/2 F/ E | D3 | z A c |
d2 c | A B G | A2 d | d2 d | c2 A |
A G F | E3 | D2 A | G2 F | E D C | D3 |`,
  },
  {
    slug: "canon-in-d",
    title: { fr: "Canon en {{D}}", en: "Canon in {{D}}" },
    composer: { fr: "Johann Pachelbel", en: "Johann Pachelbel" },
    category: "classical",
    level: 3,
    hint: {
      fr: "Une ligne qui descend par degrés, puis remonte. C'est l'occasion d'écouter la basse sous vos doigts.",
      en: "A line that steps down, then climbs back. A good moment to hear the bass under your fingers.",
    },
    source: CLASSICAL("Johann Pachelbel", "Canon en ré, mélodie de violon", "Canon in D, violin melody"),
    abc: `X:1
T:Canon in D
C:Johann Pachelbel
M:4/4
L:1/4
Q:1/4=72
K:D
F# E D C# | B A B C# | D C# B A | G F# G A |
F# E D C# | B A B C# | D C# B A | G F# G A | D4 |`,
  },
  {
    slug: "deck-the-halls",
    title: { fr: "Deck the Halls", en: "Deck the Halls" },
    composer: { fr: "Traditionnel gallois", en: "Welsh traditional" },
    category: "christmas",
    level: 1,
    hint: {
      fr: "Quatre notes répétées, puis une descente. Parfait pour travailler la régularité sans vitesse.",
      en: "Four repeated notes, then a descent. Perfect for evenness without speed.",
    },
    source: CHRISTMAS("Mélodie galloise traditionnelle", "Traditional Welsh melody"),
    abc: `X:1
T:Deck the Halls
C:Traditional Welsh
M:4/4
L:1/4
Q:1/4=108
K:C
G G G G | A G F E | D D E F | E2 D2 |
G G G G | A G F E | D D E F | E2 D2 |`,
  },
  {
    slug: "we-wish-you-merry-christmas",
    title: { fr: "We Wish You a Merry Christmas", en: "We Wish You a Merry Christmas" },
    composer: { fr: "Traditionnel anglais", en: "English traditional" },
    category: "christmas",
    level: 2,
    hint: {
      fr: "Trois temps par mesure et une phrase qui se répète. La dernière note demande un petit saut.",
      en: "Three beats per bar and a phrase that repeats. The last note asks for a small jump.",
    },
    source: CHRISTMAS("Chant de Noël anglais traditionnel", "Traditional English carol"),
    abc: `X:1
T:We Wish You a Merry Christmas
C:Traditional English
M:3/4
L:1/4
Q:1/4=104
K:C
C C D | C F E | C C D | C G F |
C C D | C F E | C C D | C G F | C3 |`,
  },
  {
    slug: "silent-night",
    title: { fr: "Douce nuit", en: "Silent Night" },
    composer: { fr: "Franz Gruber · paroles de Joseph Mohr", en: "Franz Gruber · words by Joseph Mohr" },
    category: "christmas",
    level: 2,
    hint: {
      fr: "Six croches par mesure, beaucoup de notes tenues. Laissez la main se poser au lieu de presser.",
      en: "Six eighth notes per bar and plenty of holds. Let the hand settle instead of rushing.",
    },
    source: CLASSICAL("Franz Gruber", "Mélodie de « Douce nuit »", "“Silent Night” melody"),
    abc: `X:1
T:Silent Night
C:Franz Gruber
M:6/8
L:1/8
Q:1/4=60
K:G
D>E D B,3 | D>E D B,3 | A2 A F3 | G2 G D3 |
E2 E G>F E | D>E D B,3 | E2 E (G>F) E | (D>E) D B,3 |
A2 A c> AF | (G3 B3) | G D B, D>C A, | G,3-G,3 |`,
  },
  {
    slug: "o-come-all-ye-faithful",
    title: { fr: "Peuple fidèle", en: "O Come All Ye Faithful" },
    composer: { fr: "John Francis Wade", en: "John Francis Wade" },
    category: "christmas",
    level: 2,
    hint: {
      fr: "Une mélodie qui monte par paliers, avec un petit trait rapide au milieu. Ralentissez ce passage.",
      en: "A melody that climbs in steps, with one quick run in the middle. Slow that run down.",
    },
    source: CLASSICAL("John Francis Wade", "Mélodie de « Adeste fideles »", "“Adeste fideles” melody"),
    abc: `X:1
T:O Come All Ye Faithful
C:John Francis Wade
M:4/4
L:1/4
Q:1/4=100
K:D
d | d2 A d | e2 A2 | f e f g | f2 e d | d2 c B | c d e f | c2 B>A | A (A1/2B1/2)(c1/2d1/2)(e1/2f1/2) |
a2 g f | g2 f2 | e f d e | c>B A d | d c d e | d2 A f |
f e f g | f2 e f | g f e d | c2 d g | f2 e2 | d d3 |`,
  },
  {
    slug: "the-first-noel",
    title: { fr: "The First Noel", en: "The First Noel" },
    composer: { fr: "Traditionnel anglais", en: "English traditional" },
    category: "christmas",
    level: 3,
    hint: {
      fr: "Trois temps par mesure et des rythmes pointés. Comptez 1 – 2 – 3 en gardant la dernière note longue.",
      en: "Three beats per bar with dotted rhythms. Count 1 – 2 – 3 and keep the last note long.",
    },
    source: CHRISTMAS("Mélodie de Noël anglaise traditionnelle", "Traditional English Christmas melody"),
    abc: `X:1
T:The First Noel
C:Traditional English
M:3/4
L:1/4
Q:1/4=88
K:D
F/E/ | (D>E) F/G/ | A2 B/c/ | (d c) B | A2 (B/ c/) | (d c) B | (A B) c |
(d A) G | F2 F/E/ | (D>E) (F/ G/) | A2 B/c/ | (d c) B | A2 (B/ c/) |
(d c) B | (A B) c | (d A) G | F2 |
F/E/ | (D>E) F/G/ | A2 d/c/ | B2 B | A3 | d c B | (A B) c |
(d A) G | F2 F/E/ | (D>E) F/G/ | A2 d/c/ | B> c d/ e/ | f2 e |
d c (B | A) B (c | d) A G | F3 |`,
  },
  {
    slug: "good-king-wenceslas",
    title: { fr: "Le bon roi Wenceslas", en: "Good King Wenceslas" },
    composer: { fr: "Traditionnel · air du XVIe siècle", en: "Traditional · 16th-century melody" },
    category: "christmas",
    level: 2,
    hint: {
      fr: "Un rythme de marche très régulier. La dernière phrase descend, puis remonte vers la tonique.",
      en: "A very steady walking rhythm. The last phrase steps down, then climbs back to the tonic.",
    },
    source: CHRISTMAS("Air traditionnel du XVIe siècle", "16th-century traditional melody"),
    abc: `X:1
T:Good King Wenceslas
C:Traditional English
M:4/4
L:1/4
Q:1/4=112
K:G
G G G A | G G D2 | E D E F | G2 G2 |
G G G A | G G D2 | E D E F | G2 G2 |
D C B A | B A G2 | E D E F | G2 G2 |
D D E F | G G A2 | D C B A | (G2 c2) | G4 |`,
  },
  {
    slug: "o-little-town-of-bethlehem",
    title: { fr: "Ô petite ville de Bethléem", en: "O Little Town of Bethlehem" },
    composer: { fr: "Lewis H. Redner", en: "Lewis H. Redner" },
    category: "christmas",
    level: 3,
    hint: {
      fr: "Une note chromatique surprend au début de chaque phrase. Écoutez-la avant de la jouer.",
      en: "A chromatic note surprises at the start of each phrase. Listen for it before you play it.",
    },
    source: CLASSICAL("Lewis H. Redner", "Mélodie de « O Little Town of Bethlehem »", "“O Little Town of Bethlehem” melody"),
    abc: `X:1
T:O Little Town of Bethlehem
C:Lewis H. Redner
M:4/4
L:1/4
Q:1/4=88
K:G
B | B B ^A B | (d c) E A | G F/2G/2 A D | B3 |
B | B B e d | d c E A | G F/2G/2 B A | G3 |
B | B B A G | F2 F F | E F G A | B3 |
B | B B ^A B | d c E e | d G B>A | G3 |`,
  },
  {
    slug: "god-rest-ye-merry-gentlemen",
    title: { fr: "God Rest Ye Merry Gentlemen", en: "God Rest Ye Merry Gentlemen" },
    composer: { fr: "Traditionnel anglais", en: "English traditional" },
    category: "christmas",
    level: 3,
    hint: {
      fr: "Un mode mineur, avec un {{B♭}} à surveiller. La mélodie avance par petits groupes de quatre notes.",
      en: "A minor key with one {{B♭}} to watch. The tune moves in small groups of four notes.",
    },
    source: CHRISTMAS("Mélodie de Noël anglaise traditionnelle", "Traditional English Christmas melody"),
    abc: `X:1
T:God Rest Ye Merry Gentlemen
C:Traditional English
M:4/4
L:1/4
Q:1/4=120
K:Dm
D | D A A G | F E D C | D E F G | A3 |
D | D A A G | F E D C | D E F G | A3 |
A | B G A B | c d A G | F D E F | G2 F G |
A2 B A | A G F E | D2 F/E/D | G2 F G |
A B c d | A G F E | D4 |`,
  },
];
