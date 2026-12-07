# Mozart Teacher

A piano course for someone starting from zero, played on a real piano with no MIDI cable.

Your piano talks to the app through the laptop microphone: you play a note, the app hears it, and tells you whether it was the note on the page. That loop is the whole product — every exercise is something you play, not something you click.

## What's here

- **32-lesson path in six levels** — Foundation → Reading → Playing → Intermediate → Advanced → Expert. Every lesson is tagged with one of eight classes (foundation, reading, rhythm, technique, theory, ear, repertoire, performance), and `/learn` groups by level and filters by class. The path covers rests/dots/ties, time signatures, repeats and navigation, ledger lines, dynamics and articulation, G/F/D scales, minor scales, arpeggios, chord reading, sight-reading method, improvisation and composition. The progression and its sources are documented in [`docs/piano-curriculum.md`](docs/piano-curriculum.md).
- **Real notation symbols** — the staff renderer draws key/time signatures, rests, ties, slurs, dynamics, articulations, repeat barlines, internal barlines, stacked chords, tuplets, ornaments, fingerings, text marks, sustain pedal, coda and segno. The matching lessons use them instead of describing them only in text.
- **Timing and repeats** — the piece player has a timed mode that reports early/late/on-time notes, and pieces can declare written repeat sections.
- **MIDI input** — connect a MIDI keyboard in `/setup` for polyphonic input. Single-note drills accept MIDI notes, the setup page shows held notes, ear training grades chords and melodic dictation, and the chord etude grades all three chord tones through MIDI.
- **Polyphonic microphone capture** — Basic Pitch runs locally on a short microphone clip for chord practice in ear training and chord targets in the piece player. It is optional, loaded only when used, and the single-note path stays on real-time pitchy.
- **Adaptive plan and mastery** — the home page builds a rotating daily plan from your lessons, weak pieces, drills and ear training, and shows mastery by class strand.
- **Recording** — every piece page has a local recorder: record a run-through, play it back, download it. Nothing is uploaded.
- **Songbook levels 4–6** — three new public-domain excerpts (Minuet in G, Canon in D, Turkish March) plus level filters and dots up to 6.
- **Curated course repertoire** — 20 new level 1–3 etudes, each with a short practice plan. The graded course is now 37 pieces.
- **Separated practice areas** — Course, Library, Drills, Sight-reading and My pieces. Drills contain 120 generated studies in all twelve keys; sight-reading has 12 short graded shapes.
- **Sight-reading drill** (`/reading`) — a note appears on a staff; you play it. Tracks accuracy and reaction time per note and re-weights weak notes into the next round.
- **Songbook** (`/play`) — 60 pieces and 132 generated drills/reading shapes: the 37-piece graded course (levels 1–6), a 23-piece public-domain library, 120 drills, 12 sight-reading examples, and your own pieces. Search, level/category filters, sorting, per-item records, a practice-tempo slider, note-range section practice, and three progress-aware suggestions ("continue", "needs work", "next up").
- **Left hand** — pieces with a bass part get right/left/both hands, a both-hands demo, and two-staff score display. MIDI compares simultaneous onsets across both hands; the microphone still hears one note at a time.
- **Custom songs** — drop an ABC, MusicXML or MIDI file (or paste one) on `/play`. MusicXML preserves chords and a second staff as a simplified left hand; MIDI keeps simultaneous chord tones, while ABC remains a single melody. The preview lets you edit title, composer and tempo before saving. The older `C4:1 D4:1 E4:2` text format is still available for typing by hand. Everything is stored in `localStorage`, with JSON export/import for backups.
- **Public-domain library** — traditional tunes and classical themes, transcribed as readable ABC and bundled with the app. Sources and licences are listed on `/play/credits`.
- **Rhythm trainer** (`/rhythm`) — metronome, mic onset detection (or space bar), early/late scoring per beat.
- **Ear training** (`/ear`) — play back a note, or name an interval.
- **Practice log** — every session (lesson, reading, piece, rhythm, ear) is timestamped on the home page and in settings.
- **Metronome** — Tone.js clock, 40–168 bpm, accented downbeat.
- **Audio setup** (`/setup`) — live pitch meter, middle-C check, troubleshooting.
- **Progress** — stored in `localStorage`: per-note accuracy, lesson completion, day streak.

## Running it

```bash
npm install
npm run dev      # http://localhost:3000
```

Open it in Chrome or Edge (best mic support), click **Let the app hear your piano**, and allow the microphone. Nothing is uploaded: all analysis happens in the tab.

The recorded grand piano (Salamander samples) is bundled in `public/audio/salamander/`. If loading fails, the app falls back to a synth voice, so it still works.

## Android app (fully offline)

The Android build bundles the static export, piano samples and the Basic Pitch model inside
the APK. It needs no hosting and no network after installation.

- APK: `MozartTeacher-offline.apk` (debug, sideload)
- Rebuild: `npm run mobile:apk` (JDK 21 + Android SDK)
- Install and release notes: [`docs/android-offline.md`](docs/android-offline.md)

The static export is also why the web build is no longer request-rendered: language and
note-name preferences are applied client-side from cookies after hydration.

## Stack

| Concern | Choice |
| --- | --- |
| App | Next.js 16 static export, packaged as an Android app with Capacitor 8 |
| Styling | Tailwind CSS v4 |
| Languages | [`i18next`](https://www.i18next.com/) + `react-i18next` (FR/EN) |
| Pitch detection | [`pitchy`](https://github.com/ianprime0509/pitchy) — McLeod Pitch Method, ~45 analyses/sec |
| Audio + metronome | [`tone`](https://tonejs.github.io/) with the Salamander piano samples bundled locally |
| Notation | [`vexflow`](https://www.vexflow.com/) (Bravura font bundled) |

### Why not an ML transcription model?

`pitchy` handles single notes in real time. Basic Pitch is now bundled for the cases where polyphony matters — a short microphone clip of a chord — but it needs ~1 s per inference, so it is deliberately not on the fast call-and-response path.

## Architecture

```
lib/
  engine.ts        singleton audio engine: Tone sampler, metronome, mic + pitchy,
                   and the frame→note-onset tracker
  music.ts         note math: midi ↔ name ↔ frequency ↔ VexFlow key, keyboard geometry
  notes.ts         note-name formats (letters / solfège / numbers)
  import/          importers: ABC, MusicXML (chords + second staff as left hand),
                   MIDI and the plain note list, plus normalisation and a level heuristic
  library/         ABC sources for the bundled public-domain tunes (catalog.ts)
                   and the parsed Piece list with licence metadata (index.ts)
  pieces.ts        course + library lookup, hrefs and prev/next navigation
  recommendations.ts  explainable "continue / needs work / next" suggestions
  practice-prefs.ts   remembers the practice tempo per piece
  custom-pieces.ts localStorage songbook: import, validate, delete, JSON backup
  curriculum.ts    lesson + piece content, bilingual (Localized = { fr, en });
                   lessons carry a six-point level and an eight-value class
                   category; pieces carry level, category, tempo, meter and durations
  progress.ts      localStorage store (useSyncExternalStore): per-note stats,
                   sessions log, adaptive note picking
  hooks.ts         useEngineState / useLivePitch / useNoteListener / useComputerKeyboard
  midi.ts          Web MIDI access, held-note tracking and chord listeners
  i18n/
    config.ts      locales, cookie name, Localized type, pick()
    messages/      UI catalogs (fr is the source of truth, en is type-checked)
    instances.ts   one immutable i18n instance per language
    format.ts      localized sentences (e.g. interval feedback)
components/
  Keyboard.tsx     SVG piano, clickable, shows live notes and computer-key hints
  Staff.tsx        VexFlow staff rendering: clefs, key/time signatures, notes,
                   rests, ties, slurs, dynamics, articulations, repeat barlines
  ReadingDrill.tsx the drill state machine
  PlayAlong.tsx    wait/tempo player, practice tempo, section looping
  ImportPiece.tsx  file drop, paste, preview, manual entry
  SongBook.tsx     course/library/mine tabs, filters, recommendations
  ...
```

`npm run check:library` parses every bundled ABC tune and fails if one is
unreadable; `npm run check:imports` exercises the ABC, MusicXML and MIDI readers.

### Library and imports

The library is deliberately **bundled, not fetched at runtime**: the app works
offline, there is no CORS/rate-limit/outage risk, every build is reproducible,
and the licence of each tune travels with the data. To add music, write ABC in
`lib/library/catalog.ts` with a source and licence, then run
`npm run check:library`.

Importers accept ABC (`.abc`), MusicXML (`.xml`/`.musicxml`) and MIDI
(`.mid`/`.midi`). MusicXML preserves chords and a second staff/part as a
simplified left hand; MIDI keeps simultaneous chord tones; ABC remains one
melodic line. Rests and gaps are merged into the previous note or skipped
rather than rendered, and repeat signs are played once.
Zipped `.mxl` files are not supported. Copyrighted music is never bundled; the
local importer is the escape hatch for personal use, and nothing leaves the
browser.

The engine is deliberately outside React: navigating between pages must not drop the mic
stream or rebuild the AudioContext.

### Input fallbacks

No mic? The on-screen keys are clickable, and the computer keyboard maps
`A S D F G H J K` to C4–C5 (`W E T Y U` for black keys). The input layer is shaped so a
MIDI provider can be added later without touching the drills.

## Languages

The app is **French by default**, with English available from the FR/EN switch in the nav.

- UI strings live in `lib/i18n/messages/fr.ts` and `en.ts`. `en` is typed as `typeof fr`, so a
  missing translation is a build error.
- Lesson and piece copy lives next to its structure in `lib/curriculum.ts` as `{ fr, en }`
  pairs; content and layout stay together and can't drift apart.
- The choice is stored in a `mozart_locale` cookie and read on the client after hydration.
  Static/native builds start in French, then apply the saved preference.
- Each language gets its own immutable i18next instance (`i18nFor(locale)`).
- Note names have their own preference (`/settings`): **letters** (`C4`), **solfège**
  (`do4`) or **numbers** (`1⁴`). French defaults to solfège, English to letters, and the
  choice is stored in a `mozart_notes` cookie and applied on the client.
  Octave digits follow scientific pitch notation in every format (`do4` = `C4` = middle C).
  Lesson and piece copy uses `{{C4}}` note tokens, rendered with the same setting, so prose,
  captions and quizzes always match the keyboard and staff.

To add a language: extend `LOCALES` in `lib/i18n/config.ts`, add the catalog (TypeScript will
list every missing key), and add the strings to `curriculum.ts`.

## Known limits

- **Microphone polyphony is clip-based.** Single-note feedback stays real-time through pitchy; chords through the microphone use Basic Pitch on a ~1.5 s clip. MIDI remains the low-latency path for chords and hands-together onsets.
- **Hands are practised separately by default.** Two-hand pieces expose a hand switch plus a both-hands demo. Both-hands mode grades the merged onsets (use MIDI for chords); it is not a full independent-hand assessment.
- **Timing is reported, not deeply graded.** Tempo mode reports average absolute error and early/late counts; it does not yet model expressive timing or rubato.
- **Advanced repertoire is still small.** Levels 4–6 have three public-domain excerpts plus one original chord etude.
- **No copyrighted songs.** Disney/pop melodies are protected and never bundled. The local importer is for personal use only; imported music stays in `localStorage` and is never uploaded.
- **Imports are not full engraving.** MusicXML keeps chords and splits two staves into right/left hands, but rests and gaps are skipped, multiple voices inside one staff are folded into chords, repeats are played once, and `.mxl` archives are not supported. ABC remains monophonic; MIDI keeps block chords but not overlapping voices.
- **Section practice repeats.** Selecting a note range loops it in both wait and tempo modes; press **Terminer** / **Finish** to end the run and record it.
- Very low notes (below ~C3) are less reliable on a laptop mic — the fundamental gets weak.
- The app's own piano sound can be picked up by the mic; use headphones for reference tones.

## Next

1. Spread the adaptive plan across weeks and add true spaced-repetition scheduling.
2. Expressive timing: rubato, note lengths, dynamics and articulation rather than a single offset.
3. Full multi-voice score layout: first/second endings, beaming, clef changes, 8va spans.
4. Grow the advanced public-domain repertoire beyond the current three excerpts.
5. Optional teacher review of recordings and a mock-exam mode.
