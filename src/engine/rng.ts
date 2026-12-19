/** Random sources. Games use the secure source; tests use a seeded one. */
export interface Rng {
  /** Uniform float in [0, 1) */
  next(): number
}

const buf = new Uint32Array(2)

/** Cryptographically secure: 53 random bits from crypto.getRandomValues. */
export const secureRng: Rng = {
  next() {
    globalThis.crypto.getRandomValues(buf)
    // 21 high bits + 32 low bits = 53 bits of entropy, exactly representable as a double.
    return ((buf[0] >>> 11) * 4294967296 + buf[1]) / 9007199254740992
  },
}

/** Deterministic mulberry32. Used for tests and the daily featured pair. */
export function seededRng(seed: number): Rng {
  let a = seed >>> 0
  return {
    next() {
      a = (a + 0x6d2b79f5) >>> 0
      let t = a
      t = Math.imul(t ^ (t >>> 15), t | 1)
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296
    },
  }
}

export function hashString(s: string): number {
  let h = 2166136261
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i)
    h = Math.imul(h, 16777619)
  }
  return h >>> 0
}

export function randInt(rng: Rng, n: number): number {
  return Math.floor(rng.next() * n)
}

export function pick<T>(rng: Rng, items: readonly T[]): T {
  if (items.length === 0) throw new Error('pick() from empty list')
  return items[randInt(rng, items.length)]
}

/** Fisher–Yates; returns a new array. */
export function shuffle<T>(rng: Rng, items: readonly T[]): T[] {
  const out = items.slice()
  for (let i = out.length - 1; i > 0; i--) {
    const j = randInt(rng, i + 1)
    ;[out[i], out[j]] = [out[j], out[i]]
  }
  return out
}

/** Index chosen with probability proportional to weight. Returns -1 when all weights are 0. */
export function weightedIndex(rng: Rng, weights: readonly number[]): number {
  let total = 0
  for (const w of weights) total += Math.max(0, w)
  if (total <= 0) return -1
  let r = rng.next() * total
  for (let i = 0; i < weights.length; i++) {
    r -= Math.max(0, weights[i])
    if (r < 0) return i
  }
  return weights.length - 1
}

export function uid(rng: Rng = secureRng): string {
  let s = ''
  const chars = 'abcdefghijkmnpqrstuvwxyz23456789'
  for (let i = 0; i < 12; i++) s += chars[randInt(rng, chars.length)]
  return s
}
