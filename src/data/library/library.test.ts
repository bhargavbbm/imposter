import { describe, expect, it } from 'vitest'
import { CATEGORY_META, loadAllCategories } from '.'
import { countPairs, drawWords, normalizeWord, seededRng, sourceWords, type Difficulty } from '../../engine'

describe('built-in library', async () => {
  const cats = await loadAllCategories()
  const subs = cats.flatMap((c) => c.subcategories)

  it('loads every category', () => {
    expect(cats.map((c) => c.id)).toEqual(CATEGORY_META.map((m) => m.id))
  })

  it('has unique subcategory ids', () => {
    const ids = subs.map((s) => s.id)
    expect(new Set(ids).size).toBe(ids.length)
  })

  it('has no duplicate words inside any cluster set of a subcategory', () => {
    const problems: string[] = []
    for (const s of subs) {
      const seen = new Map<string, number>()
      s.source.clusters.forEach((c, ci) => {
        for (const w of c.words) {
          const k = normalizeWord(w)
          if (!k) problems.push(`${s.id}: empty word`)
          if (seen.has(k)) problems.push(`${s.id}: "${w}" appears in clusters ${seen.get(k)} and ${ci}`)
          seen.set(k, ci)
        }
      })
    }
    expect(problems).toEqual([])
  })

  it('has well-formed curated pairs', () => {
    const problems: string[] = []
    for (const s of subs) {
      for (const p of s.source.pairs) {
        if (!p.a || !p.b) problems.push(`${s.id}: incomplete pair ${p.a}=${p.b}`)
        else if (normalizeWord(p.a) === normalizeWord(p.b)) problems.push(`${s.id}: self pair ${p.a}`)
      }
    }
    expect(problems).toEqual([])
  })

  it('has no duplicate curated pairs in a subcategory', () => {
    const problems: string[] = []
    for (const s of subs) {
      const seen = new Set<string>()
      for (const p of s.source.pairs) {
        const k = [normalizeWord(p.a), normalizeWord(p.b)].sort().join(' | ')
        if (seen.has(k)) problems.push(`${s.id}: ${p.a} = ${p.b}`)
        seen.add(k)
      }
    }
    expect(problems).toEqual([])
  })

  it('has enough close hand-picked pairs for Undercover in every Mithila subcategory', () => {
    for (const s of subs.filter((x) => x.id.startsWith('mithila.'))) {
      const close = s.source.pairs.filter((p) => p.rel === 'close' || p.rel === 'extreme')
      expect(close.length, s.id).toBeGreaterThanOrEqual(12)
    }
  })

  it('has consistent spelling between pairs and clusters (no case-only variants)', () => {
    const problems: string[] = []
    for (const s of subs) {
      const canon = new Map<string, string>()
      for (const c of s.source.clusters) for (const w of c.words) canon.set(normalizeWord(w), w)
      for (const p of s.source.pairs)
        for (const w of [p.a, p.b]) {
          const c = canon.get(normalizeWord(w))
          if (c && c !== w) problems.push(`${s.id}: "${w}" vs "${c}"`)
        }
    }
    expect(problems).toEqual([])
  })

  it('is genuinely large', () => {
    const words = new Set(subs.flatMap((s) => sourceWords(s.source).map(normalizeWord)))
    const pairs = subs.reduce((a, s) => a + countPairs(s.source), 0)
    const curated = subs.reduce((a, s) => a + s.source.pairs.length, 0)
    console.log(`library: ${cats.length} categories, ${subs.length} subcategories, ${words.size} unique words, ${curated} curated pairs, ${pairs} playable pairs`)
    expect(subs.length).toBeGreaterThanOrEqual(90)
    expect(words.size).toBeGreaterThanOrEqual(3500)
    expect(curated).toBeGreaterThanOrEqual(900)
    for (const s of subs) expect(sourceWords(s.source).length, s.id).toBeGreaterThanOrEqual(12)
  })

  it('can draw every difficulty from every subcategory, with three distinct words', () => {
    const all = subs.map((s) => s.source)
    const rng = seededRng(42)
    const diffs: Difficulty[] = ['easy', 'medium', 'hard', 'expert', 'chaos']
    for (const s of subs) {
      for (const d of diffs) {
        const draw = drawWords([s.source], { difficulty: d, slots: 3, universe: all }, rng)
        const set = new Set([draw.primary, draw.secondary, draw.tertiary].map((w) => normalizeWord(w!)))
        expect(set.size, `${s.id} ${d}`).toBe(3)
      }
    }
  })
})
