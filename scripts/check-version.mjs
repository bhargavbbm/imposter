#!/usr/bin/env node
// Keeps the version and identity of the web and Android builds in step.
//   node scripts/check-version.mjs            check package.json, Gradle and capacitor.config.json agree
//   node scripts/check-version.mjs v1.0.0     also check that a release tag matches the version
import { readFileSync } from 'node:fs'

const APP_ID = 'party.imposter.app'
const pkg = JSON.parse(readFileSync('package.json', 'utf8'))
const lock = JSON.parse(readFileSync('package-lock.json', 'utf8'))
const gradle = readFileSync('android/app/build.gradle', 'utf8')
const cap = JSON.parse(readFileSync('capacitor.config.json', 'utf8'))
const tag = process.argv[2]

const versionName = gradle.match(/^\s*versionName\s+"([^"]+)"/m)?.[1]
const versionCode = Number(gradle.match(/^\s*versionCode\s+(\d+)/m)?.[1])
const applicationId = gradle.match(/^\s*applicationId\s+"([^"]+)"/m)?.[1]
const namespace = gradle.match(/^\s*namespace\s*=?\s*"([^"]+)"/m)?.[1]

const problems = []
if (!/^\d+\.\d+\.\d+$/.test(pkg.version)) problems.push(`package.json version "${pkg.version}" isn't X.Y.Z.`)
if (lock.version !== pkg.version) problems.push(`package-lock.json says ${lock.version}, package.json says ${pkg.version}. Run npm install.`)
if (versionName !== pkg.version) problems.push(`android/app/build.gradle versionName is "${versionName}", but package.json is "${pkg.version}".`)
if (!Number.isInteger(versionCode) || versionCode < 1) problems.push('android/app/build.gradle needs a whole-number versionCode of 1 or more.')
for (const [what, value] of [['applicationId', applicationId], ['namespace', namespace], ['capacitor.config.json appId', cap.appId]])
  if (value !== APP_ID) problems.push(`${what} is "${value}". It must stay "${APP_ID}", or Android treats the app as a different one and won't update it.`)
if (tag && tag !== `v${pkg.version}`) problems.push(`Tag ${tag} doesn't match version ${pkg.version}. Expected v${pkg.version}.`)

if (problems.length) {
  console.error(problems.join('\n'))
  process.exit(1)
}
console.log(`Version ${pkg.version} (versionCode ${versionCode}) for ${APP_ID}${tag ? `, tag ${tag}` : ''}: consistent.`)
