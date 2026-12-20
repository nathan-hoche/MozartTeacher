# Third-party notices

Mozart Teacher's own code and content are released under the MIT License (see [`LICENSE`](LICENSE),
also shipped at `public/licenses/mozart-teacher-MIT.txt`). The project bundles or depends on the
following third-party works, which remain under their own licences. Full licence texts ship with
the web/Android build in [`public/licenses/`](public/licenses/) and are linked from the in-app
credits page (`/play/credits`).

## Bundled assets and fonts

| Work | Author / copyright | Use in this project | Licence | Licence text |
| --- | --- | --- | --- | --- |
| Salamander Grand Piano V3 | Alexander Holm | Recorded piano samples in `public/audio/salamander/` (subset, converted to MP3) | CC BY 3.0 — <https://creativecommons.org/licenses/by/3.0/> | [`salamander-CC-BY-3.0.txt`](public/licenses/salamander-CC-BY-3.0.txt) |
| Basic Pitch | Copyright 2022 Spotify AB | Polyphonic chord transcription model in `public/models/basic-pitch/` | Apache-2.0 — <https://github.com/spotify/basic-pitch> | [`basic-pitch-Apache-2.0.txt`](public/licenses/basic-pitch-Apache-2.0.txt) |
| VexFlow | Copyright (c) 2010-2022 Mohit Muthanna Cheppudira; 2023-2026 VexFlow contributors | Score and staff notation rendering | MIT — <https://github.com/0xfe/vexflow> | [`vexflow-MIT.txt`](public/licenses/vexflow-MIT.txt) |
| Bravura | Copyright 2019 Steinberg Media Technologies GmbH (Reserved Font Name "Bravura") | Music font used by the staff renderer | SIL Open Font License 1.1 — <https://github.com/steinbergmedia/bravura> | [`bravura-OFL-1.1.txt`](public/licenses/bravura-OFL-1.1.txt) |
| Geist and Geist Mono | Copyright 2024 The Geist Project Authors | Web fonts self-hosted by the Next.js build | SIL Open Font License 1.1 — <https://github.com/vercel/geist-font> | [`geist-OFL-1.1.txt`](public/licenses/geist-OFL-1.1.txt) |
| Instrument Serif | Copyright 2022 The Instrument Serif Project Authors | Display web font self-hosted by the Next.js build | SIL Open Font License 1.1 — <https://github.com/Instrument/instrument-serif> | [`instrument-serif-OFL-1.1.txt`](public/licenses/instrument-serif-OFL-1.1.txt) |
| Bundled public-domain pieces | Public-domain melodies; simplified ABC transcriptions by Mozart Teacher | `lib/library/catalog.ts` | Public domain | Per-piece credits on `/play/credits` |

The bundled library contains public-domain melodies only. Copyrighted music is not included;
the in-app importer is provided for personal use only and keeps imported pieces on the user's
device.

## npm dependencies

Runtime and build dependencies are pinned in `package-lock.json` and retain their own licences
(predominantly MIT, Apache-2.0, ISC and BSD; a few build-time-only or optional packages such as
Sharp/libvips use LGPL-3.0-or-later, and `caniuse-lite` data uses CC BY 4.0). Their licence files
are present in the corresponding packages under `node_modules/` after `npm ci`. Direct runtime
dependencies include Next.js, React, React DOM, Tone.js, Pitchy, VexFlow, i18next and
react-i18next (MIT) and Basic Pitch (Apache-2.0).
