<!--
Release-note template for Imposter. Copy everything below this comment into the GitHub release description.

- Title the release "Imposter vX.Y.Z" and replace every X.Y.Z below.
- Fill each section from CHANGELOG.md, written from the player's side. Delete sections that have nothing in them,
  but keep Updating, Download, Checksum, Signing certificate and Links.
- The in-app update notice shows the first paragraph under "Summary" (shortened after 220 characters), so keep it
  to one or two plain sentences.
- For the first release, delete "Updating from an earlier version" and the "Compare with the previous release" link.
-->

## Summary

One or two sentences on what this release brings.

## What's new

- A new feature, described from the player's side.

## Bug fixes

- What was wrong, and what happens now.

## Improvements

- What works better, and where you'll notice it.

## Known issues

- Anything that doesn't work as it should yet, with a workaround if there is one.

## Updating from an earlier version

- In the app: **Settings → About Imposter → Check for updates**, then **Download update**. Or download the APK below.
- Open the downloaded file and confirm the update. Your games, players and words are kept.
- If Android says "App not installed", your installed copy was signed with a different key. Back up your data, uninstall that copy, install this version and restore the backup.

## Install on Android

1. On your phone, download **Imposter-vX.Y.Z.apk** below. The "Source code" files are not the app.
2. Open it. If Android asks, allow your browser or file manager to install unknown apps.
3. Tap **Install**. Imposter needs Android 7.0 or newer.

## Back up your data

**Settings → Your data → Back up** saves your collections, words, favourites, groups, players and custom roles to a file you choose. Game history and stats aren't included. **Restore** adds a backup's contents without deleting anything.

## Download

| File | Description |
|---|---|
| **Imposter-vX.Y.Z.apk** | Android app, signed release build |
| Imposter-vX.Y.Z.apk.sha256 | SHA-256 checksum of the APK |

## Checksum

```
SHA-256  <64-character checksum>  Imposter-vX.Y.Z.apk
```

Check it with `sha256sum Imposter-vX.Y.Z.apk` (Linux), `shasum -a 256 Imposter-vX.Y.Z.apk` (macOS) or `certutil -hashfile Imposter-vX.Y.Z.apk SHA256` (Windows).

## Signing certificate

Official releases are signed with the Imposter release key. Its certificate's SHA-256 fingerprint is:

```
<certificate SHA-256 fingerprint>
```

To check an APK on a computer with the Android SDK: `apksigner verify --print-certs Imposter-vX.Y.Z.apk`.

## Source code

[Source at vX.Y.Z](https://github.com/bhargavbbm/imposter/tree/vX.Y.Z) · [Changelog](https://github.com/bhargavbbm/imposter/blob/main/CHANGELOG.md) · [Compare with the previous release](https://github.com/bhargavbbm/imposter/compare/vPREVIOUS...vX.Y.Z)

## Links

Imposter is made by Bhargav Bhushan Mishra · [Developer website](https://bhargavbhushanmishra.com.np) · [GitHub repository](https://github.com/bhargavbbm/imposter) · [All releases](https://github.com/bhargavbbm/imposter/releases) · [Report a problem](https://github.com/bhargavbbm/imposter/issues)
