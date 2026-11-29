# Mozart Teacher

A piano course for someone starting from zero, played on a real piano with no MIDI cable.

Your piano talks to the app through the laptop microphone: you play a note, the app hears it, and tells you whether it was the note on the page. That loop is the whole product — every exercise is something you play, not something you click.

## What's here

- **8-lesson path** — finding C → the musical alphabet → the staff → reading treble clef → rhythm → bass clef → two hands → a first piece.
- **Sight-reading drill** (`/reading`) — a note appears on a staff; you play it. Tracks accuracy and reaction time per note and re-weights weak notes into the next round.
- **Songbook** (`/play`) — 36 pieces in two collections: the 13-piece graded course and a 23-piece public-domain library. Tabs for course/library/your own pieces, search, level and category filters, sorting, per-song records, a practice-tempo slider, note-range section practice, and three progress-aware suggestions ("continue", "needs work", "next up").
- **Left hand** — pieces with a bass part get a hand switch (right/left) and a "hear both hands" demo. Detection is monophonic, so hands are practised one at a time.
- **Custom songs** — drop an ABC, MusicXML or MIDI file (or paste one) on `/play`; the app extracts a single melody, shows a preview, and lets you edit the title, composer and tempo before saving. The older `C4:1 D4:1 E4:2` text format is still there for typing a melody by hand. Everything is stored in `localStorage`, with JSON export/import for backups.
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

First load fetches a recorded grand piano (Salamander samples from `tonejs.github.io`). If that fails the app falls back to a synth voice, so it still works offline.

## Stack

| Concern | Choice |
| --- | --- |
| App | Next.js 16 (App Router, Cache Components), React 19, TypeScript |
| Styling | Tailwind CSS v4 |
| Languages | [`i18next`](https://www.i18next.com/) + `react-i18next` (FR/EN) |
| Pitch detection | [`pitchy`](https://github.com/ianprime0509/pitchy) — McLeod Pitch Method, ~45 analyses/sec |
| Audio + metronome | [`tone`](https://tonejs.github.io/) |
| Notation | [`vexflow`](https://www.vexflow.com/) (Bravura font bundled) |

### Why not an ML transcription model?

Spotify's Basic Pitch is the natural upgrade for chords, but it needs a window of audio (~1 s) per inference — too slow for call-and-response drills. `pitchy` is real-time and very accurate for single notes, which is what the first year of piano is. Basic Pitch is the planned path for polyphonic/chord practice.

## Architecture

```
lib/
  engine.ts        singleton audio engine: Tone sampler, metronome, mic + pitchy,
                   and the frame→note-onset tracker
  music.ts         note math: midi ↔ name ↔ frequency ↔ VexFlow key, keyboard geometry
  notes.ts         note-name formats (letters / solfège / numbers)
  import/          monophonic importers: ABC, MusicXML, MIDI and the plain note list,
                   plus normalisation and a level heuristic
  library/         ABC sources for the bundled public-domain tunes (catalog.ts)
                   and the parsed Piece list with licence metadata (index.ts)
  pieces.ts        course + library lookup, hrefs and prev/next navigation
  recommendations.ts  explainable "continue / needs work / next" suggestions
  practice-prefs.ts   remembers the practice tempo per piece
  custom-pieces.ts localStorage songbook: import, validate, delete, JSON backup
  curriculum.ts    lesson + piece content, bilingual (Localized = { fr, en });
                   pieces carry level, category, tempo, meter and note durations
  progress.ts      localStorage store (useSyncExternalStore): per-note stats,
                   sessions log, adaptive note picking
  hooks.ts         useEngineState / useLivePitch / useNoteListener / useComputerKeyboard
  i18n/
    config.ts      locales, cookie name, Localized type, pick()
    messages/      UI catalogs (fr is the source of truth, en is type-checked)
    instances.ts   one immutable i18n instance per language
    server.ts      reads the locale cookie in server components
    format.ts      localized sentences (e.g. interval feedback)
components/
  Keyboard.tsx     SVG piano, clickable, shows live notes and computer-key hints
  Staff.tsx        VexFlow staff rendering (responsive, systems, highlights, labels)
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
(`.mid`/`.midi`). Because the microphone grades one note at a time, every importer
reduces its input to a single melodic line: chords keep the highest note, rests
are merged into the previous note's hold, and repeat signs are played once.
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
- The choice is stored in a `mozart_locale` cookie and read on the server, so the HTML is
  rendered in the right language (no flash, no hydration mismatch). That makes pages render
  per request — fine for a local practice app, and the reason `cacheComponents` is off.
- Each language gets its own immutable i18next instance (`i18nFor(locale)`), which keeps
  concurrent server renders from leaking a language into each other.
- Note names have their own preference (`/settings`): **letters** (`C4`), **solfège**
  (`do4`) or **numbers** (`1⁴`). French defaults to solfège, English to letters, and the
  choice is stored in a `mozart_notes` cookie so the server renders the right labels.
  Octave digits follow scientific pitch notation in every format (`do4` = `C4` = middle C).

To add a language: extend `LOCALES` in `lib/i18n/config.ts`, add the catalog (TypeScript will
list every missing key), and add the strings to `curriculum.ts`.

## Known limits

- **Monophonic.** One note at a time; chords are rejected as ambiguous. Fast passagework is fine, simultaneous notes are not.
- **Hands are practised separately.** The mic hears one note at a time, so two-hand pieces expose a hand switch plus a both-hands demo; they are not graded together.
- **Tempo mode grades pitch in a window, not micro-timing.** Rhythm is scored separately in `/rhythm`.
- **No copyrighted songs.** Disney/pop melodies are protected and never bundled. The local importer is for personal use only; imported music stays in `localStorage` and is never uploaded.
- **Imports are monophonic.** ABC/MusicXML/MIDI files are reduced to one melody line: chords keep the highest note, rests are merged into the previous note's hold, and repeats are played once. `.mxl` archives are not supported.
- **Section practice repeats.** Selecting a note range loops it in both wait and tempo modes; press **Terminer** / **Finish** to end the run and record it.
- **No rhythm scoring yet.** The metronome teaches pulse, but notes are not graded on timing.
- Very low notes (below ~C3) are less reliable on a laptop mic — the fundamental gets weak.
- The app's own piano sound can be picked up by the mic; use headphones for reference tones.

## Next

1. Rhythm drill: onset detection + beat grid, graded attacks.
2. Left-hand parts and hands-together arrangements, then Basic Pitch/MIDI for chords.
3. Timed play-along (the piece moves on without waiting) and bar lines in the score.
4. Ear training (intervals, chord quality) and spaced repetition across sessions.
5. Grow the public-domain library from more ABC sources, validated by `npm run check:library`.
