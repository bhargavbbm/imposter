# Changelog

All notable changes to Imposter are recorded here. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and versions follow [semantic versioning](https://semver.org). Android builds are published on [GitHub Releases](https://github.com/bhargavbbm/imposter/releases).

## [1.0.0] - Unreleased

First public release. Android `versionName` 1.0.0, `versionCode` 1, application ID `party.imposter.app`.

### Added

- **Pass-and-play game** for 3 to 30 players on one phone: private word reveals (press and hold, or tap to show), clue laps, discussion, voting, eliminations, role reveals and a results screen.
- **Game modes:** Classic, Quick game, Double imposter, Imposter army, Mr. White, Undercover, Chaos and Custom. Chaos adds a random twist to each game.
- **Roles:** Civilian, Imposter, Mr. White and Undercover, in any combination, and custom roles with their own team, word, knowledge of their role, word guess and "wins when voted out" settings.
- **Game rules:** elimination rounds or a single vote, secret ballot or group decision, skip votes, tie handling, clue laps, clue, discussion and voting timers, imposter word and role knowledge, final guesses, role reveals, spectating, hidden role counts, session length, and **Spread roles around**, which makes a recent special role less likely to repeat in the next two games.
- **Five difficulty levels:** Easy, Medium, Hard, Expert and Chaos.
- **Built-in word library:** 100 categories in seven groups (Entertainment, Desi culture, Mithila, Food & drinks, Everyday, Knowledge, and Fun & internet), with 5,084 words and 1,487 hand-picked pairs. A **Family friendly** setting hides the adult category.
- **Undercover word choice:** the undercover gets the closest partner of the civilians' word, preferring hand-picked pairs, and never a sound-alike, joke or loosely related pair when the player with the odd word doesn't know it's different.
- **Today's pair:** one word pair a day, the same for everyone.
- **Your own words:** collections and subcategories, custom pairs with an optional third word, favourites, pasting a list, sharing collections as files and importing them, and adding your own words to built-in categories.
- **Groups and players:** saved profiles, and groups that remember their categories, mode, difficulty, roles and rules.
- **On-device personalization:** favours the categories a group plays and its usual difficulty, with an option to skip recently used words. It can be turned off, adjusted or reset.
- **Stats and history:** wins by team, player win rates, roles dealt, favourite categories and a record of every finished game.
- **Resume** an interrupted game from the Play screen.
- **Backup and restore** of collections, words, pairs, favourites, groups, players and custom roles as a JSON file. Restoring merges and never deletes. Game history and stats stay on the device.
- **Settings:** light, dark or automatic theme, sound effects, vibration, reduced motion, word reveal style, word repeat window and personalization strength.
- **Offline use:** the Android app ships all its files, and the web app caches itself with a service worker on the first visit.
- **Installable web app (PWA)**, with an **Install the app** button in Settings where the browser supports it.
- **Update check for the Android app:** asks GitHub's public API for the latest stable release shortly after start-up (at most every 12 hours) and when About opens. A newer release appears on the Play screen with **Download update**, **View release notes** and **Dismiss**. The APK opens in the browser and Android asks before installing anything. Automatic checks can be turned off.
- **About screen:** version and build, links to the source code, the releases and the developer's website, update status, a privacy summary, and copyright and licence texts that open inside the app without an internet connection.

[1.0.0]: https://github.com/bhargavbbm/imposter/releases/tag/v1.0.0
