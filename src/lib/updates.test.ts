import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { checkForUpdate, compareVersions, evaluateRelease, LATEST_RELEASE_API, parseVersion, pickApk, summarize } from './updates'

const DL = 'https://github.com/bhargavbbm/imposter/releases/download'

function release(tag: string, extra: Record<string, unknown> = {}) {
  const v = tag.replace(/^v/, '')
  return {
    tag_name: tag,
    name: `Imposter ${tag}`,
    html_url: `https://github.com/bhargavbbm/imposter/releases/tag/${tag}`,
    draft: false,
    prerelease: false,
    published_at: '2026-12-01T10:00:00Z',
    body: '## Summary\nFaster reveals and a new About page.\n\n## Fixes\n- Back button',
    assets: [
      { name: `Imposter-v${v}.apk`, state: 'uploaded', size: 5_000_000, browser_download_url: `${DL}/${tag}/Imposter-v${v}.apk` },
      { name: `Imposter-v${v}.apk.sha256`, state: 'uploaded', size: 90, browser_download_url: `${DL}/${tag}/Imposter-v${v}.apk.sha256` },
    ],
    ...extra,
  }
}

function respond(status: number, body: unknown, headers: Record<string, string> = {}): typeof fetch {
  return (async (url: string | URL | Request) => {
    expect(String(url)).toBe(LATEST_RELEASE_API)
    return new Response(typeof body === 'string' ? body : JSON.stringify(body), { status, headers })
  }) as typeof fetch
}

const check = (current: string, fetchImpl: typeof fetch, extra: Partial<Parameters<typeof checkForUpdate>[0]> = {}) =>
  checkForUpdate({ current, fetchImpl, online: true, ...extra })

describe('versions', () => {
  it('parses release tags and app versions', () => {
    expect(parseVersion('v1.2.3')).toEqual({ major: 1, minor: 2, patch: 3, pre: [] })
    expect(parseVersion('1.0')).toEqual({ major: 1, minor: 0, patch: 0, pre: [] })
    expect(parseVersion('1.2.3-beta.2')?.pre).toEqual(['beta', '2'])
    for (const bad of ['', 'latest', '1', 'v1.x.0', '1.2.3.4', 'v 1.2.3', '1.2.3-', null, 3]) expect(parseVersion(bad)).toBeNull()
  })
  it('orders versions the semver way', () => {
    const cmp = (a: string, b: string) => Math.sign(compareVersions(parseVersion(a)!, parseVersion(b)!))
    expect(cmp('1.0.1', '1.0')).toBe(1)
    expect(cmp('1.0.0', '1.0')).toBe(0)
    expect(cmp('1.10.0', '1.9.9')).toBe(1)
    expect(cmp('2.0.0-beta.1', '2.0.0')).toBe(-1)
    expect(cmp('2.0.0-beta.2', '2.0.0-beta.10')).toBe(-1)
    expect(cmp('2.0.0-alpha', '2.0.0-beta')).toBe(-1)
  })
})

describe('evaluateRelease', () => {
  it('reports a newer release with its APK', () => {
    const r = evaluateRelease(release('v1.0.2'), '1.0.1')
    expect(r.kind).toBe('available')
    if (r.kind !== 'available') return
    expect(r.release.version).toBe('1.0.2')
    expect(r.release.apk).toEqual({ name: 'Imposter-v1.0.2.apk', url: `${DL}/v1.0.2/Imposter-v1.0.2.apk`, size: 5_000_000 })
    expect(r.release.summary).toBe('Faster reveals and a new About page.')
  })
  it('treats the same or an older release as current', () => {
    expect(evaluateRelease(release('v1.0.1'), '1.0.1')).toMatchObject({ kind: 'current', latest: '1.0.1' })
    expect(evaluateRelease(release('v1.0.0'), '1.0.1')).toMatchObject({ kind: 'current', latest: '1.0.0' })
    expect(evaluateRelease(release('v1.0.0'), '1.0')).toMatchObject({ kind: 'current' })
  })
  it('ignores pre-releases and drafts', () => {
    expect(evaluateRelease(release('v2.0.0', { prerelease: true }), '1.0.1').kind).toBe('none')
    expect(evaluateRelease(release('v2.0.0', { draft: true }), '1.0.1').kind).toBe('none')
    expect(evaluateRelease(release('v2.0.0-rc.1'), '1.0.1').kind).toBe('none')
  })
  it('rejects malformed tags, installed versions and payloads', () => {
    expect(evaluateRelease(release('latest-build'), '1.0.1')).toMatchObject({ kind: 'error', error: 'bad-version' })
    expect(evaluateRelease(release('v1.0.2'), 'dev')).toMatchObject({ kind: 'error', error: 'bad-installed-version' })
    expect(evaluateRelease({ message: 'hi' }, '1.0.1')).toMatchObject({ kind: 'error', error: 'bad-response' })
    expect(evaluateRelease([], '1.0.1')).toMatchObject({ kind: 'error', error: 'bad-response' })
    expect(evaluateRelease(release('v1.0.2', { html_url: 'https://evil.example/releases/v1.0.2' }), '1.0.1')).toMatchObject({ kind: 'error', error: 'bad-response' })
  })
  it('offers the release page when no trusted APK is attached', () => {
    const r = evaluateRelease(release('v1.0.2', { assets: [] }), '1.0.1')
    expect(r.kind === 'available' && r.release.apk).toBeNull()
  })
})

describe('pickApk', () => {
  const asset = (name: string, url = `${DL}/v1.0.2/${encodeURIComponent(name)}`, state = 'uploaded') => ({ name, browser_download_url: url, state, size: 1 })
  it('prefers the documented file name', () => {
    const apk = pickApk([asset('Imposter-v1.0.2-debug.apk'), asset('other.apk'), asset('Imposter-v1.0.2.apk')], 'v1.0.2', '1.0.2')
    expect(apk?.name).toBe('Imposter-v1.0.2.apk')
  })
  it('accepts one other signed APK but not an ambiguous choice', () => {
    expect(pickApk([asset('imposter-release.apk')], 'v1.0.2', '1.0.2')?.name).toBe('imposter-release.apk')
    expect(pickApk([asset('a.apk'), asset('b.apk')], 'v1.0.2', '1.0.2')).toBeNull()
  })
  it('never offers debug, unsigned, bundles, source archives or checksums', () => {
    const assets = [
      asset('Imposter-v1.0.2-debug.apk'),
      asset('app-debug.apk'),
      asset('Imposter-v1.0.2-unsigned.apk'),
      asset('app-release-unaligned.apk'),
      asset('Imposter-v1.0.2.aab'),
      asset('Imposter-v1.0.2.zip'),
      asset('Source code (tar.gz)'),
      asset('Imposter-v1.0.2.apk.sha256'),
    ]
    expect(pickApk(assets, 'v1.0.2', '1.0.2')).toBeNull()
  })
  it('only trusts downloads from this repository and this tag', () => {
    expect(pickApk([asset('Imposter-v1.0.2.apk', 'https://evil.example/Imposter-v1.0.2.apk')], 'v1.0.2', '1.0.2')).toBeNull()
    expect(pickApk([asset('Imposter-v1.0.2.apk', `https://github.com/someone/imposter/releases/download/v1.0.2/Imposter-v1.0.2.apk`)], 'v1.0.2', '1.0.2')).toBeNull()
    expect(pickApk([asset('Imposter-v1.0.2.apk', `${DL}/v1.0.1/Imposter-v1.0.2.apk`)], 'v1.0.2', '1.0.2')).toBeNull()
    expect(pickApk([asset('Imposter-v1.0.2.apk', `http://github.com/bhargavbbm/imposter/releases/download/v1.0.2/Imposter-v1.0.2.apk`)], 'v1.0.2', '1.0.2')).toBeNull()
  })
  it('skips assets that are still uploading', () => {
    expect(pickApk([asset('Imposter-v1.0.2.apk', undefined, 'starter')], 'v1.0.2', '1.0.2')).toBeNull()
  })
})

describe('summarize', () => {
  it('uses the Summary section, then the first paragraph, as plain text', () => {
    expect(summarize('Intro **bold** with [a link](https://x.y).\n\nMore')).toBe('Intro bold with a link.')
    expect(summarize('# Imposter 1.0.2\n\n<!-- note -->\n\nFirst real paragraph.')).toBe('First real paragraph.')
    expect(summarize('## Summary\nLine one of the summary\ncontinues here.\n\nSecond paragraph.\n## What\'s new\n- x')).toBe('Line one of the summary continues here.')
    expect(summarize('Intro.\n\n## Summary\n\nThe real summary.\n\n## Fixes\n- y')).toBe('The real summary.')
    expect(summarize(null)).toBe('')
    expect(summarize('x'.repeat(400)).length).toBeLessThanOrEqual(220)
  })
})

describe('release-note template', () => {
  it('gives the banner its Summary paragraph', () => {
    const template = readFileSync('docs/release-notes-template.md', 'utf8')
    expect(summarize(template)).toBe('One or two sentences on what this release brings.')
  })
})

describe('checkForUpdate', () => {
  it('finds a newer release', async () => {
    expect((await check('1.0.1', respond(200, release('v1.0.2')))).kind).toBe('available')
  })
  it('says up to date for the same version', async () => {
    expect(await check('1.0.1', respond(200, release('v1.0.1')))).toMatchObject({ kind: 'current' })
  })
  it('ignores a newer pre-release', async () => {
    expect((await check('1.0.1', respond(200, release('v1.1.0', { prerelease: true })))).kind).toBe('none')
  })
  it('handles a repository with no release', async () => {
    expect((await check('1.0.1', respond(404, { message: 'Not Found' }))).kind).toBe('none')
  })
  it('reports a missing APK without failing', async () => {
    const r = await check('1.0.1', respond(200, release('v1.0.2', { assets: [] })))
    expect(r.kind === 'available' && r.release.apk).toBeNull()
  })
  it('reports rate limits with the reset time', async () => {
    const r = await check('1.0.1', respond(403, { message: 'API rate limit exceeded' }, { 'x-ratelimit-remaining': '0', 'x-ratelimit-reset': '1900000000' }))
    expect(r).toMatchObject({ kind: 'error', error: 'rate-limited', retryAt: 1_900_000_000_000 })
    const r2 = await check('1.0.1', respond(429, {}, { 'retry-after': '120' }), { now: () => 1000 })
    expect(r2).toMatchObject({ kind: 'error', error: 'rate-limited', retryAt: 121_000 })
  })
  it('treats other refusals and server errors as unavailable', async () => {
    expect(await check('1.0.1', respond(403, { message: 'Forbidden' }))).toMatchObject({ error: 'unavailable' })
    expect(await check('1.0.1', respond(502, 'Bad gateway'))).toMatchObject({ error: 'unavailable' })
  })
  it('reports invalid JSON', async () => {
    expect(await check('1.0.1', respond(200, '<html>not json'))).toMatchObject({ error: 'bad-response' })
  })
  it('reports a malformed tag', async () => {
    expect(await check('1.0.1', respond(200, release('nightly')))).toMatchObject({ error: 'bad-version' })
  })
  it('reports network errors', async () => {
    const failing = (async () => {
      throw new TypeError('Failed to fetch')
    }) as typeof fetch
    expect(await check('1.0.1', failing)).toMatchObject({ kind: 'error', error: 'network' })
  })
  it('gives up after the timeout', async () => {
    const hanging = ((_: unknown, init?: RequestInit) =>
      new Promise((_resolve, reject) => init?.signal?.addEventListener('abort', () => reject(new DOMException('Aborted', 'AbortError'))))) as typeof fetch
    expect(await check('1.0.1', hanging, { timeoutMs: 20 })).toMatchObject({ kind: 'error', error: 'timeout' })
  })
  it('does not touch the network while offline', async () => {
    const never = (async () => {
      throw new Error('should not be called')
    }) as typeof fetch
    expect(await check('1.0.1', never, { online: false })).toMatchObject({ kind: 'error', error: 'offline' })
  })
  it('sends no credentials or tokens', async () => {
    let seen: RequestInit | undefined
    const spy = (async (_: unknown, init?: RequestInit) => {
      seen = init
      return new Response(JSON.stringify(release('v1.0.1')), { status: 200 })
    }) as typeof fetch
    await check('1.0.1', spy)
    expect(seen?.credentials).toBe('omit')
    expect(JSON.stringify(seen?.headers).toLowerCase()).not.toContain('authorization')
  })
})
