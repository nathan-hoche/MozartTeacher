# Security Policy

## Supported versions

The latest release on `main` (and the deployed site at
<https://nathan-hoche.github.io/MozartTeacher/>) receives security fixes.

## Reporting a vulnerability

Please **do not** open a public issue for security problems.

Report privately through GitHub's [private vulnerability reporting](https://github.com/nathan-hoche/MozartTeacher/security/advisories/new),
or email **hochenat@gmail.com** with `Mozart Teacher security` in the subject. Include:

- a description of the issue and its impact,
- steps to reproduce,
- affected version/commit if known.

You can expect an acknowledgement within a few days. Please give time for a fix before
disclosing the issue publicly.

## What is in scope

The web app, the Android shell and the static assets in this repository. Since the app keeps
all progress, recordings and microphone audio on-device, issues involving accidental data
exfiltration, injected scripts, unsafe file imports or the Android WebView configuration are
especially relevant.

Note: the microphone is processed locally in the browser/WebView; no audio is uploaded.
