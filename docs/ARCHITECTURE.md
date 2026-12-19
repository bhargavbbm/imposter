# Imposter: architecture

This document describes how Imposter 1.0.0 is built: the technology choices, the game engine, the word library, storage, updates and personalization.

## 1. Requirements in one paragraph

A pass-and-play party game for 3–30 people on one phone, offline, Android first, also usable in a desktop browser. Roles are data, not code: any number of Civilians, Imposters, Mr. Whites, Undercovers and user-defined roles. Words come from a large, related-pair library plus the group's own collections. Every screen works; nothing is a mock.

## 2. Technology decision

| Option | Android feel | One codebase | Size | Offline | Maintenance | Verdict |
|---|---|---|---|---|---|---|
| Kotlin + Jetpack Compose | Best | No (Android only) | APK ~6–10 MB | Yes | Second codebase needed for web/desktop | Rejected: duplicates everything |
| React + TS + Vite (PWA) | Very good in a WebView or installed PWA | Yes | ~0.5 MB installed | Service worker | One codebase, huge ecosystem | **Chosen** |
| Capacitor wrapper | Native shell, store listing, native haptics | Same web code | APK ~3–5 MB (system WebView) | Files bundled | Thin layer | **Chosen** for Android release |
| Tailwind CSS v4 | — | — | ~8 KB CSS gzipped | — | Design tokens in one file | **Chosen** |
| IndexedDB | — | — | — | Structured, large quota | Own 90-line wrapper, no Dexie | **Chosen** |

Why not Kotlin first: this game is cards, text and timers. A WebView renders that at 60 fps on any Android phone from the last eight years, and a second native codebase would double every future feature. Capacitor gives an installable Android app, native haptics and a splash screen without changing the web code.

Runtime choice: the code is written against the React API. Production builds alias React to `preact/compat`, which roughly halves the main bundle (measured for 1.0.0: 62 KB gzipped with Preact, 119 KB with React). `REACT=1 npm run build` ships real React instead.

Libraries deliberately left out: router (a 40-line stack router handles Android back), animation library (CSS only), UI kit, Dexie, Workbox (a generated 2 KB service worker), audio files (sounds are synthesized with Web Audio).

## 3. Layers

```
src/
  engine/            Pure TypeScript game logic. No React, DOM or storage. Runs on a server unchanged.
    types.ts         Roles, rules, config, game state, outcomes
    rng.ts           crypto-backed RNG for games, seeded RNG for tests and the daily pair
    roles.ts         Built-in roles, rule overrides, auto line-ups, dealing
    config.ts        Modes, default rules, validation with readable errors
    words.ts         Relationship model, difficulty, bidirectional draws, repeat avoidance
    game.ts          State machine, voting, ties, guesses, win checks, scoring, per-player views
    guess.ts         Lenient word matching for Mr. White / imposter guesses
    twists.ts        Chaos-mode twists
  data/library/      Built-in word library, one lazily loaded chunk per category
  personalization/   On-device learning (decayed counts, recent words)
  storage/           IndexedDB wrapper, models, import/export
  state/             Zustand store: routing, persistence, sessions; word-source resolution
  online/            Protocol contract for future online play
  ui/                Design-system components and screens
  lib/               Sound + haptics, files, install prompt, avatars, update check, installed version
```

## 4. Game engine

The game is a pure state machine; every action is `state → newState`:

```
reveal ──(everyone has seen their word)──► clues ──► discussion ──► voting
   ▲                                                                   │
   │                                                    revote on tie ◄┤
   │                                                                   ▼
 next game ◄── over ◄── checkWin ◄── guess (if the role can guess) ◄── elimination
                             │
                             └── no winner yet ──► next round (clues/discussion)
```

Roles are records with `team` (civilians / imposters / solo), `word` slot (primary A, secondary B, tertiary C, none), `knowsRole`, `canGuessWord` and `winsWhenVotedOut`. The engine never branches on a role id: a custom “Detective” or “Jester” works the same way as the built-ins. Game rules toggle the built-in roles (for example, imposters with no word, or a final guess for caught imposters).

Win rules (elimination flow): civilians win when no imposter-side player is alive; the imposter side wins when it matches the civilians in number; a correct guess wins for the guesser's team; a "wins when voted out" role wins alone. Single-vote flow: catching any imposter-side player wins for civilians, otherwise the imposters win.

Ties: revote among the tied players once (configurable to "nobody leaves" or "random"). A majority of skip votes eliminates nobody.

Secrecy: `viewFor(state, playerId)` returns only what that player may know. Unit tests assert that no other player's word appears in a view. An online server would send only these views.

Randomness: games use `crypto.getRandomValues` (53-bit floats, Fisher–Yates shuffle). Tests use a seeded generator.

## 5. Word library and pair system

Authoring format (compact strings, parsed at load):

```ts
s('drinks', 'Drinks', '🥤', `
  !Tea, Chai, Masala chai, Cutting chai        // "!" = extremely similar family
  Coffee, Espresso, Cappuccino, Latte          // a family: closely related
`, `Tea = Coffee : c; Coca-Cola = Pepsi : x`)  // curated pairs with a strength code
```

Relationship strengths: extreme, close, moderate, loose, tricky, funny, challenging, chaotic. Two words in a family are close (or extreme); words in different families of one subcategory are moderate; different subcategories of a category are loose; across categories is chaotic. Curated pairs carry their own strength and an optional third word for Undercover.

Difficulty maps to allowed strengths: Easy = moderate/loose/funny, Medium = close/moderate/tricky, Hard = extreme/close/tricky, Expert = extreme/tricky/challenging, Chaos = chaotic/funny/loose/tricky.

Every draw randomizes which word civilians get unless a custom pair is marked fixed. Recently used words (per group, configurable window) are skipped while alternatives exist. Undercover's word is taken from the same family as the main word when possible, so it really is the closest one.

Current size (1.0.0): 7 category groups, 100 subcategories, 5,084 unique words, 1,487 curated pairs and 155,151 playable pairs, as reported by the library test. Each group is its own chunk (about 6–29 KB) loaded on demand.

Languages: entries are plain strings, and normalization keeps Devanagari and Bengali characters, so Hindi, Nepali and Bengali packs can be added as parallel category files. The bundled font family (Anek) has Devanagari and Bangla siblings.

## 6. Storage

IndexedDB database `imposter`, version 1:

| Store | Key | Contents |
|---|---|---|
| `players` | id | Saved player profiles |
| `groups` | id | Group name, members, favourite categories, mode, difficulty, roles, rules |
| `collections` | id | Custom categories and subcategories (`parentId`) with their words |
| `pairs` | id | Custom pairs: words, optional third word, strength, direction, favourite |
| `games` | id | Finished game records (words, roles, winner, points) |
| `kv` | name | `settings`, `draft`, `session` (resume mid-game), `favourites`, `customRoles`, `usage` |

When IndexedDB is unavailable (some private modes and embedded previews) the app falls back to memory and tells the user in Settings.

Export format: JSON `{ app: "imposter", version: 1, collections, pairs, favourites, groups?, players?, customRoles? }`. Import validates every field, merges by id and keeps the newer edit.

Collections may carry an optional `builtInId` (top-level only): their words, subcategories and pairs are then merged into that built-in subcategory when words are drawn (`builtInExtensions` and `withExtensions` in `src/state/sources.ts`) instead of appearing as a category of their own. Like `updateChecks`, it is optional, so older records need no migration, and backups keep it.

Word closeness: a third word is only drawn when both an Imposter-style role (second word) and an Undercover-style role (third word) are dealt; otherwise the undercover gets the drawn partner. When someone with the odd word doesn't know it, only meaning-close relations are allowed. On Hard and Expert, hand-picked pairs weigh 8 against 1.5 for an ordinary group. Dealing gives players who had a special role in the last two games (within six hours) a quarter or half the usual chance (`dealRoles`, rule `spreadRoles`).

The update check keeps its last answer, check time and dismissed version in `localStorage` (`imposter.updates.v1`), outside the database, so it can never affect saved games. New settings fields (such as `updateChecks`) are optional: stored settings are merged over `DEFAULT_SETTINGS` when loaded, so no migration is needed.

## 6a. Updates (Android)

`src/lib/updates.ts` asks `https://api.github.com/repos/bhargavbbm/imposter/releases/latest` (no token) at start-up on Android, at most every 12 hours, and when About opens (at most hourly, or on "Check for updates"). The installed version comes from `App.getInfo()` on Android and from `package.json` (`__APP_VERSION__`) on the web. Drafts, pre-releases and pre-release tags are ignored; versions are compared as semver. Only an APK served from `github.com/bhargavbbm/imposter/releases/download/<tag>/` is offered, preferring `Imposter-vX.Y.Z.apk` and never debug, unsigned, test or bundle files. "Download update" opens that URL outside the app (Capacitor hands non-app URLs to Android's browser); Android's installer does the rest. Rate limits (`x-ratelimit-reset`, `retry-after`) are respected. The banner shows on Home only, so it never covers a game.

### Storage estimate (measured from the 1.0.0 production build)

| Part | Size on device | Transferred (gzip) |
|---|---|---|
| Application (JS, CSS, HTML, lazily loaded screens, icons, manifest, service worker) | ≈ 343 KB | ≈ 135 KB |
| Font (one variable font, Latin subset) | 60 KB | 60 KB (already compressed) |
| Built-in word library (7 chunks) | ≈ 108 KB | ≈ 47 KB |
| Licence texts (`public/legal/`) | ≈ 49 KB | ≈ 12 KB |
| **Total installed web app** | **≈ 560 KB** | **≈ 255 KB** |
| Android APK | Capacitor shell plus the web app above; check the size of each signed release | — |
| User data | ≈ 1.5 KB per finished 8-player game; ≈ 1 KB per 50-word collection; ≈ 0.2 KB per pair. 1,000 games ≈ 1.5 MB | — |

## 7. Personalization

Per group (and a global profile): exponentially decayed play counts per word source (decay 0.9 per game), difficulty and mode histograms, and the last 150 normalized words. Selection weight = `sqrt(size) × (1 + strength × familiarity) × (favourite ? 1 + strength : 1)`. Nothing is ever weighted to zero, so variety survives. Users can turn it off, change the strength, change the repeat window, or reset it. No names or words leave the device.

## 8. Risks and mitigations

| Risk | Mitigation |
|---|---|
| Someone glimpses a secret word during hand-off | Hand-off screen before every reveal; hold-to-reveal by default; the card colour is identical for every role; "Got it" is disabled until the word was actually shown |
| Accidental refresh mid-game | Session saved to IndexedDB after every action; Resume on the home screen |
| Library quality (spelling, duplicates) | Library tests check duplicates per subcategory, malformed pairs, case-only spelling variants and that every subcategory can serve every difficulty |
| Bundle growth | Lazy screens and library chunks; Preact runtime; no heavy dependencies |
| WebView differences on old Android | Targets ES2020; no exotic APIs; graceful fallbacks for vibration, audio, storage and file sharing |
| Online cheating | Server-authoritative design with per-player views (docs/ONLINE.md) |

## 9. Possible next steps

Version 1.0.0 ships local pass-and-play, the full library, customization, groups, stats, the installable web app and the Android app. Ideas for later versions, none of them promised:

1. Language packs: Hindi, Nepali and Bengali category files, plus moving the interface text into translatable strings.
2. Online rooms: a WebSocket server running `src/engine`, room codes, invite links and reconnection ([ONLINE.md](ONLINE.md)).
3. Shared community word packs through import links, and tournament scoreboards.
