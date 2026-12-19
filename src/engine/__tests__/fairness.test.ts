import { describe, expect, it } from 'vitest'
import {
  CIVILIAN,
  IMPOSTER,
  MR_WHITE,
  UNDERCOVER,
  allowedRelations,
  createGame,
  dealRoles,
  drawWords,
  effectiveRoles,
  makeConfig,
  normalizeWord,
  oddWordIsBlind,
  pairKey,
  seededRng,
  slotsNeeded,
  type PlayerRef,
  type WordDraw,
  type WordSource,
} from '..'
import { recentSpecialRoles } from '../../state/store'
import type { GameRecord } from '../../storage/models'

const players = (n: number): PlayerRef[] => Array.from({ length: n }, (_, i) => ({ id: `p${i}`, name: `Player ${i + 1}`, avatar: '🙂' }))

const source: WordSource = {
  id: 'test.drinks',
  categoryId: 'test',
  name: 'Drinks',
  clusters: [
    { words: ['Tea', 'Coffee', 'Hot chocolate', 'Green tea', 'Kadha'], rel: 'close' },
    { words: ['Lassi', 'Chaas'], rel: 'extreme' },
    { words: ['Cola', 'Lemonade', 'Soda'], rel: 'close' },
  ],
  pairs: [
    { a: 'Tea', b: 'Chai', rel: 'extreme' },
    { a: 'Coffee', b: 'Cold coffee', rel: 'close' },
    { a: 'Sprite', b: 'Spirit', rel: 'tricky' },
    { a: 'Milk', b: 'Milkshake', rel: 'funny' },
  ],
}

describe('Undercover words', () => {
  it('uses two words for Undercover alone and three only with an Imposter too', () => {
    const uc = makeConfig(players(6), 'undercover', { categoryIds: ['test.drinks'] })
    const roles = effectiveRoles([], uc.rules)
    expect(uc.roleCounts).toEqual({ [UNDERCOVER]: 1, [MR_WHITE]: 1 })
    expect(slotsNeeded(uc, roles)).toBe(2)
    const mixed = { ...uc, roleCounts: { [UNDERCOVER]: 1, [IMPOSTER]: 1 } }
    expect(slotsNeeded(mixed, effectiveRoles([], mixed.rules))).toBe(3)
  })

  it('gives the undercover the drawn partner word, not another word of its group', () => {
    const uc = makeConfig(players(6), 'undercover', { categoryIds: ['test.drinks'] })
    const draw: WordDraw = { primary: 'Tea', secondary: 'Chai', sourceId: 'test.drinks', categoryId: 'test', label: 'Drinks', relation: 'extreme', key: pairKey('Tea', 'Chai') }
    for (let seed = 1; seed < 30; seed++) {
      const g = createGame(uc, draw, seededRng(seed))
      const undercover = g.players.find((p) => p.roleId === UNDERCOVER)!
      expect(undercover.word).toBe('Chai')
      expect(g.players.filter((p) => p.roleId === CIVILIAN).every((p) => p.word === 'Tea')).toBe(true)
    }
  })

  it('treats Undercover as blind and Classic imposters as aware', () => {
    const uc = makeConfig(players(6), 'undercover')
    expect(oddWordIsBlind(uc, effectiveRoles([], uc.rules))).toBe(true)
    const classic = makeConfig(players(6), 'classic')
    expect(oddWordIsBlind(classic, effectiveRoles([], classic.rules))).toBe(false)
  })

  it('never deals sound-alike, funny or loosely related pairs to blind line-ups', () => {
    expect([...allowedRelations('hard', true)].sort()).toEqual(['close', 'extreme'])
    expect([...allowedRelations('medium', true)]).toEqual(['close'])
    expect([...allowedRelations('easy', true)]).toEqual(['close'])
    const rng = seededRng(7)
    for (let i = 0; i < 500; i++) {
      const d = drawWords([source], { difficulty: 'hard', slots: 2, blind: true }, rng)
      expect(['extreme', 'close']).toContain(d.relation)
      expect(d.key).not.toBe(pairKey('Sprite', 'Spirit'))
    }
  })

  it('prefers hand-picked pairs and near-identical groups on Hard', () => {
    const rng = seededRng(11)
    let handPicked = 0
    const n = 2000
    for (let i = 0; i < n; i++) {
      const d = drawWords([source], { difficulty: 'hard', slots: 2, blind: true }, rng)
      const curated = source.pairs.some((p) => pairKey(p.a, p.b) === d.key)
      const twins = d.relation === 'extreme'
      if (curated || twins) handPicked++
    }
    // 2 curated pairs at weight 8 + one extreme group at 6, against two ordinary groups at 1.5 each.
    expect(handPicked / n).toBeGreaterThan(0.8)
  })

  it('does not pull in a word from another category when a source has nothing close enough', () => {
    // Only a sound-alike pair here: before, Hard fell back to any relation for this source, even other categories.
    const soundAlike: WordSource = { id: 'test.tricky', categoryId: 'test', name: 'Tricky', clusters: [], pairs: [{ a: 'Rock', b: 'Rocket', rel: 'tricky' }] }
    const close: WordSource = { id: 'test.close', categoryId: 'test', name: 'Close', clusters: [{ words: ['Moon', 'Sun'], rel: 'close' }], pairs: [] }
    const rng = seededRng(5)
    for (let i = 0; i < 300; i++) {
      const d = drawWords([soundAlike, close], { difficulty: 'hard', slots: 2, blind: true, universe: [soundAlike, close] }, rng)
      expect([d.primary, d.secondary ?? ''].map(normalizeWord).sort().join('|')).toBe('moon|sun')
    }
  })
})

describe('Spreading special roles', () => {
  it('deals uniformly when nobody had a special role recently', () => {
    const rng = seededRng(21)
    const hits: Record<string, number> = {}
    const n = 30000
    for (let i = 0; i < n; i++) {
      const d = dealRoles(players(6), { [UNDERCOVER]: 1 }, rng)
      for (const [id, role] of Object.entries(d)) if (role === UNDERCOVER) hits[id] = (hits[id] ?? 0) + 1
    }
    for (const id of Object.keys(hits)) expect(hits[id] / n).toBeCloseTo(1 / 6, 1)
  })

  it('makes a repeat less likely, but never impossible', () => {
    const rng = seededRng(22)
    let last = 0
    let twoAgo = 0
    const n = 30000
    for (let i = 0; i < n; i++) {
      const d = dealRoles(players(6), { [UNDERCOVER]: 1, [MR_WHITE]: 1 }, rng, { p0: 1, p1: 2 })
      if (d.p0 !== CIVILIAN) last++
      if (d.p1 !== CIVILIAN) twoAgo++
    }
    // Uniform would be 2/6 ≈ 33% each.
    expect(last / n).toBeGreaterThan(0.05)
    expect(last / n).toBeLessThan(0.15)
    expect(twoAgo / n).toBeGreaterThan(last / n)
    expect(twoAgo / n).toBeLessThan(0.3)
  })

  it('still deals every role exactly once per seat', () => {
    const d = dealRoles(players(10), { [IMPOSTER]: 2, [MR_WHITE]: 1, [UNDERCOVER]: 1 }, seededRng(3), { p0: 1, p1: 1, p2: 2 })
    const counts: Record<string, number> = {}
    for (const r of Object.values(d)) counts[r] = (counts[r] ?? 0) + 1
    expect(counts).toEqual({ [CIVILIAN]: 6, [IMPOSTER]: 2, [MR_WHITE]: 1, [UNDERCOVER]: 1 })
  })

  it('reads the last two games of this sitting', () => {
    const now = 1_000_000_000_000
    const game = (endedAt: number, roles: Record<string, string>): GameRecord =>
      ({ id: String(endedAt), endedAt, players: Object.entries(roles).map(([id, roleId]) => ({ id, roleId })) }) as unknown as GameRecord
    const games = [
      game(now - 10 * 60_000, { a: UNDERCOVER, b: CIVILIAN, c: CIVILIAN }),
      game(now - 30 * 60_000, { a: CIVILIAN, b: MR_WHITE, c: CIVILIAN }),
      game(now - 50 * 60_000, { a: CIVILIAN, b: CIVILIAN, c: UNDERCOVER }),
      game(now - 9 * 60 * 60_000, { a: CIVILIAN, b: CIVILIAN, d: UNDERCOVER }),
    ]
    expect(recentSpecialRoles(games, ['a', 'b', 'c', 'd'], now)).toEqual({ a: 1, b: 2 })
    expect(recentSpecialRoles([], ['a'], now)).toEqual({})
  })
})
