<p align="center">
  <img src="public/icons/icon-512.png" alt="Mozart Teacher app icon" width="160" />
</p>

# Mozart Teacher

[![Deploy to GitHub Pages](https://github.com/nathan-hoche/MozartTeacher/actions/workflows/deploy-pages.yml/badge.svg)](https://github.com/nathan-hoche/MozartTeacher/actions/workflows/deploy-pages.yml)
[![CI](https://github.com/nathan-hoche/MozartTeacher/actions/workflows/ci.yml/badge.svg)](https://github.com/nathan-hoche/MozartTeacher/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
[![Node 22+](https://img.shields.io/badge/node-22%2B-brightgreen.svg)](#quick-start)

**A piano course that listens.** Start from zero on a real piano — acoustic or digital, no
MIDI cable required.

Play a note and the app hears it through your microphone, then tells you whether it was the
note on the page. Every exercise is something you play, not something you click. That
call-and-response loop is the whole product.

**Live demo:** <https://nathan-hoche.github.io/MozartTeacher/>

![Mozart Teacher home screen with the lesson call to action, microphone setup card and on-screen piano](docs/screenshots/home.png)

At a glance:

- **32 lessons** in six levels, from finding middle C to performing
- **60 bundled pieces** — a 37-piece graded course and a 23-piece public-domain library
- **132 drills and sight-reading shapes**, plus a metronome, rhythm trainer and ear training
- **Six level checks** — a four-station mock exam at each level boundary
- **Microphone, MIDI, on-screen keys or computer keyboard** as input
- **French and English**, French by default
- **Nothing uploaded** — analysis, progress and recordings stay on your device

## Contents

- [Quick start](#quick-start)
- [The course](#the-course-learn)
- [Playing pieces](#playing-pieces-play)
- [Practice tools](#practice-tools)
- [Level checks](#level-checks-exam)
- [Your own music](#your-own-music)
- [Progress and feedback](#progress-and-feedback)
- [How it listens](#how-it-listens)
- [Languages](#languages)
- [Android app (fully offline)](#android-app-fully-offline)
- [For developers](#for-developers)
- [Deploying to GitHub Pages](#deploying-to-github-pages)
- [Contributing and community](#contributing-and-community)
- [Licence](#licence)
- [Known limits](#known-limits)
- [Roadmap](#roadmap)

## Quick start

Requires Node 22+.

```bash
npm install
npm run dev      # http://localhost:3000
```

Open it in Chrome or Edge for the best microphone support, click **Let the app hear your
piano**, and allow the microphone.

The recorded grand piano (Salamander samples) is bundled in `public/audio/salamander/`. If
loading fails, the app falls back to a synth voice, so it still works.

## The course (`/learn`)

The path is 32 lessons in six levels — **Fondations → Lecture → Jeu → Intermédiaire →
Avancé → Expert**. Each lesson is tagged with one of eight strands (foundation, reading,
rhythm, technique, theory, ear, repertoire, performance); `/learn` groups by level and
filters by strand.

![The lesson path with the class filters above the list, grouped by level from foundation to performance](docs/screenshots/lessons.png)

The progression covers rests, dots and ties; time signatures; repeats and navigation;
ledger lines; dynamics and articulation; G, F and D major; minor scales; arpeggios; chord
reading; sight-reading method; improvisation and composition. The pedagogy and its sources
are documented in [`docs/piano-curriculum.md`](docs/piano-curriculum.md).

Lessons use real notation rather than describing it in prose. The staff renderer draws key
and time signatures, rests, ties, slurs, dynamics, articulations, repeat barlines, internal
barlines, stacked chords, tuplets, ornaments, fingerings, text marks, sustain pedal, coda
and segno.

The home page turns all of this into a rotating daily plan built from your lessons, weak
pieces, drills, ear training and any due level check, and shows mastery by strand.

## Playing pieces (`/play`)

The songbook holds **60 bundled pieces plus 132 drills/reading shapes**: the 37-piece graded
course (levels 1–6), a 23-piece public-domain library, 120 generated studies in all twelve
keys and 12 short sight-reading shapes — alongside anything you import yourself. Tabs split
Course, Library, Drills and My pieces; search, level and category filters, sorting, per-item
records and three progress-aware suggestions (“continue”, “needs work”, “next up”) keep it
navigable.

![The songbook showing course, library, drills and sight-reading tabs, recommendations, filters and piece cards](docs/screenshots/songbook.png)

- **Two modes.** Wait-for-you pauses until you play the right note; tempo mode reports
  early, late and on-time notes.
- **Practice controls.** A per-piece tempo slider, written repeat sections, and a note-range
  selector that loops a section in either mode (press **Terminer** / **Finish** to end the
  run and record it).
- **Hands.** Pieces with a bass part get right/left/both, a both-hands demo and a two-staff
  score. MIDI compares simultaneous onsets across both hands; the microphone still hears
  one note at a time.
- **Recording.** Every piece page has a local recorder: record a run-through, play it back,
  download it. Nothing is uploaded.

The player in wait mode, with the practice tempo and section controls above the score:

![A piece page with wait mode selected, practice tempo slider, section controls and the musical score](docs/screenshots/piece.png)

Library sources and licences are listed on `/play/credits`.

## Practice tools

- **Sight-reading** (`/reading`) — a note appears on a staff and you play it. Tracks
  accuracy and reaction time per note, then re-weights weak notes into the next round.
- **Rhythm trainer** (`/rhythm`) — metronome plus microphone onset detection (or space bar),
  with early/late scoring per beat.
- **Ear training** (`/ear`) — play back a note, name an interval, take melodic dictation, or
  grade chords through MIDI or a short mic clip.
- **Metronome** — Tone.js clock, 40–168 bpm, accented downbeat.
- **Audio setup** (`/setup`) — live pitch meter, middle-C check and troubleshooting.
- **Practice log** — every session (lesson, reading, piece, rhythm, ear) is timestamped on
  the home page and in settings.

The sight-reading drill mid-round: one note on the staff, live streak and accuracy, and the
keyboard as a fallback when the microphone is off.

![The sight-reading drill showing a note on the treble staff, progress, accuracy statistics and the on-screen keyboard](docs/screenshots/read-notes.png)

## Level checks (`/exam`)

Six checkpoints, one per level, sit between the course levels. Each is four short stations built
from tools that already exist, so the check tests the whole curriculum rather than one lesson:

| Station | Reuses | Pass looks like |
| --- | --- | --- |
| Piece | the player in wait mode | accurate run-through of a level piece |
| Technique | a scale or arpeggio exercise | accurate run-through |
| Sight-reading | an unseen reading drill | accuracy and pace |
| Ear | note or interval questions | 75–85% correct |

The report says which strands passed and which need work. The same readiness dots appear on
`/learn`, between levels, and once a level's lessons are complete the check joins the daily
plan, pointing at the weakest strand until it is passed. **Nothing is locked**: a check is a
compass, not a gate — passing it unlocks the next-level recommendation, not the content. The
app grades pitch and timing, not tone, posture, pedalling or interpretation, and the check
says so plainly.

## Your own music

Drop an ABC, MusicXML or MIDI file on `/play` (or paste it) to add a piece. MusicXML
preserves chords and a second staff as a simplified left hand; MIDI keeps simultaneous
chord tones; ABC remains a single melody. The preview lets you edit title, composer and
tempo before saving, and the older `C4:1 D4:1 E4:2` text format is still available for
typing by hand.

Imported pieces live in `localStorage`, with JSON export/import for backups. Zipped `.mxl`
files are not supported. Copyrighted music is never bundled; the importer is the escape
hatch for personal use, and nothing leaves the browser.

## Progress and feedback

Everything is stored locally in `localStorage`: per-note accuracy, lesson completion, day
streak and the session log. There is no account and no server.

## How it listens

Four input paths feed the same drills:

| Input | What it handles |
| --- | --- |
| MIDI keyboard | Polyphonic input, held-note display, chord grading, hands-together onsets |
| Microphone, real time | Single notes through [`pitchy`](https://github.com/ianprime0509/pitchy) at ~45 analyses/sec |
| Microphone, clip-based | Chords through Basic Pitch on a short (~1.5 s) recording |
| On-screen / computer keyboard | Clickable keys, or `A S D F G H J K` for C4–C5 and `W E T Y U` for black keys |

MIDI is configured in `/setup`. Basic Pitch runs locally, is loaded only when used, and is
deliberately kept off the fast call-and-response path because it needs about a second per
inference.

## Languages

The app is **French by default**, with English available from the FR/EN switch in the nav.

- UI strings live in `lib/i18n/messages/fr.ts` and `en.ts`. `en` is typed as `typeof fr`, so
  a missing translation is a build error.
- Lesson and piece copy lives next to its structure in `lib/curriculum.ts` as `{ fr, en }`
  pairs, so content and layout cannot drift apart.
- The choice is stored in a `mozart_locale` cookie and read on the client after hydration.
  Static and native builds start in French, then apply the saved preference.
- Each language gets its own immutable i18next instance (`i18nFor(locale)`).
- Note names have a separate preference in `/settings`: **letters** (`C4`), **solfège**
  (`do4`) or **numbers** (`1⁴`). French defaults to solfège and English to letters; the
  choice is stored in a `mozart_notes` cookie and applied on the client.
  Octave digits follow scientific pitch notation in every format (`do4` = `C4` = middle C).
  Lesson and piece copy uses `{{C4}}` note tokens rendered with the same setting, so prose,
  captions and quizzes always match the keyboard and staff.

To add a language, extend `LOCALES` in `lib/i18n/config.ts`, add the catalog (TypeScript
will list every missing key), and add the strings to `curriculum.ts`.

## Android app (fully offline)

The Android build bundles the static export, piano samples and the Basic Pitch model inside
the APK. It needs no hosting and no network after installation.

- Download: [latest GitHub Release](https://github.com/nathan-hoche/MozartTeacher/releases/latest)
  (signed release APK and AAB)
- Debug build: `npm run mobile:apk` (JDK 21 + Android SDK; debug APK is not committed)
- Release signing, Play Store checklist and offline notes:
  [`docs/android-offline.md`](docs/android-offline.md) and
  [`docs/releasing.md`](docs/releasing.md)

The static export is also why the web build is no longer request-rendered: language and
note-name preferences are applied client-side from cookies after hydration.

## For developers

### Stack

| Concern | Choice |
| --- | --- |
| App | Next.js 16 static export, packaged as an Android app with Capacitor 8 |
| Styling | Tailwind CSS v4 |
| Languages | [`i18next`](https://www.i18next.com/) + `react-i18next` (FR/EN) |
| Pitch detection | [`pitchy`](https://github.com/ianprime0509/pitchy) — McLeod Pitch Method |
| Audio + metronome | [`tone`](https://tonejs.github.io/) with bundled Salamander piano samples |
| Notation | [`vexflow`](https://www.vexflow.com/) with the Bravura font bundled |

### Architecture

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
  exams.ts         six level checks: stations, pass marks, strand readiness
  practice-prefs.ts   remembers the practice tempo per piece
  custom-pieces.ts    localStorage songbook: import, validate, delete, JSON backup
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
  PlayAlong.tsx    wait/tempo player, practice tempo, section looping, exam mode
  ExamRunner.tsx   four-station level check, report and retake flow
  EarStation.tsx   note/interval station used by the checks
  ImportPiece.tsx  file drop, paste, preview, manual entry
  SongBook.tsx     course/library/mine tabs, filters, recommendations
  ...
```

The engine deliberately lives outside React: navigating between pages must not drop the
microphone stream or rebuild the `AudioContext`.

### Library and imports

The library is **bundled, not fetched at runtime**. The app works offline, there is no
CORS, rate-limit or outage risk, every build is reproducible, and each tune's licence travels
with the data. To add music, write ABC in `lib/library/catalog.ts` with a source and licence,
then run `npm run check:library`.

Importers accept ABC (`.abc`), MusicXML (`.xml`/`.musicxml`) and MIDI (`.mid`/`.midi`).
MusicXML preserves chords and a second staff or part as a simplified left hand; MIDI keeps
simultaneous chord tones; ABC remains one melodic line. Rests and gaps are merged into the
previous note or skipped rather than rendered, and repeat signs are played once.

### Checks

```bash
npm run build            # production static export
npm run lint             # ESLint
npm run check:library    # parse every bundled ABC tune, fail if one is unreadable
npm run check:imports    # exercise the ABC, MusicXML and MIDI readers
```

### Design notes

`pitchy` handles single notes in real time. Basic Pitch is bundled for the cases where
polyphony matters — a short microphone clip of a chord — but it needs ~1 s per inference, so
it is deliberately not on the fast call-and-response path. The input layer is shaped so MIDI
and other providers can be added without touching the drills.

## Deploying to GitHub Pages

The app is a static export, so it runs on GitHub Pages as-is. The workflow in
`.github/workflows/deploy-pages.yml` builds `out/` and publishes it whenever `main` is
pushed.

1. In the repository settings, open **Pages** and set **Source** to **GitHub Actions**.
2. Push to `main` (or run the workflow manually). The site is published at
   `https://<user>.github.io/<repo>/`.

The workflow sets `NEXT_PUBLIC_BASE_PATH=/<repo>` so links and public assets resolve under
the project sub-path. To deploy at a domain root (a custom domain or a `<user>.github.io`
repository), set `NEXT_PUBLIC_BASE_PATH` to empty in the workflow. The Android build is
unaffected: without the variable, it still builds for the root.

Locally you can reproduce the Pages build with:

```bash
NEXT_PUBLIC_BASE_PATH=/MozartTeacher npm run build
```

Note that the microphone requires a secure context; GitHub Pages serves the site over HTTPS.

## Contributing and community

Contributions are welcome — lessons, translations, public-domain tunes, fixes and docs.

- Read [`CONTRIBUTING.md`](CONTRIBUTING.md) for setup, checks and the project layout.
- Be respectful: [`CODE_OF_CONDUCT.md`](CODE_OF_CONDUCT.md) (Contributor Covenant 2.1).
- Report security issues privately via [`SECURITY.md`](SECURITY.md).
- Questions and ideas: [GitHub Discussions](https://github.com/nathan-hoche/MozartTeacher/discussions)
  or [Issues](https://github.com/nathan-hoche/MozartTeacher/issues).
- Privacy details: [`PRIVACY.md`](PRIVACY.md). Changes: [`CHANGELOG.md`](CHANGELOG.md).
- `main` is protected by a ruleset; pull requests run CI (`web` checks and an Android debug
  build) and Pages deploys after merge.

## Licence

The code and content of this repository are released under the [MIT License](LICENSE).
Bundled third-party assets (piano samples, Basic Pitch model, VexFlow/Bravura and web fonts)
keep their own licences; see [`THIRD-PARTY-NOTICES.md`](THIRD-PARTY-NOTICES.md). Full licence
texts ship with the app in `public/licenses/` and are linked from the in-app credits page
(`/play/credits`). Bundled library pieces are public-domain melodies with per-piece credits on
`/play/credits`.

## Known limits

- **Microphone polyphony is clip-based.** Single-note feedback stays real-time through
  `pitchy`; chords through the microphone use Basic Pitch on a ~1.5 s clip. MIDI remains the
  low-latency path for chords and hands-together onsets.
- **Hands are practised separately by default.** Two-hand pieces expose a hand switch plus a
  both-hands demo. Both-hands mode grades the merged onsets (use MIDI for chords); it is not
  a full independent-hand assessment.
- **Timing is reported, not deeply graded.** Tempo mode reports average absolute error and
  early/late counts; it does not yet model expressive timing or rubato.
- **Advanced repertoire is still small.** Levels 4–6 have three public-domain excerpts plus
  one original chord etude.
- **No copyrighted songs.** Disney/pop melodies are protected and never bundled. The local
  importer is for personal use only; imported music stays in `localStorage` and is never
  uploaded.
- **Imports are not full engraving.** MusicXML keeps chords and splits two staves into
  right/left hands, but rests and gaps are skipped, multiple voices inside one staff are
  folded into chords, repeats are played once, and `.mxl` archives are not supported. ABC
  remains monophonic; MIDI keeps block chords but not overlapping voices.
- **Section practice repeats.** Selecting a note range loops it in both wait and tempo
  modes; press **Terminer** / **Finish** to end the run and record it.
- Very low notes (below ~C3) are less reliable on a laptop mic — the fundamental gets weak.
- The app's own piano sound can be picked up by the mic; use headphones for reference tones.

## Roadmap

1. Spread the adaptive plan across weeks and add true spaced-repetition scheduling.
2. Expressive timing: rubato, note lengths, dynamics and articulation rather than a single
   offset.
3. Full multi-voice score layout: first/second endings, beaming, clef changes, 8va spans.
4. Grow the advanced public-domain repertoire beyond the current three excerpts.
5. Optional teacher review of recordings, and adaptive level-check thresholds.
