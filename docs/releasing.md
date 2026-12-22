# Releasing

This page covers signed Android builds, publishing a release and the Play Store checklist.
For the everyday offline build, see [`android-offline.md`](android-offline.md).

## Requirements

- Node 22+
- JDK 21 (`JAVA_HOME` pointing at it; Java 25 has no `javac` and fails Gradle's toolchain
  check)
- Android SDK with platform 36 and build-tools 36
- An Android release keystore you control and have backed up

## One-time signing setup

The repository ignores all keystores and signing files (see root `.gitignore` and
`android/.gitignore`). A ready-made keystore already exists on the maintainer's machine at
`android/keystore/mozartteacher-release.jks` with its credentials in
`android/keystore.properties` — **back these up somewhere safe (password manager/encrypted
backup); losing them means you can no longer update the Play listing under the same key.**
They are intentionally never committed.

To create your own keystore instead:

```bash
cd android
mkdir -p keystore
keytool -genkeypair -v \
  -keystore keystore/mozartteacher-release.jks \
  -alias mozartteacher -keyalg RSA -keysize 4096 -validity 10000
cp keystore.properties.example keystore.properties
# edit keystore.properties with your passwords
```

`android/app/build.gradle` reads `android/keystore.properties` when present and uses it to
sign the `release` build type. Without that file, debug builds still work and release builds
are unsigned.

## Build signed artifacts

```bash
export JAVA_HOME=/path/to/jdk-21
npm run mobile:sync                 # Next build + copy into android/
cd android
./gradlew assembleRelease bundleRelease
```

Outputs:

- `android/app/build/outputs/apk/release/app-release.apk` (side-loadable signed APK)
- `android/app/build/outputs/bundle/release/app-release.aab` (Play Store bundle)

Verify the signature before publishing:

```bash
$ANDROID_HOME/build-tools/36.0.0/apksigner verify --print-certs \
  app/build/outputs/apk/release/app-release.apk
```

Bump `versionCode`/`versionName` in `android/app/build.gradle` before each new release.

## Publish a GitHub Release

```bash
# from the repo root after committing and pushing main
cp android/app/build/outputs/apk/release/app-release.apk MozartTeacher-<version>.apk
gh release create v<version> MozartTeacher-<version>.apk \
  --title "Mozart Teacher <version>" --notes-file <notes>
```

Attach only the signed APK to the GitHub Release. The `.aab` is for Play Store submission only
and cannot be installed directly by users.

Never attach debug-signed or unsigned builds as a release APK.

## Play Store submission checklist

Publishing to Google Play needs a Play Console account (one-time $25 fee) and manual steps
that cannot be stored in this repository:

- [ ] Create the app in Play Console with application ID `com.nathanhoche.mozartteacher`.
      This ID cannot be changed after the first upload — change it before submitting if you
      prefer a different namespace.
- [ ] Upload the signed `.aab` (Play App Signing is recommended).
- [ ] Store listing: title, short/full description, app icon (`assets/app-icon.png` or the
      generated launcher icons), feature graphic (1024×500) and phone screenshots
      (`docs/screenshots/` are a good starting point).
- [ ] Privacy policy URL: <https://github.com/nathan-hoche/MozartTeacher/blob/main/PRIVACY.md>
      (or the Pages URL if you host it).
- [ ] App content forms:
  - Data safety: no data collected or shared; audio is processed locally and not stored or
    uploaded; users may choose to save recordings locally.
  - Permissions declaration: microphone (`RECORD_AUDIO`) is core to the app's pitch
    detection feature.
  - Content rating questionnaire (no ads, no user-generated content sharing).
  - Target audience and ads declarations (no ads).
- [ ] Test with an internal testing track before production.
- [ ] Keep the upload keystore backed up; Play App Signing can reset a lost upload key but
      not an app signing key.

The offline app requests no runtime permissions beyond the microphone and audio settings;
the `INTERNET` permission comes from Capacitor's WebView shell but the app makes no runtime
network requests (all samples, fonts and models are bundled).
