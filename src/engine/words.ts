import type { Difficulty, FixedPair, Relation, WordDraw } from './types'
import { pick, randInt, shuffle, weightedIndex, type Rng } from './rng'

/**
 * A place words come from: a built-in subcategory, a custom collection or the favourites list.
 * Clusters are groups of near-synonyms; any two words in a cluster make a pair with the
 * cluster's relation. Words in different clusters of the same source are "moderate".
 */
export interface WordCluster {
  words: string[]
  rel: Relation
}

export interface SourcePair {
  a: string
  b: string
  c?: string
  rel: Relation
  /** true = a always goes to civilians */
  fixed?: boolean
}

export interface WordSource {
  id: string
  categoryId: string
  name: string
  clusters: WordCluster[]
  pairs: SourcePair[]
}

export const RELATIONS: { id: Relation; name: string; hint: string }[] = [
  { id: 'extreme', name: 'Extremely similar', hint: 'Almost the same thing' },
  { id: 'close', name: 'Closely related', hint: 'Same family' },
  { id: 'moderate', name: 'Moderately related', hint: 'Same topic' },
  { id: 'loose', name: 'Loosely related', hint: 'Same world' },
  { id: 'tricky', name: 'Tricky', hint: 'Misleading on purpose' },
  { id: 'funny', name: 'Funny', hint: 'Silly contrast' },
  { id: 'challenging', name: 'Challenging', hint: 'Needs real knowledge' },
  { id: 'chaotic', name: 'Chaotic', hint: 'Anything goes' },
]

export const DIFFICULTIES: { id: Difficulty; name: string; emoji: string; blurb: string; relations: Relation[] }[] = [
  { id: 'easy', name: 'Easy', emoji: '🌱', blurb: 'Clearly different words. The imposter stands out.', relations: ['moderate', 'loose', 'funny'] },
  { id: 'medium', name: 'Medium', emoji: '🔥', blurb: 'Related words. Clues have to be clever.', relations: ['close', 'moderate', 'tricky'] },
  { id: 'hard', name: 'Hard', emoji: '🌶️', blurb: 'Very close words. Anyone could be the imposter.', relations: ['extreme', 'close', 'tricky'] },
  { id: 'expert', name: 'Expert', emoji: '🧠', blurb: 'Near-twins and deep cuts. For seasoned liars.', relations: ['extreme', 'tricky', 'challenging'] },
  { id: 'chaos', name: 'Chaos', emoji: '🌀', blurb: 'Wild, funny and random pairings.', relations: ['chaotic', 'funny', 'loose', 'tricky'] },
]

export function relationsFor(difficulty: Difficulty): Relation[] {
  return DIFFICULTIES.find((d) => d.id === difficulty)?.relations ?? DIFFICULTIES[1].relations
}

export function normalizeWord(w: string): string {
  return w
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9\u0900-\u097f\u0980-\u09ff]+/g, ' ')
    .trim()
}

export function pairKey(a: string, b: string): string {
  return [normalizeWord(a), normalizeWord(b)].sort().join(' | ')
}

export function sourceWords(src: WordSource): string[] {
  const set = new Map<string, string>()
  for (const c of src.clusters) for (const w of c.words) set.set(normalizeWord(w), w)
  for (const p of src.pairs) {
    set.set(normalizeWord(p.a), p.a)
    set.set(normalizeWord(p.b), p.b)
    if (p.c) set.set(normalizeWord(p.c), p.c)
  }
  return [...set.values()]
}

export function sourceSize(src: WordSource): number {
  return sourceWords(src).length
}

/** Number of distinct pairs a source can produce (cluster pairs + cross-cluster pairs + curated pairs). */
export function countPairs(src: WordSource): number {
  let within = 0
  let total = 0
  for (const c of src.clusters) {
    within += (c.words.length * (c.words.length - 1)) / 2
    total += c.words.length
  }
  const cross = (total * (total - 1)) / 2 - within
  return within + cross + src.pairs.length
}

export interface DrawOptions {
  difficulty: Difficulty
  /** How many distinct words the line-up needs. */
  slots: 1 | 2 | 3
  /** Normalized words to avoid (recently used). */
  avoid?: Set<string>
  /** Per-source multipliers from personalization. */
  weights?: Record<string, number>
  /** Every source of the selected categories' parents, for loose/chaotic pairs. */
  universe?: WordSource[]
  /**
   * Someone with the odd word doesn't know it (Undercover). Only pairs that mean nearly the same thing work then:
   * sound-alike, funny or loosely related pairs give them away on their first clue.
   */
  blind?: boolean
}

/** Relations that are close in meaning, not just in spelling or theme. */
const MEANING_CLOSE: Relation[] = ['extreme', 'close', 'challenging']

/** The relations a draw may use. Blind line-ups keep only the meaning-close ones (Chaos stays chaotic). */
export function allowedRelations(difficulty: Difficulty, blind = false): Set<Relation> {
  const rel = relationsFor(difficulty)
  if (!blind || difficulty === 'chaos') return new Set(rel)
  const close = rel.filter((r) => MEANING_CLOSE.includes(r))
  return new Set(close.length ? close : ['close'])
}

interface Candidate {
  weight: number
  make: () => { a: string; b: string; rel: Relation; fixed?: boolean; c?: string; cluster?: string[] } | null
}

function otherFrom(rng: Rng, words: string[], exclude: string[]): string | undefined {
  const ex = new Set(exclude.map(normalizeWord))
  const opts = words.filter((w) => !ex.has(normalizeWord(w)))
  return opts.length ? pick(rng, opts) : undefined
}

/**
 * Every way a source can produce a pair, with selection weights.
 * `tight` (Hard and Expert) strongly prefers hand-picked pairs and near-identical groups: words in an ordinary
 * group share a theme, but two of them picked at random can still be far apart (Calendar and Clock).
 */
function candidatesFor(src: WordSource, allowed: Set<Relation>, rng: Rng, universe: WordSource[], tight = false): Candidate[] {
  const out: Candidate[] = []
  for (const p of src.pairs) {
    if (allowed.has(p.rel)) out.push({ weight: tight ? 8 : 3, make: () => ({ ...p }) })
  }
  for (const c of src.clusters) {
    if (c.words.length >= 2 && allowed.has(c.rel)) {
      out.push({
        weight: tight ? (c.rel === 'extreme' ? 6 : 1.5) : Math.min(c.words.length, 6),
        make: () => {
          const [a, b] = shuffle(rng, c.words)
          return { a, b, rel: c.rel, cluster: c.words }
        },
      })
    }
  }
  const multi = src.clusters.filter((c) => c.words.length > 0)
  if (allowed.has('moderate') && multi.length >= 2) {
    out.push({
      weight: 3,
      make: () => {
        const [c1, c2] = shuffle(rng, multi)
        return { a: pick(rng, c1.words), b: pick(rng, c2.words), rel: 'moderate', cluster: c1.words }
      },
    })
  }
  if (allowed.has('loose')) {
    const sibs = universe.filter((s) => s.categoryId === src.categoryId && s.id !== src.id && sourceSize(s) > 0)
    if (sibs.length) {
      out.push({
        weight: 1.5,
        make: () => {
          const a = pick(rng, sourceWords(src))
          const b = pick(rng, sourceWords(pick(rng, sibs)))
          return a && b ? { a, b, rel: 'loose' } : null
        },
      })
    }
  }
  if (allowed.has('chaotic')) {
    const others = universe.filter((s) => s.id !== src.id && sourceSize(s) > 0)
    if (others.length) {
      out.push({
        weight: 2,
        make: () => ({ a: pick(rng, sourceWords(src)), b: pick(rng, sourceWords(pick(rng, others))), rel: 'chaotic' }),
      })
    }
  }
  return out
}

/** Everything any relation could produce. Used when nothing matches the difficulty. */
const ALL_RELATIONS: Relation[] = ['extreme', 'close', 'moderate', 'tricky', 'funny', 'challenging', 'loose', 'chaotic']

/**
 * Draw the words for one game.
 * - Respects difficulty via relation strength.
 * - Randomizes direction unless the pair is fixed.
 * - Avoids recently used words when possible.
 * - Finds a third word (for Undercover) as close to the main word as the data allows.
 */
export function drawWords(sources: WordSource[], opts: DrawOptions, rng: Rng): WordDraw {
  const usable = sources.filter((s) => sourceSize(s) >= (opts.slots === 1 ? 1 : 2))
  if (usable.length === 0) throw new Error('The selected categories do not have enough words.')
  const universe = opts.universe?.length ? opts.universe : sources
  const avoid = opts.avoid ?? new Set<string>()
  const tight = opts.difficulty === 'hard' || opts.difficulty === 'expert'
  const weights = usable.map((s) => (opts.weights?.[s.id] ?? 1) * Math.sqrt(Math.max(1, sourceSize(s))))

  // Widen step by step only when the chosen categories have nothing closer: the difficulty's own relations,
  // then anything close in meaning, then (last resort) anything at all.
  const steps: Set<Relation>[] = [allowedRelations(opts.difficulty, opts.blind), new Set<Relation>([...MEANING_CLOSE, 'moderate']), new Set(ALL_RELATIONS)]
  let fallback: WordDraw | null = null
  for (const [i, allowed] of steps.entries()) {
    for (let attempt = 0; attempt < (i === 0 ? 60 : 30); attempt++) {
      const src = usable[Math.max(0, weightedIndex(rng, weights))]
      const draw = opts.slots === 1 ? drawSingle(src, rng) : drawPair(src, allowed, rng, universe, opts.slots, tight, i === steps.length - 1)
      if (!draw) continue
      if (!fallback) fallback = draw
      const words = [draw.primary, draw.secondary, draw.tertiary].filter(Boolean) as string[]
      if (words.some((w) => avoid.has(normalizeWord(w)))) continue
      return draw
    }
    // Everything at this level was played recently: a repeat beats a far-apart pair.
    if (fallback) return fallback
  }
  throw new Error('Could not find a word pair in the selected categories.')
}

function drawSingle(src: WordSource, rng: Rng): WordDraw {
  const w = pick(rng, sourceWords(src))
  return { primary: w, sourceId: src.id, categoryId: src.categoryId, label: src.name, relation: 'close', key: pairKey(w, w) }
}

function drawPair(src: WordSource, allowed: Set<Relation>, rng: Rng, universe: WordSource[], slots: 2 | 3, tight = false, lastResort = false): WordDraw | null {
  // A source with nothing at this closeness gives nothing: another source, or the next step, is tried instead.
  const cands = candidatesFor(src, allowed, rng, universe, tight)
  const idx = weightedIndex(
    rng,
    cands.map((c) => c.weight),
  )
  if (idx < 0) return null
  const made = cands[idx].make()
  if (!made || !made.a || !made.b || normalizeWord(made.a) === normalizeWord(made.b)) return null

  let { a, b } = made
  if (!made.fixed && rng.next() < 0.5) [a, b] = [b, a]

  let c: string | undefined
  if (slots === 3) {
    c = made.c
    if (!c) {
      const home = src.clusters.find((cl) => cl.words.some((w) => normalizeWord(w) === normalizeWord(a)))
      c = home ? otherFrom(rng, home.words, [a, b]) : undefined
    }
    if (!c) {
      const near = made.cluster ?? src.clusters.find((cl) => cl.words.some((w) => normalizeWord(w) === normalizeWord(b)))?.words
      if (near) c = otherFrom(rng, near, [a, b])
    }
    // Any word of the category would be far from the main word: only acceptable as a last resort.
    if (!c && lastResort) c = otherFrom(rng, sourceWords(src), [a, b])
    if (!c) return null
  }
  return {
    primary: a,
    secondary: b,
    tertiary: c,
    sourceId: src.id,
    categoryId: src.categoryId,
    label: src.name,
    relation: made.rel,
    key: pairKey(a, b),
  }
}

/** Use a specific pair (custom pick, word of the day). Direction is randomized unless fixed. */
export function drawFixed(pair: FixedPair, rng: Rng, slots: 1 | 2 | 3, extraWords: string[] = []): WordDraw {
  let a = pair.a.trim()
  let b = pair.b.trim()
  if (pair.direction !== 'fixed' && rng.next() < 0.5) [a, b] = [b, a]
  let c = pair.c?.trim()
  // With no third word available, Undercover shares the decoy word.
  if (slots === 3 && !c) c = otherFrom(rng, extraWords, [a, b]) ?? b
  return {
    primary: a,
    secondary: b,
    tertiary: slots === 3 ? c : undefined,
    sourceId: 'fixed',
    categoryId: 'fixed',
    label: pair.label ?? 'Chosen pair',
    relation: pair.relation ?? 'close',
    key: pairKey(a, b),
  }
}

/** The same featured pair for everyone on a given date. */
export function wordOfTheDay(sources: WordSource[], date: Date, rngFor: (seed: number) => Rng): WordDraw | null {
  if (!sources.length) return null
  const stamp = `${date.getFullYear()}-${date.getMonth() + 1}-${date.getDate()}`
  let seed = 0
  for (let i = 0; i < stamp.length; i++) seed = (seed * 31 + stamp.charCodeAt(i)) >>> 0
  const rng = rngFor(seed)
  const curated = sources.flatMap((s) => s.pairs.filter((p) => p.rel !== 'chaotic').map((p) => ({ s, p })))
  if (curated.length) {
    const { s, p } = curated[randInt(rng, curated.length)]
    return { primary: p.a, secondary: p.b, sourceId: s.id, categoryId: s.categoryId, label: s.name, relation: p.rel, key: pairKey(p.a, p.b) }
  }
  return drawWords(sources, { difficulty: 'medium', slots: 2 }, rng)
}
