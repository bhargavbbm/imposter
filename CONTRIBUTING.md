# Contributing to Imposter

Thank you for helping. Bug reports, word suggestions, fixes and improvements are all welcome.

## Before you start

- **Bugs:** open an issue with the **Bug report** form. Include the version shown in **Settings → About Imposter**, whether you use the Android app or a browser, your device or browser, and the steps that cause the problem.
- **Security problems:** don't open an issue. Follow [SECURITY.md](SECURITY.md).
- **Bigger changes**, such as a new game mode, a new screen or a new dependency: open an issue first so we can agree on the approach before you spend time on it.

## Setting up

You need:

- Node.js 22 or newer, with npm
- Git
- For Android work only: Android Studio, JDK 21 and the Android SDK for API 36

```bash
git clone https://github.com/bhargavbbm/imposter.git
cd imposter
npm ci
npm run dev        # http://localhost:5173
```

To run the Android app:

```bash
npm run build
npx cap sync android
npx cap open android      # or open the android/ folder in Android Studio
```

## Making a change

1. Fork the repository and create a branch from `main`.
2. Make your change. Keep it focused: one fix or feature per pull request.
3. Run the same checks as CI:
   ```bash
   node scripts/check-version.mjs
   npm run notices -- --check
   npm test
   npm run typecheck
   npm run build && npm run check:dist
   npm run build:single
   ```
4. If you changed the Android project or a Capacitor plugin, run `npx cap sync android` and commit the Gradle files it changes.
5. If you changed dependencies, run `npm run notices` and commit the regenerated notices (`THIRD_PARTY_NOTICES.md` and `public/legal/THIRD_PARTY_NOTICES.txt`).
6. Open a pull request. Say what changed, why, and how you tested it, and fill in the checklist.

## Guidelines

- **TypeScript:** the project uses strict TypeScript. Keep game logic in `src/engine/`, free of UI and storage code, and add or update unit tests for the code you change.
- **Dependencies:** avoid adding new ones. Imposter is small on purpose, and every shipped dependency has to be listed in the third-party notices.
- **Privacy:** don't add analytics, tracking, ads or network requests. The update check is the only request the app makes by itself.
- **Text in the app:** short, plain English, written from the player's side.
- **Accessibility:** keep buttons reachable by keyboard and screen reader, and respect the **Reduce motion** setting.

## Suggesting words

Open an issue with the category and the words or pairs you'd add, or send a pull request that edits the category file in `src/data/library/`. The format is described under [Adding words](README.md#adding-words) in the README. `npm test` checks for duplicates and malformed pairs.

Keep words suitable for a mixed group unless the category is the adult one, and don't add words about private individuals.

## Please leave these to the maintainer

- The application ID `party.imposter.app`
- The version numbers in `package.json`, `package-lock.json` and `android/app/build.gradle`
- Signing configuration, keystores and release files
- The release workflow, `CHANGELOG.md` release entries, and the Imposter name, logo, icon and splash artwork

Releases are prepared as described in [docs/RELEASING.md](docs/RELEASING.md).

## Licence

By contributing, you agree that your contribution is licensed under the [MIT License](LICENSE), like the rest of Imposter's source code. Contributions don't change the status of the Imposter name, logo, app icon and splash artwork described in [TRADEMARKS.md](TRADEMARKS.md).
