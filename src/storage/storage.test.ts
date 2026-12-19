import 'fake-indexeddb/auto'
import { describe, expect, it } from 'vitest'
import { openDatabase } from './db'
import { buildExport, mergeImport, parseBulkPairs, parseBulkWords } from './importExport'
import { DEFAULT_SETTINGS, type StoredData } from './models'
import { avoidSet, emptyProfile, preferredDifficulty, recordPlay, sourceWeights, topSources } from '../personalization/engine'
import { builtInExtensions, customSources, favouritesSource, resolveSources } from '../state/sources'
import type { Collection, CustomPair } from './models'

const empty: StoredData = {
  players: [], groups: [], collections: [], pairs: [], games: [], favourites: [], customRoles: [], usage: {}, settings: DEFAULT_SETTINGS,
}

describe('IndexedDB storage', () => {
  it('round-trips records and key-value entries', async () => {
    const db = await openDatabase()
    expect(db.persistent).toBe(true)
    await db.put('players', { id: 'a', name: 'Aarav' })
    await db.put('kv', { theme: 'dark' }, 'settings')
    expect(await db.getAll('players')).toEqual([{ id: 'a', name: 'Aarav' }])
    expect(await db.get('kv', 'settings')).toEqual({ theme: 'dark' })
    await db.delete('players', 'a')
    expect(await db.getAll('players')).toEqual([])
  })
})

describe('import and export', () => {
  const data: StoredData = {
    ...empty,
    collections: [{ id: 'c1', name: 'Our professors', emoji: '👨‍🏫', parentId: null, words: ['Sharma Sir', 'Gupta Madam', 'Rao Sir'], description: '', createdAt: 1, updatedAt: 1 }],
    pairs: [{ id: 'p1', a: 'Canteen samosa', b: 'Hostel maggi', collectionId: 'c1', relation: 'funny', direction: 'random', favourite: true, createdAt: 1, updatedAt: 1 }],
  }

  it('exports and re-imports into an empty device', () => {
    const json = JSON.stringify(buildExport(data, { includeGroups: true }))
    const res = mergeImport(json, empty)
    expect(res.data.collections).toHaveLength(1)
    expect(res.data.pairs[0].relation).toBe('funny')
    expect(res.added.collections).toBe(1)
    expect(res.added.pairs).toBe(1)
  })

  it('does not duplicate on a second import and keeps newer edits', () => {
    const newer = { ...data, collections: [{ ...data.collections[0], name: 'Profs', updatedAt: 5 }] }
    const res = mergeImport(JSON.stringify(buildExport(newer, { includeGroups: false })), data)
    expect(res.data.collections).toHaveLength(1)
    expect(res.data.collections[0].name).toBe('Profs')
    expect(res.added.collections).toBe(0)
  })

  it('rejects files that are not Imposter exports', () => {
    expect(() => mergeImport('{"hello":1}', empty)).toThrow(/not exported/)
    expect(() => mergeImport('nope', empty)).toThrow(/not valid JSON/)
  })

  it('parses bulk pair text in several formats', () => {
    const { pairs, skipped } = parseBulkPairs(`
      Tea, Coffee
      Shah Rukh Khan vs Salman Khan
      Pizza | Burger | funny
      Diwali = Holi = Tihar
      # a comment
      Lonely
      Same, same
    `)
    expect(pairs.map((p) => [p.a, p.b])).toEqual([
      ['Tea', 'Coffee'],
      ['Shah Rukh Khan', 'Salman Khan'],
      ['Pizza', 'Burger'],
      ['Diwali', 'Holi'],
    ])
    expect(pairs[2].relation).toBe('funny')
    expect(pairs[3].c).toBe('Tihar')
    expect(skipped).toEqual(['Lonely', 'Same, same'])
  })

  it('parses bulk words and removes duplicates', () => {
    expect(parseBulkWords('Rahul, Priya\nrahul\n  Sharma Sir  ')).toEqual(['Rahul', 'Priya', 'Sharma Sir'])
  })

  it('turns collections into playable word sources', () => {
    const [src] = customSources(data.collections, data.pairs)
    expect(src.id).toBe('c:c1')
    expect(src.clusters[0].words).toHaveLength(3)
    expect(src.pairs[0]).toMatchObject({ a: 'Canteen samosa', rel: 'funny' })
  })
})

describe('words added to built-in categories', () => {
  const now = 1
  const col = (id: string, words: string[], extra: Partial<Collection> = {}): Collection => ({ id, name: id, emoji: '🍵', parentId: null, words, description: '', createdAt: now, updatedAt: now, ...extra })
  const pair = (id: string, a: string, b: string, collectionId: string): CustomPair => ({ id, a, b, collectionId, relation: 'extreme', direction: 'random', favourite: false, createdAt: now, updatedAt: now })
  const collections = [
    col('mine', ['Tongba', 'Chhyang'], { builtInId: 'food.drinks' }),
    col('mine-sub', ['Raksi', 'Aila'], { parentId: 'mine' }),
    col('jokes', ['Canteen', 'Hostel']),
    col('bad', ['X', 'Y'], { builtInId: 'not-a-category' }),
  ]
  const pairs = [pair('p1', 'Sel roti', 'Malpua', 'mine-sub'), pair('p2', 'Hostel maggi', 'Canteen maggi', 'jokes')]

  it('keeps additions out of the custom category list', () => {
    expect(customSources(collections, pairs).map((s) => s.id).sort()).toEqual(['c:bad', 'c:jokes'])
  })

  it('groups additions, with their subcategories and pairs, by built-in category', () => {
    const ext = builtInExtensions(collections, pairs)
    expect([...ext.keys()]).toEqual(['food.drinks'])
    expect(ext.get('food.drinks')!.clusters.map((c) => c.words)).toEqual([
      ['Tongba', 'Chhyang'],
      ['Raksi', 'Aila'],
    ])
    expect(ext.get('food.drinks')!.pairs).toMatchObject([{ a: 'Sel roti', b: 'Malpua', rel: 'extreme' }])
  })

  it('deals additions as part of the built-in category', async () => {
    const ext = builtInExtensions(collections, pairs)
    const { selected } = await resolveSources(['food.drinks'], customSources(collections, pairs), favouritesSource([], []), { familyFriendly: false }, ext)
    expect(selected).toHaveLength(1)
    expect(selected[0].id).toBe('food.drinks')
    const words = selected[0].clusters.flatMap((c) => c.words)
    expect(words).toContain('Tongba')
    expect(words).toContain('Aila')
    expect(words).toContain('Chai')
    expect(selected[0].pairs.some((p) => p.a === 'Sel roti')).toBe(true)
  })

  it('keeps the link in backups, only on top-level collections with a valid id', () => {
    const file = JSON.stringify(buildExport({ ...empty, collections, pairs }, { includeGroups: false }))
    const merged = mergeImport(file, empty).data.collections
    expect(merged.find((c) => c.id === 'mine')?.builtInId).toBe('food.drinks')
    expect(merged.find((c) => c.id === 'bad')?.builtInId).toBeUndefined()
    const forged = JSON.stringify({ app: 'imposter', version: 1, collections: [{ ...col('sub', ['a']), parentId: 'x', builtInId: 'food.drinks' }] })
    expect(mergeImport(forged, empty).data.collections[0].builtInId).toBeUndefined()
  })
})

describe('personalization', () => {
  it('learns favourite categories with decay', () => {
    let p = emptyProfile('g')
    for (let i = 0; i < 5; i++) p = recordPlay(p, { sourceId: 'food.drinks', difficulty: 'hard', modeId: 'classic', words: ['Tea', 'Coffee'] })
    p = recordPlay(p, { sourceId: 'life.animals', difficulty: 'easy', modeId: 'classic', words: ['Lion', 'Tiger'] })
    expect(topSources(p, 1)).toEqual(['food.drinks'])
    expect(preferredDifficulty(p)).toBe('hard')
    expect(p.recentWords.slice(0, 2)).toEqual(['lion', 'tiger'])
  })

  it('weights familiar sources up but never to zero, and strength 0 is neutral', () => {
    let p = emptyProfile('g')
    p = recordPlay(p, { sourceId: 'a', difficulty: 'medium', modeId: 'classic', words: [] })
    const w = sourceWeights(p, ['a', 'b'], new Set(['b']), 1)
    expect(w.a).toBeGreaterThan(1)
    expect(w.b).toBeGreaterThan(1)
    expect(sourceWeights(p, ['a', 'b'], new Set(), 0)).toEqual({ a: 1, b: 1 })
  })

  it('builds an avoid set from the recent window', () => {
    let p = emptyProfile('g')
    p = recordPlay(p, { sourceId: 'a', difficulty: 'medium', modeId: 'classic', words: ['Tea', 'Coffee'] })
    p = recordPlay(p, { sourceId: 'a', difficulty: 'medium', modeId: 'classic', words: ['Lion', 'Tiger'] })
    expect([...avoidSet([p], 2)]).toEqual(['lion', 'tiger'])
    expect(avoidSet([p], 10).has('tea')).toBe(true)
  })
})
