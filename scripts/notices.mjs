#!/usr/bin/env node
// Builds the third-party notices that ship inside the app, from the licence files of the packages that are
// actually installed. Run `npm run notices` after changing dependencies; CI runs `npm run notices -- --check`
// and fails when the committed files are out of date.
//
// Writes:
//   public/legal/THIRD_PARTY_NOTICES.txt  full licence texts, readable offline from About → Licences
//   THIRD_PARTY_NOTICES.md                 summary for the repository
//   public/legal/LICENSE.txt              copy of LICENSE
//   public/legal/TRADEMARKS.txt           plain-text copy of TRADEMARKS.md

import { readFileSync, writeFileSync, readdirSync, existsSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const read = (p) => readFileSync(join(root, p), 'utf8').replace(/^\uFEFF/, '').replace(/\r\n/g, '\n')
const check = process.argv.includes('--check')

// Where each npm package ends up. Packages in the production dependency tree that are not listed here are still
// included, as "production dependency", so nothing is dropped silently when the tree changes.
const ROLE = {
  preact: 'Web and Android app: the UI runtime in release builds',
  zustand: 'Web and Android app: app state',
  'lucide-react': 'Web and Android app: icons',
  '@capacitor/core': 'Web and Android app: bridge to native features',
  '@capacitor/app': 'Android app: Back button, app version',
  '@capacitor/filesystem': 'Android app: writes backup files before sharing',
  '@capacitor/share': 'Android app: share sheet for backups',
  '@capacitor/haptics': 'Android app: vibration feedback',
  '@capacitor/synapse': 'Android app: used by @capacitor/filesystem',
  '@capacitor/android': 'Android app: native runtime',
  tslib: 'Web and Android app: helpers used by @capacitor/core',
  react: 'Only in builds made with REACT=1 (release builds use Preact)',
  'react-dom': 'Only in builds made with REACT=1 (release builds use Preact)',
  scheduler: 'Only in builds made with REACT=1 (used by react-dom)',
}
// Build tools whose output ships even though the tool itself is a development dependency.
const BUILD_OUTPUT = { tailwindcss: 'Web and Android app: generated base CSS (preflight)' }

const lock = JSON.parse(read('package-lock.json'))
const prodNames = Object.entries(lock.packages)
  .filter(([path, meta]) => path.startsWith('node_modules/') && !meta.dev && !meta.devOptional)
  .map(([path]) => path.slice('node_modules/'.length))
  .filter((name) => !name.includes('/node_modules/'))
const names = [...new Set([...prodNames, ...Object.keys(BUILD_OUTPUT)])].sort((a, b) => a.replace('@', '').localeCompare(b.replace('@', '')))

function licenceFile(dir) {
  const files = readdirSync(dir)
  const pick = files.find((f) => /^licen[cs]e(\.(md|txt))?$/i.test(f)) ?? files.find((f) => /^(licen[cs]e|copying)/i.test(f))
  return pick ? join(dir, pick) : null
}

const npm = names.map((name) => {
  const dir = join(root, 'node_modules', name)
  if (!existsSync(dir)) throw new Error(`${name} is in package-lock.json but not installed. Run npm ci first.`)
  const pkg = JSON.parse(readFileSync(join(dir, 'package.json'), 'utf8'))
  const file = licenceFile(dir)
  if (!file) throw new Error(`${name} has no licence file in its package. Add its licence text by hand before shipping.`)
  const repo = typeof pkg.repository === 'string' ? pkg.repository : pkg.repository?.url
  return {
    name,
    version: pkg.version,
    licence: typeof pkg.license === 'string' ? pkg.license : JSON.stringify(pkg.license),
    url: pkg.homepage || (repo ?? '').replace(/^git\+/, '').replace(/\.git$/, ''),
    role: ROLE[name] ?? BUILD_OUTPUT[name] ?? 'Production dependency',
    text: readFileSync(file, 'utf8').replace(/^\uFEFF/, '').replace(/\r\n/g, '\n').trim(),
  }
})

// Native Android libraries. Versions come from the Gradle files; the licences were checked against each project's
// published licence. This covers the libraries the build files declare directly, not every transitive library.
const vars = read('android/variables.gradle')
const v = (key) => vars.match(new RegExp(`${key}\\s*=\\s*'([^']+)'`))?.[1] ?? '?'
const fsGradle = read('node_modules/@capacitor/filesystem/android/build.gradle')
const coroutines = fsGradle.match(/kotlinxCoroutinesVersion'\) \? rootProject\.ext\.kotlinxCoroutinesVersion : '([^']+)'/)?.[1] ?? '?'
const kotlin = fsGradle.match(/kotlin_version["']?\)? \? rootProject\.ext\.kotlin_version : '([^']+)'/)?.[1] ?? '?'
const ionFs = fsGradle.match(/ionfilesystem-android:([0-9.]+)/)?.[1] ?? '?'

const native = [
  {
    name: 'AndroidX libraries',
    version: `appcompat ${v('androidxAppCompatVersion')}, core ${v('androidxCoreVersion')}, activity ${v('androidxActivityVersion')}, fragment ${v('androidxFragmentVersion')}, coordinatorlayout ${v('androidxCoordinatorLayoutVersion')}, webkit ${v('androidxWebkitVersion')}, core-splashscreen ${v('coreSplashScreenVersion')}`,
    licence: 'Apache-2.0',
    url: 'https://developer.android.com/jetpack/androidx',
    role: 'Android app: Android support libraries',
    text: 'Copyright The Android Open Source Project\n\nLicensed under the Apache License, Version 2.0. The full licence text is in Apache-2.0.txt.',
  },
  {
    name: 'Apache Cordova Android framework (org.apache.cordova:framework)',
    version: v('cordovaAndroidVersion'),
    licence: 'Apache-2.0',
    url: 'https://cordova.apache.org',
    role: 'Android app: plugin compatibility layer inside Capacitor',
    text: read('scripts/notices/cordova-android-NOTICE.txt').trim() + '\n\nLicensed under the Apache License, Version 2.0. The full licence text is in Apache-2.0.txt.',
  },
  {
    name: 'Kotlin standard library and kotlinx.coroutines',
    version: `Kotlin ${kotlin}, kotlinx-coroutines-core ${coroutines} (defaults declared by @capacitor/filesystem)`,
    licence: 'Apache-2.0',
    url: 'https://kotlinlang.org',
    role: 'Android app: used by @capacitor/filesystem',
    text: 'Copyright JetBrains s.r.o. and Kotlin Programming Language contributors\n\nLicensed under the Apache License, Version 2.0. The full licence text is in Apache-2.0.txt.',
  },
  {
    name: 'ionfilesystem-android (io.ionic.libs)',
    version: ionFs,
    licence: 'MIT',
    url: 'https://github.com/ionic-team/ion-android-filesystem',
    role: 'Android app: used by @capacitor/filesystem',
    text: read('scripts/notices/ionfilesystem-android-LICENSE.txt').trim(),
  },
]

const font = {
  name: 'Anek Latin (subset)',
  version: '1.003',
  licence: 'OFL-1.1',
  url: 'https://github.com/EkType/Anek',
  role: 'Web and Android app: interface font, subset to Latin characters',
  text: read('src/assets/fonts/OFL.txt').trim(),
}

const all = [...npm, font, ...native]
const unknown = native.filter((c) => c.version.includes('?'))
if (unknown.length) throw new Error(`Couldn't read the version of ${unknown.map((c) => c.name).join(', ')} from the Gradle files. Update scripts/notices.mjs.`)
const rule = '-'.repeat(72)

const txt = [
  'IMPOSTER: THIRD-PARTY NOTICES',
  '',
  "Imposter's original source code is licensed under the MIT License (see LICENSE.txt).",
  'The Imposter name, logo and app icon are not covered by that licence (see TRADEMARKS.txt).',
  'The components below are not part of Imposter and remain under their own licences.',
  '',
  'This file is generated by scripts/notices.mjs from the licence files of the installed',
  'npm packages, plus the font and the Android libraries that the Gradle build files declare.',
  'Android libraries pulled in indirectly by those libraries are not listed one by one.',
  '',
  rule,
  'SUMMARY',
  rule,
  ...all.map((c) => `${c.name} ${c.version}  (${c.licence})\n    ${c.role}`),
  '',
  ...all.flatMap((c) => ['', rule, `${c.name} ${c.version}`, `Licence: ${c.licence}${c.url ? `\nSource: ${c.url}` : ''}`, rule, '', c.text]),
  '',
].join('\n')

const cell = (s) => String(s).replace(/\|/g, '\\|')
const md = [
  '# Third-party notices',
  '',
  "Imposter's original source code is licensed under the [MIT License](LICENSE). The Imposter name, logo and app icon are not covered by that licence; see [TRADEMARKS.md](TRADEMARKS.md). The components below are not part of Imposter and remain under their own licences.",
  '',
  'The full licence texts, including every copyright notice, are in [`public/legal/THIRD_PARTY_NOTICES.txt`](public/legal/THIRD_PARTY_NOTICES.txt). The app ships the same file, and you can read it offline in **Settings → About Imposter → Copyright and licences**.',
  '',
  'Both files are generated by `npm run notices` from the installed packages. CI fails if they are out of date.',
  '',
  '## Shipped in the app',
  '',
  '| Component | Version | Licence | Where it is used |',
  '|---|---|---|---|',
  ...all.map((c) => `| ${c.url ? `[${cell(c.name)}](${c.url})` : cell(c.name)} | ${cell(c.version)} | ${cell(c.licence)} | ${cell(c.role)} |`),
  '',
  '## Not listed',
  '',
  '- Development tools that do not ship in the app (TypeScript, Vite, Vitest, the Capacitor CLI and similar). Their versions and licences are recorded in `package-lock.json`.',
  '- Android libraries that the libraries above depend on indirectly. Run `./gradlew :app:dependencies` in `android/` for the full resolved tree.',
  '',
].join('\n')

const plain = (s) =>
  s
    .replace(/^#+ /gm, '')
    .replace(/\*\*/g, '')
    .replace(/`/g, '')
    .replace(/\[([^\]]+)\]\(([^)]+)\)/g, (_, text, url) => (/^https?:/.test(url) && text !== url ? `${text} (${url})` : text))
    .trim() + '\n'
const outputs = {
  'public/legal/THIRD_PARTY_NOTICES.txt': txt,
  'THIRD_PARTY_NOTICES.md': md,
  'public/legal/LICENSE.txt': read('LICENSE'),
  'public/legal/TRADEMARKS.txt': plain(read('TRADEMARKS.md')),
}
const problems = []
for (const [path, content] of Object.entries(outputs)) {
  const current = existsSync(join(root, path)) ? read(path) : ''
  if (current === content) continue
  if (check) problems.push(`${path} is out of date. Run npm run notices and commit the result.`)
  else writeFileSync(join(root, path), content)
}

if (problems.length) {
  console.error(problems.join('\n'))
  process.exit(1)
}
console.log(check ? `Notices are up to date (${all.length} components).` : `Wrote notices for ${all.length} components.`)
