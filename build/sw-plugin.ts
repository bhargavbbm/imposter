import type { Plugin } from 'vite'
import { createHash } from 'node:crypto'
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs'
import { join } from 'node:path'

/**
 * Emits a tiny service worker that precaches every file of the build: the bundled code and styles, and everything
 * in public/ (icons, manifest, the licence texts shown in About). Lighter than Workbox (no runtime library).
 * The cache name is a hash of the files' contents, so changing any file (a licence text included) rolls out an update.
 */
function publicFiles(dir: string, prefix = ''): string[] {
  if (!existsSync(dir)) return []
  return readdirSync(dir)
    .filter((name) => !name.startsWith('.'))
    .sort()
    .flatMap((name) => {
      const path = join(dir, name)
      return statSync(path).isDirectory() ? publicFiles(path, `${prefix}${name}/`) : [`${prefix}${name}`]
    })
}

const TEMPLATE = `/* Imposter service worker — generated at build time */
const CACHE = 'imposter-__VERSION__';
const FILES = __FILES__;

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith('imposter-') && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;
  if (req.mode === 'navigate') {
    // App shell: serve the cached index instantly, refresh it in the background.
    event.respondWith(
      caches.open(CACHE).then(async (cache) => {
        const cached = await cache.match('index.html', { ignoreVary: true });
        const network = fetch(req).then((res) => { if (res.ok) cache.put('index.html', res.clone()); return res; }).catch(() => cached);
        return cached || network;
      })
    );
    return;
  }
  // ignoreVary: dev/static servers often send Vary: Origin, which would otherwise miss module scripts.
  event.respondWith(caches.match(req, { ignoreVary: true, ignoreSearch: true }).then((hit) => hit || fetch(req)));
});
`

export function serviceWorkerPlugin(): Plugin {
  let publicDir = ''
  return {
    name: 'imposter-service-worker',
    apply: 'build',
    enforce: 'post',
    configResolved(config) {
      publicDir = config.publicDir
    },
    generateBundle(_options, bundle) {
      const hash = createHash('sha256')
      const emitted = Object.keys(bundle)
        .filter((f) => !f.endsWith('.map'))
        .sort()
      for (const f of emitted) {
        const item = bundle[f]
        hash.update(`${f}\0`).update(item.type === 'chunk' ? item.code : item.source).update('\0')
      }
      const fromPublic = publicFiles(publicDir)
      for (const f of fromPublic) hash.update(`${f}\0`).update(readFileSync(join(publicDir, f))).update('\0')
      const files = [...new Set(['./', 'index.html', ...fromPublic, ...emitted])].filter((f) => f !== 'sw.js')
      const version = hash.digest('hex').slice(0, 12)
      this.emitFile({
        type: 'asset',
        fileName: 'sw.js',
        source: TEMPLATE.replace('__VERSION__', version).replace('__FILES__', JSON.stringify(files)),
      })
    },
  }
}
