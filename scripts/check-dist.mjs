#!/usr/bin/env node
// Checks a production build (dist/) before it is packaged: the service worker precaches every file, the licence
// texts are there and match their sources, and no source maps or secrets-looking files slipped in.
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs'
import { join } from 'node:path'

const dist = process.argv[2] ?? 'dist'
const problems = []
const walk = (dir, prefix = '') =>
  readdirSync(dir).flatMap((name) => (statSync(join(dir, name)).isDirectory() ? walk(join(dir, name), `${prefix}${name}/`) : [`${prefix}${name}`]))

if (!existsSync(join(dist, 'sw.js'))) {
  console.error(`${dist}/sw.js is missing. Run npm run build first.`)
  process.exit(1)
}
const sw = readFileSync(join(dist, 'sw.js'), 'utf8')
const files = JSON.parse(sw.match(/const FILES = (\[.*?\]);/s)?.[1] ?? 'null')
const cache = sw.match(/const CACHE = '(imposter-[0-9a-f]{12})'/)?.[1]
if (!Array.isArray(files)) problems.push('sw.js has no FILES list.')
if (!cache) problems.push('sw.js has no content-hashed cache name.')

const built = walk(dist).filter((f) => f !== 'sw.js')
for (const f of built) {
  if (f.endsWith('.map')) problems.push(`${f}: source maps must not ship.`)
  else if (!files?.includes(f)) problems.push(`${f} is in the build but the service worker doesn't precache it, so it won't work offline.`)
}
for (const f of files ?? []) if (f !== './' && !built.includes(f)) problems.push(`sw.js precaches ${f}, which isn't in the build. Installing the service worker would fail.`)

for (const f of readdirSync('public/legal')) {
  const out = join(dist, 'legal', f)
  if (!files?.includes(`legal/${f}`)) problems.push(`legal/${f} isn't precached, so it can't be read offline.`)
  if (!existsSync(out) || statSync(out).size === 0) problems.push(`${out} is missing or empty.`)
  else if (!readFileSync(out).equals(readFileSync(join('public/legal', f)))) problems.push(`${out} differs from public/legal/${f}.`)
}
for (const f of built) if (/(^|\/)(\.env|.*\.(jks|keystore|p12|pem|key))$/i.test(f)) problems.push(`${f} looks like a secret and must not ship.`)

if (problems.length) {
  console.error(problems.join('\n'))
  process.exit(1)
}
console.log(`${dist}: ${files.length} files precached by ${cache}; ${readdirSync('public/legal').length} licence texts included.`)
