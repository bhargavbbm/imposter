# Imposter

**A free offline secret-word party game.**

Everyone at the table gets the same secret word, except the imposter. Take turns giving clues, talk it over, and vote out the player you think is bluffing. You need one phone, passed from hand to hand, and no internet connection.

[Download for Android](https://github.com/bhargavbbm/imposter/releases/latest) · [All releases](https://github.com/bhargavbbm/imposter/releases) · [Changelog](CHANGELOG.md)

Imposter is free, shows no ads and needs no account. It runs as an Android app and as an installable web app (PWA). Your players, words and game history stay on your device.

<p align="center">
  <img src="docs/screenshots/home.png" width="200" alt="Play screen with the next game ready to start">
  <img src="docs/screenshots/reveal.png" width="200" alt="A player looking at their secret word before passing the phone on">
  <img src="docs/screenshots/voting.png" width="200" alt="Secret ballot: each player votes for who they think the imposter is">
  <img src="docs/screenshots/about.png" width="200" alt="About screen with version, links and update check">
</p>
<p align="center"><sub>Screenshots of the web version at phone size.</sub></p>

## How to play

1. Add between 3 and 30 players and choose a game mode.
2. Pass the phone around. Each player looks at their secret word in private, hides it and passes the phone on.
3. Most players share one word. Depending on the mode, an imposter gets a different but related word, an undercover gets a very close word without being told they're different, and Mr. White gets no word at all.
4. Go round the table giving clues: enough to show you know the word, not so much that the imposter can work it out. Then discuss and vote.
5. Civilians win by voting out every imposter. The imposters win by staying hidden until they are as many as the civilians, or, in single-vote games, by surviving the vote. A caught Mr. White can still win by guessing the civilians' word, and so can caught imposters if you turn that rule on.

## Features

- **Eight game modes:** Classic, Quick game, Double imposter, Imposter army, Mr. White, Undercover, Chaos and Custom. Chaos adds a random twist to every game, such as reversed clue order, speed clues or a hidden number of imposters. Every mode is a starting point; you can change any rule before you play.
- **Roles:** Civilian, Imposter, Mr. White and Undercover, in any combination, plus roles you design yourself. For a custom role you choose its team (civilians, imposters or alone), which word it gets or none, whether the player is told their role, whether they may guess the word when voted out, and whether they win by being voted out.
- **Rules you control:** elimination rounds or a single vote, secret ballot or group decision, skip votes, tie handling (revote, nobody leaves or random), clue laps, clue, discussion and voting timers, whether imposters get a word and know their role, final guesses, role reveals, spectating, hidden role counts, the number of games in a session, and **Spread roles around**, which makes a player who just had a special role less likely to get one again in the next two games.
- **Five difficulty levels:** Easy, Medium, Hard, Expert and Chaos decide how close the two secret words are.
- **Built-in word library:** 100 categories in seven groups: Entertainment, Desi culture, Mithila, Food & drinks, Everyday, Knowledge, and Fun & internet. Together they hold 5,084 different words and 1,487 hand-picked pairs, which give about 155,000 possible word pairs. The **Family friendly** setting hides the one adult category.
- **Close words for Undercover:** the undercover gets the closest partner of the civilians' word, preferably from a hand-picked pair. When the players with the odd word don't know it's different, sound-alike, joke and loosely related pairs are never dealt.
- **Today's pair:** a word pair for the day, the same for everyone, on the Play screen.
- **Your own words:** collections with subcategories, custom pairs (with an optional third word for Undercover), favourites, pasting a whole list at once, and sharing a collection as a file that others can import. You can also add your own words and pairs to any built-in category: open it in **Words → Built-in** and tap **Add**.
- **Groups and players:** saved player profiles, and groups that remember their favourite categories, mode, difficulty, roles and rules.
- **Learns on the device:** favours the categories each group plays and remembers its usual difficulty. You can turn this off, change how strongly it applies, or reset it. A separate setting skips words a group has seen recently.
- **Stats and history:** wins by team, each player's win rate and record on the imposter side, roles dealt, favourite categories, and every finished game with its words and roles.
- **Resume:** a game in progress is saved after every step, so you can carry on after closing the app.
- **Look and feel:** light, dark or automatic theme, press-and-hold or tap-to-show reveals, sound effects, vibration where the device supports it, and a reduced-motion option.

## Install on Android

Imposter is distributed as a signed APK on [GitHub Releases](https://github.com/bhargavbbm/imposter/releases). It isn't on Google Play. It needs Android 7.0 or newer.

1. On your phone, open the [latest release](https://github.com/bhargavbbm/imposter/releases/latest) and download **`Imposter-vX.Y.Z.apk`**. The "Source code" archives are not the app.
2. Open the downloaded file. If Android asks, allow your browser or file manager to install unknown apps.
3. Tap **Install**.

Only download Imposter from this repository's Releases page. Each release lists the APK's SHA-256 checksum and includes it as a `.sha256` file, so you can check the download on a computer:

```bash
sha256sum Imposter-vX.Y.Z.apk                  # Linux
shasum -a 256 Imposter-vX.Y.Z.apk              # macOS
certutil -hashfile Imposter-vX.Y.Z.apk SHA256  # Windows
```

### Updates

The Android app asks GitHub whether a newer stable release exists: shortly after it starts (at most once every 12 hours), when you open **Settings → About Imposter** (at most once an hour), and whenever you tap **Check for updates** there. If there is one, the Play screen shows **Imposter update available** with three choices:

- **Download update** opens the release's APK in your browser. Open the downloaded file and Android asks you to confirm the update. Imposter never downloads or installs anything by itself.
- **View release notes** opens the release page.
- **Dismiss** hides the notice for that version.

Every official release is signed with the same key, so Android installs a new version over the old one and keeps your games, players and words.

If Android says **"App not installed"** or reports a conflict, your installed copy was signed with a different key, for example a build you made yourself. Back up your data (see below), uninstall that copy, install the official one and restore the backup.

To stop automatic checks, turn off **Check automatically** in **Settings → About Imposter**. You can still check by hand there.

## Use it in a browser

Imposter also works as a web app in a modern browser. There is no official hosted web version yet: to use it in a browser, build it and put it on any static HTTPS host (see [Web app hosting](#web-app-hosting)), or run it on your own computer.

To install the web app so it opens like an app and works offline:

- **Chrome or Edge on Android:** open the browser menu and choose **Install app** or **Add to Home screen**. Where the browser offers installation, Imposter's **Settings** screen also shows **Install the app**.
- **Chrome or Edge on a computer:** use the install icon in the address bar, or the browser menu's **Install** option.
- **Safari on iPhone or iPad:** tap **Share**, then **Add to Home Screen**.

The web app keeps itself up to date: after a new version is deployed, it picks it up when you reload it while online. The in-app update check and the update notice are only for the Android app.

## Offline

Everything works without an internet connection: playing, the whole word library, your own words, groups, stats and history, backups, and the licence texts in About. The Android app ships all of its files. The web app stores a complete copy of itself on the first visit, through a service worker.

The only feature that needs the internet is the update check.

## Back up and restore

**Settings → Your data → Back up** saves a `.json` file. In the Android app, Android's share sheet opens so you can choose where it goes: Files, a cloud drive, or a message to yourself. In a browser, the file downloads.

A backup holds your collections, custom words and pairs, favourites, groups, players and custom roles. **Game history and stats are not included**; they stay on the device, and app updates keep them.

**Settings → Your data → Restore** opens a file picker. Restoring adds what's in the file and updates matching items; it never deletes anything. Files that aren't Imposter backups, aren't valid JSON or are larger than 5 MB are refused, and your data is left unchanged.

Backup files contain player names, so keep them private.

## Privacy

- **Your data stays on your device.** Games, players, words and settings are stored in the app's local storage (IndexedDB). There is no account, no analytics and no advertising, and no game data is sent anywhere.
- **Update check (Android app):** the app sends one unauthenticated request to GitHub's public API, `https://api.github.com/repos/bhargavbbm/imposter/releases/latest`, to read the latest release. It carries no personal data, game data or token. As with any website, GitHub can see your IP address and basic request details. You can turn automatic checks off.
- **Backups** go only where you choose to save or share them.
- **Android device backup:** depending on your phone's settings, Android may include the app's data in your Google device backup.
- **Android permissions:** the app declares `INTERNET`, for the update check, and `VIBRATE`, for vibration feedback. Android libraries in the app also add an internal permission that only Imposter itself can use. Imposter has no storage, location, camera, microphone, contacts or app-install permission.

## Licence

© 2026 Bhargav Bhushan Mishra. All rights reserved for the Imposter name, branding, logo and original visual identity.

Imposter's original source code, including the built-in word library, is released under the [MIT License](LICENSE). The Imposter name, logo, app icon and splash artwork are not covered by the MIT License; see [TRADEMARKS.md](TRADEMARKS.md). If you publish your own version, give it a different name, icon and application ID.

Third-party components keep their own licences. [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md) lists them, and the full texts are in [`public/legal/`](public/legal/). The app shows the same texts offline in **Settings → About Imposter → Copyright and licences**.

## Acknowledgements

Imposter is built with [Capacitor](https://capacitorjs.com), [Preact](https://preactjs.com), [Zustand](https://github.com/pmndrs/zustand), [Tailwind CSS](https://tailwindcss.com) and [Lucide](https://lucide.dev) icons. The interface font is [Anek Latin](https://github.com/EkType/Anek) by The Anek Project Authors, under the SIL Open Font License 1.1.

---

## For developers

### Tech stack

| Part | What it uses |
|---|---|
| UI | TypeScript, written against the React API. Production builds run on Preact (`preact/compat`); `REACT=1 npm run build` ships React instead. |
| State and storage | Zustand; IndexedDB for app data; `localStorage` only for the update check's last result |
| Styling | Tailwind CSS v4 |
| Build | Vite, with a small service-worker generator in `build/sw-plugin.ts` |
| Android | Capacitor 8 with the App, Filesystem, Share and Haptics plugins; minimum Android 7.0 (API 24), target API 36 |
| Tests | Vitest unit tests; optional Playwright walkthroughs in `tests/e2e/` |

### Project layout

```
src/engine          game rules and logic, with tests (no UI)
src/data/library    built-in words, one lazily loaded file per category group
src/personalization on-device learning
src/state           app store, navigation, word sources, update-check state
src/storage         IndexedDB, data model, backup import and export
src/lib             files, update check, installed version, sound and vibration, install prompt
src/ui              design-system components and screens
src/online          protocol for a possible online mode (not used by the app yet)
public/legal        licence texts shipped inside the app
build/              service-worker generator used by vite.config.ts
scripts/            notices generator and release checks
tests/e2e/          browser walkthroughs used during development
android/            Capacitor Android project
docs/               architecture, release process, release-note template
```

More detail: [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md). Plans for an online mode, which isn't built: [docs/ONLINE.md](docs/ONLINE.md).

### Development

You need Node.js 22 or newer.

```bash
npm ci
npm run dev            # development server at http://localhost:5173
npm test               # unit tests
npm run typecheck
npm run build          # installable offline web app in dist/
npm run check:dist     # checks dist/: offline cache, licence texts, no source maps
npm run build:single   # one self-contained HTML file in dist-single/ (no offline cache or update check)
npm run preview        # serves dist/ locally
npm run notices        # regenerates the third-party notices after dependency changes
```

CI (`.github/workflows/ci.yml`) runs on every pull request and every push to `main`. It checks that the version and application ID agree everywhere, that the third-party notices are up to date, the unit tests and type-check, both web builds and the offline cache, Capacitor sync and plugin registration, and it builds an Android debug APK and inspects its package, version and permissions.

### Adding words

Edit a category file in `src/data/library/`. In the word list, each line is a family of related words separated by commas; a line starting with `!` marks near-identical words. Hand-picked pairs are written `A = B : code`, or `A = B = C : code` with a third word for Undercover. The codes are `x` extreme, `c` close, `m` moderate, `l` loose, `t` tricky, `f` funny, `h` challenging and `z` chaotic. `npm test` checks for duplicates, malformed pairs and spelling variants.

### Web app hosting

Run `npm run build` and upload the contents of `dist/` to any static host that serves HTTPS, such as GitHub Pages, Netlify, Vercel or Cloudflare Pages. The build uses relative paths, so it also works from a subfolder. Offline caching needs HTTPS, or `localhost` during development.

### Android development

You need Android Studio, JDK 21 and the Android SDK for API 36.

```bash
npm ci
npm run build
npx cap sync android     # copies dist/ into the Android project and registers the plugins
npx cap open android     # opens Android Studio
```

If `npx cap open android` can't find Android Studio, open the `android/` folder from Android Studio instead.

Run the app from Android Studio, or build a debug APK with `cd android && ./gradlew assembleDebug`. Debug builds are for testing: they're signed with a debug key, so a debug build and an official release can't be installed over each other.

The application ID is `party.imposter.app`. Don't change it: Android treats a different ID as a different app, and existing installs would stop receiving updates.

### Versions, signing and releases

Imposter uses [semantic versioning](https://semver.org). The version in `package.json` must match `versionName` in `android/app/build.gradle`, and `versionCode` goes up by one with every release; `node scripts/check-version.mjs` checks this.

Release APKs are built and signed on the maintainer's computer with the permanent release key. The key and its passwords are never committed, uploaded to GitHub or stored in CI. The full procedure is in [docs/RELEASING.md](docs/RELEASING.md), and release notes start from [docs/release-notes-template.md](docs/release-notes-template.md).

### Contributing and security

See [CONTRIBUTING.md](CONTRIBUTING.md). To report a security problem, follow [SECURITY.md](SECURITY.md) instead of opening a public issue.

---

Imposter is made by Bhargav Bhushan Mishra · [Developer website](https://bhargavbhushanmishra.com.np) · [Source code](https://github.com/bhargavbbm/imposter) · [Releases](https://github.com/bhargavbbm/imposter/releases)
