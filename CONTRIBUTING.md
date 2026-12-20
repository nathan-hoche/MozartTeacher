# Contributing to Mozart Teacher

Thanks for helping make Mozart Teacher better! Contributions of all sizes are welcome —
bug reports, lesson content, translations, piano repertoire in the public domain, UI fixes
and documentation.

## Ground rules

- Be kind and respectful. See [`CODE_OF_CONDUCT.md`](CODE_OF_CONDUCT.md).
- Open an issue first for large changes (new features, curriculum changes, new dependencies)
  so the approach can be discussed before you spend time on it.
- Never commit copyrighted scores, recordings, fonts or images. The bundled library is
  public-domain melodies only; the importer is for users' own local files.
- Security issues: report privately as described in [`SECURITY.md`](SECURITY.md), not in a
  public issue.

## Development setup

Requires **Node 22+**.

```bash
npm install
npm run dev      # http://localhost:3000
```

Open in Chrome or Edge for the best microphone/MIDI support.

### Checks before opening a pull request

```bash
npm run lint
npx tsc --noEmit
npm run check:library
npm run check:imports
npm run build
```

For Android changes, see [`docs/android-offline.md`](docs/android-offline.md) and build the
debug APK with JDK 21 and the Android SDK (platform 36, build-tools 36):

```bash
npm run mobile:apk
```

## Project layout

| Path | What lives there |
| --- | --- |
| `app/` | Next.js App Router pages (static export) |
| `components/` | Client components (keyboard, staff, player, drills, exam runner) |
| `lib/` | Audio engine, music theory, curriculum, importers, i18n, progress store |
| `lib/library/` | Public-domain ABC library and licence metadata |
| `lib/i18n/messages/` | UI strings; `fr.ts` is the source of truth and `en.ts` is type-checked |
| `public/` | Bundled samples, Basic Pitch model, icons and licence texts |
| `docs/` | Curriculum notes, screenshots, Android release notes |
| `android/` | Capacitor Android shell |

## Pull requests

- Keep changes focused and explain **what** and **why** in the PR description.
- Include screenshots/GIFs for visible UI changes (both FR and EN if you touch copy/layout).
- Add or update tests/checks when changing importers, the music library or the audio engine.
- By contributing, you agree that your contributions are licensed under the
  [MIT License](LICENSE), and you confirm you have the right to submit them.
- A maintainer reviews and merges PRs; `main` is protected and deploys automatically to
  GitHub Pages after merge.

## Adding a library piece

Write the ABC source in `lib/library/catalog.ts` with a source and licence entry (public
domain only), then run `npm run check:library` to verify it parses. Never add copyrighted
songs or arrangements you do not own.

## Adding a translation

Extend `LOCALES` in `lib/i18n/config.ts`, add the catalog under `lib/i18n/messages/`, and add
the `{ fr, en }` content strings in `lib/curriculum.ts`. TypeScript will list missing keys.
