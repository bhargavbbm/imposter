/**
 * Update check against the official GitHub releases.
 *
 * One unauthenticated GET to the public GitHub API, no token, no tracking. Only stable releases count: GitHub's
 * /releases/latest already skips drafts and pre-releases, and we check again here. The app never downloads or
 * installs anything itself: "Download update" opens the APK's address in the system browser, and Android's own
 * installer asks the person to confirm.
 */

export const REPO = 'bhargavbbm/imposter'
export const REPO_URL = `https://github.com/${REPO}`
export const RELEASES_URL = `${REPO_URL}/releases`
export const LATEST_RELEASE_API = `https://api.github.com/repos/${REPO}/releases/latest`
const DOWNLOAD_PREFIX = `${RELEASES_URL}/download/`

export interface Version {
  major: number
  minor: number
  patch: number
  pre: string[]
}

/** Parses "1.2.3", "v1.2.3", "1.2" (patch 0) and "1.2.3-beta.1". Anything else is rejected. */
export function parseVersion(input: unknown): Version | null {
  if (typeof input !== 'string') return null
  const m = input.trim().match(/^v?(\d{1,9})\.(\d{1,9})(?:\.(\d{1,9}))?(?:-([0-9A-Za-z-]+(?:\.[0-9A-Za-z-]+)*))?(?:\+[0-9A-Za-z-]+(?:\.[0-9A-Za-z-]+)*)?$/)
  if (!m) return null
  return { major: +m[1], minor: +m[2], patch: m[3] ? +m[3] : 0, pre: m[4] ? m[4].split('.') : [] }
}

/** Semantic-version order: negative when a < b. A pre-release sorts before its release. */
export function compareVersions(a: Version, b: Version): number {
  for (const k of ['major', 'minor', 'patch'] as const) if (a[k] !== b[k]) return a[k] - b[k]
  if (!a.pre.length || !b.pre.length) return b.pre.length - a.pre.length
  for (let i = 0; i < Math.max(a.pre.length, b.pre.length); i++) {
    const x = a.pre[i]
    const y = b.pre[i]
    if (x === undefined) return -1
    if (y === undefined) return 1
    const nx = /^\d+$/.test(x)
    const ny = /^\d+$/.test(y)
    if (nx && ny && +x !== +y) return +x - +y
    if (nx !== ny) return nx ? -1 : 1
    if (x !== y) return x < y ? -1 : 1
  }
  return 0
}

export const formatVersion = (v: Version) => `${v.major}.${v.minor}.${v.patch}${v.pre.length ? `-${v.pre.join('.')}` : ''}`

export interface ApkAsset {
  name: string
  url: string
  size: number
}

export interface Release {
  version: string
  tag: string
  title: string
  summary: string
  pageUrl: string
  publishedAt: string | null
  /** The signed release APK, or null when the release has no asset we trust (then offer the release page). */
  apk: ApkAsset | null
}

export type UpdateError = 'offline' | 'timeout' | 'network' | 'rate-limited' | 'unavailable' | 'bad-response' | 'bad-version' | 'bad-installed-version'

export type UpdateResult =
  | { kind: 'available'; current: string; release: Release }
  | { kind: 'current'; current: string; latest: string }
  | { kind: 'none'; current: string }
  | { kind: 'error'; current: string; error: UpdateError; retryAt?: number }

const isObj = (x: unknown): x is Record<string, unknown> => typeof x === 'object' && x !== null && !Array.isArray(x)

/**
 * Chooses the APK to offer. Only assets served from this repository's own release download path for this tag are
 * considered, and debug, unsigned, unaligned and test builds, App Bundles and source archives are never offered.
 * Prefers the documented name Imposter-vX.Y.Z.apk; otherwise accepts a single remaining APK, and gives up when the
 * choice is ambiguous.
 */
export function pickApk(assets: unknown, tag: string, version: string): ApkAsset | null {
  if (!Array.isArray(assets)) return null
  const prefix = `${DOWNLOAD_PREFIX}${encodeURIComponent(tag)}/`
  const usable = assets.filter(isObj).flatMap((a): ApkAsset[] => {
    const name = typeof a.name === 'string' ? a.name : ''
    const url = typeof a.browser_download_url === 'string' ? a.browser_download_url : ''
    if (!/\.apk$/i.test(name) || /(debug|unsigned|unaligned|test)/i.test(name)) return []
    if (a.state !== undefined && a.state !== 'uploaded') return []
    if (!url.startsWith(prefix) || url.slice(prefix.length) !== encodeURIComponent(name)) return []
    return [{ name, url, size: typeof a.size === 'number' ? a.size : 0 }]
  })
  const preferred = usable.find((a) => a.name.toLowerCase() === `imposter-v${version}.apk`.toLowerCase())
  if (preferred) return preferred
  return usable.length === 1 ? usable[0] : null
}

/** A short plain-text summary of the release notes: the "Summary" section if there is one, else the first paragraph. */
export function summarize(body: unknown, max = 220): string {
  if (typeof body !== 'string') return ''
  const text = body.replace(/\r\n/g, '\n').replace(/<!--[\s\S]*?-->/g, '')
  const heading = text.match(/^#{1,4}[ \t]*summary[ \t]*$/im)
  const section = heading?.index === undefined ? undefined : text.slice(heading.index + heading[0].length).split(/\n#{1,6}\s/)[0]
  const paragraph = (section ?? text)
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .find((p) => p && !/^#{1,6}\s/.test(p) && !/^[-*_]{3,}$/.test(p))
  if (!paragraph) return ''
  const plain = paragraph
    .replace(/!\[[^\]]*\]\([^)]*\)/g, '')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/[*_`>#]/g, '')
    .replace(/^\s*[-+]\s+/gm, '')
    .replace(/\s+/g, ' ')
    .trim()
  return plain.length > max ? `${plain.slice(0, max - 1).trimEnd()}…` : plain
}

/** Turns the body of GET /releases/latest into a result. Pure: no network, so it can be tested directly. */
export function evaluateRelease(json: unknown, current: string): UpdateResult {
  const installed = parseVersion(current)
  if (!installed) return { kind: 'error', current, error: 'bad-installed-version' }
  if (!isObj(json) || typeof json.tag_name !== 'string' || typeof json.html_url !== 'string') return { kind: 'error', current, error: 'bad-response' }
  if (json.draft === true || json.prerelease === true) return { kind: 'none', current }
  if (!json.html_url.startsWith(`${RELEASES_URL}/`)) return { kind: 'error', current, error: 'bad-response' }
  const latest = parseVersion(json.tag_name)
  if (!latest) return { kind: 'error', current, error: 'bad-version' }
  if (latest.pre.length) return { kind: 'none', current }
  const version = formatVersion(latest)
  if (compareVersions(latest, installed) <= 0) return { kind: 'current', current, latest: version }
  return {
    kind: 'available',
    current,
    release: {
      version,
      tag: json.tag_name,
      title: typeof json.name === 'string' && json.name.trim() ? json.name.trim().slice(0, 120) : `Imposter ${version}`,
      summary: summarize(json.body),
      pageUrl: json.html_url,
      publishedAt: typeof json.published_at === 'string' ? json.published_at : null,
      apk: pickApk(json.assets, json.tag_name, version),
    },
  }
}

export interface CheckOptions {
  current: string
  fetchImpl?: typeof fetch
  timeoutMs?: number
  online?: boolean
  now?: () => number
}

/** Asks GitHub for the latest stable release and compares it with the installed version. Never throws. */
export async function checkForUpdate({ current, fetchImpl = globalThis.fetch?.bind(globalThis), timeoutMs = 10_000, online, now = Date.now }: CheckOptions): Promise<UpdateResult> {
  if ((online ?? (typeof navigator === 'undefined' ? true : navigator.onLine)) === false) return { kind: 'error', current, error: 'offline' }
  if (!fetchImpl) return { kind: 'error', current, error: 'network' }
  const controller = new AbortController()
  let timedOut = false
  const timer = setTimeout(() => {
    timedOut = true
    controller.abort()
  }, timeoutMs)
  try {
    const res = await fetchImpl(LATEST_RELEASE_API, {
      headers: { Accept: 'application/vnd.github+json' },
      cache: 'no-store',
      credentials: 'omit',
      referrerPolicy: 'no-referrer',
      signal: controller.signal,
    })
    if (res.status === 404) return { kind: 'none', current }
    if (res.status === 403 || res.status === 429) {
      const remaining = res.headers.get('x-ratelimit-remaining')
      const reset = Number(res.headers.get('x-ratelimit-reset'))
      const retryAfter = Number(res.headers.get('retry-after'))
      if (res.status === 429 || remaining === '0' || retryAfter > 0) {
        const retryAt = reset > 0 ? reset * 1000 : retryAfter > 0 ? now() + retryAfter * 1000 : now() + 60 * 60 * 1000
        return { kind: 'error', current, error: 'rate-limited', retryAt }
      }
      return { kind: 'error', current, error: 'unavailable' }
    }
    if (!res.ok) return { kind: 'error', current, error: 'unavailable' }
    let json: unknown
    try {
      json = await res.json()
    } catch {
      return { kind: 'error', current, error: 'bad-response' }
    }
    return evaluateRelease(json, current)
  } catch {
    return { kind: 'error', current, error: timedOut ? 'timeout' : 'network' }
  } finally {
    clearTimeout(timer)
  }
}

export function describeUpdateError(error: UpdateError, retryAt?: number): string {
  switch (error) {
    case 'offline':
      return 'You’re offline. Connect to the internet to check for updates.'
    case 'timeout':
      return 'GitHub took too long to answer. Try again later.'
    case 'network':
      return 'Couldn’t reach GitHub. Check your connection and try again.'
    case 'rate-limited': {
      const mins = retryAt ? Math.max(1, Math.ceil((retryAt - Date.now()) / 60_000)) : 60
      return `GitHub is limiting update checks from this network. Try again in ${mins > 90 ? `${Math.round(mins / 60)} hours` : `${mins} minute${mins === 1 ? '' : 's'}`}.`
    }
    case 'unavailable':
      return 'GitHub couldn’t answer right now. Try again later.'
    case 'bad-response':
      return 'GitHub sent an answer Imposter couldn’t read. Check the releases page instead.'
    case 'bad-version':
      return 'The latest release has a version number Imposter couldn’t read. Check the releases page instead.'
    case 'bad-installed-version':
      return 'This copy of Imposter has a version number it can’t compare. Check the releases page instead.'
  }
}
