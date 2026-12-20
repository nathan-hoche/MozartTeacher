# Android offline app

The Android build is a static Next.js export bundled into a Capacitor WebView. It does not
need a server, a network connection, or a hosting account.

## Install

1. Build the APK with `npm run mobile:apk` (see below); the debug APK is not committed to the
   repository. Copy `android/app/build/outputs/apk/debug/app-debug.apk` to the phone (USB,
   cloud drive, or `adb install`).
2. Open the file and allow **Install unknown apps** for the app you use to open it.
3. Install, open **Mozart Teacher**, and grant the microphone permission when asked.

The APK is a **debug build**, signed with the local debug key. It is fine for personal
sideloading. A Play Store release needs a release keystore and an `.aab`.

## Rebuild

Requirements:

- Node 22+
- JDK 21 (`JAVA_HOME` pointing at it — Java 25 has no compiler and fails the Gradle build)
- Android SDK with platform 36 and build-tools 36

```bash
npm install
npm run mobile:apk
```

The output is `android/app/build/outputs/apk/debug/app-debug.apk`.

For signed release APK/AAB builds, keystore setup and Play Store publishing, see
[`releasing.md`](releasing.md). Keystores and `keystore.properties` are gitignored and must
never be committed.

Useful commands:

```bash
npm run mobile:sync   # static export + copy into android/
npm run cap:open      # open the native project in Android Studio
```

## What is bundled

- All lessons, pieces, drills and the offline UI
- The Basic Pitch model in `public/models/basic-pitch/`
- The Salamander piano samples in `public/audio/salamander/`
- App icons and splash screen (source artwork: `assets/app-icon.png`)

No runtime URL points to `tonejs.github.io` or a font CDN. The app can be used in airplane
mode.

## Notes and limits

- Progress, settings and imported pieces live in the WebView's `localStorage`. Uninstalling
  the app clears them; export a songbook JSON backup from `/play` first.
- The microphone path works through the Android WebView and requires `RECORD_AUDIO` (already
  declared in `android/app/src/main/AndroidManifest.xml`).
- Web MIDI is not reliably available in Android WebView. The microphone is the primary input;
  MIDI remains available in a desktop Chrome/Edge build.
- The first launch is fully offline, but Android may still show normal app-install warnings for
  a sideloaded debug APK.
