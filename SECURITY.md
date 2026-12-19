# Security policy

## Supported versions

Only the latest release of Imposter receives fixes. If you use an older version, update first and check whether the problem is still there.

## Reporting a vulnerability

Please don't report security problems in public issues, pull requests or discussions.

Report them privately through GitHub's private vulnerability reporting: on [the repository](https://github.com/bhargavbbm/imposter), open the **Security** tab and choose **Report a vulnerability**, or go straight to [the reporting form](https://github.com/bhargavbbm/imposter/security/advisories/new). Only you and the maintainer can see the report.

If the form isn't available, contact the developer, Bhargav Bhushan Mishra, through his website, [bhargavbhushanmishra.com.np](https://bhargavbhushanmishra.com.np). As a last resort, open a public issue that only asks for a private way to report a security problem, without any details of the problem.

Please include:

- the Imposter version, from **Settings → About Imposter**
- whether you use the Android app or the web app, with your Android version or browser
- what the problem is, the steps to reproduce it, and what an attacker could do with it

The maintainer will follow up in the report. Please allow reasonable time to release a fix before you share details publicly.

## What's in scope

- The Android app and the web app built from this repository
- The update check and the way it chooses which APK to offer
- Backup and restore
- The integrity of official releases and their checksums

Problems in GitHub itself, in third-party services or in modified copies of Imposter should be reported to whoever maintains them.

## How Imposter handles data

- Games, players, words and settings are stored only on the device. Imposter has no account, server, analytics or advertising.
- The only network request the app makes by itself is the update check in the Android app: an unauthenticated request to `https://api.github.com/repos/bhargavbbm/imposter/releases/latest`. It carries no personal data, game data or token, and it can be turned off.
- The app never downloads or installs updates itself. **Download update** opens the APK's address in the browser, and Android's installer asks for confirmation. The app only offers an APK served from this repository's release downloads for that release's tag, and never one whose name marks it as a debug, unsigned or test build.
- Backup files contain player names. They go only where the user chooses to save or share them. Restore checks every field and refuses files larger than 5 MB.

## Getting Imposter safely

Download the Android app only from [github.com/bhargavbbm/imposter/releases](https://github.com/bhargavbbm/imposter/releases). Every release lists the SHA-256 checksum of its APK, and every official APK is signed with the same release key. That signature is why Android accepts a new version as an update. If Android refuses to install an official update over your copy, your copy didn't come from an official release.
