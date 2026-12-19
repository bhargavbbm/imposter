import type { Relation } from '../engine/types'
import { RELATIONS, normalizeWord } from '../engine/words'
import type { Collection, CustomPair, FavouritePair, Group, Player, StoredData } from './models'
import type { RoleDef } from '../engine/types'
import { uid } from '../engine/rng'

export const EXPORT_VERSION = 1

export interface ExportFile {
  app: 'imposter'
  version: number
  exportedAt: string
  collections: Collection[]
  pairs: CustomPair[]
  favourites: FavouritePair[]
  groups?: Group[]
  players?: Player[]
  customRoles?: RoleDef[]
}

export function buildExport(data: StoredData, opts: { includeGroups: boolean; collectionIds?: string[] }): ExportFile {
  const pick = opts.collectionIds ? new Set(opts.collectionIds) : null
  const collections = pick ? data.collections.filter((c) => pick.has(c.id) || (c.parentId && pick.has(c.parentId))) : data.collections
  const colIds = new Set(collections.map((c) => c.id))
  return {
    app: 'imposter',
    version: EXPORT_VERSION,
    exportedAt: new Date().toISOString(),
    collections,
    pairs: pick ? data.pairs.filter((p) => p.collectionId && colIds.has(p.collectionId)) : data.pairs,
    favourites: pick ? [] : data.favourites,
    ...(opts.includeGroups ? { groups: data.groups, players: data.players, customRoles: data.customRoles } : {}),
  }
}

const isObj = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v)
const str = (v: unknown, max = 120) => (typeof v === 'string' ? v.trim().slice(0, max) : '')
const RELATION_IDS = new Set(RELATIONS.map((r) => r.id))

export interface ImportResult {
  data: Pick<StoredData, 'collections' | 'pairs' | 'favourites' | 'groups' | 'players' | 'customRoles'>
  added: { collections: number; pairs: number; favourites: number; groups: number; players: number; roles: number }
}

/** Validate an export file and merge it into existing data. Newer edits win on id clashes. */
export function mergeImport(raw: string, current: StoredData): ImportResult {
  let parsed: unknown
  try {
    parsed = JSON.parse(raw)
  } catch {
    throw new Error('That file is not valid JSON. Choose a file exported from Imposter.')
  }
  if (!isObj(parsed) || parsed.app !== 'imposter') throw new Error('That file was not exported from Imposter.')
  if (typeof parsed.version !== 'number' || parsed.version > EXPORT_VERSION)
    throw new Error('That file comes from a newer version of Imposter. Update the app and try again.')

  const now = Date.now()
  const collections = arr(parsed.collections)
    .filter(isObj)
    .map<Collection>((c) => ({
      id: str(c.id, 40) || uid(),
      name: str(c.name) || 'Imported',
      emoji: str(c.emoji, 8) || '📁',
      parentId: str(c.parentId, 40) || null,
      words: dedupe(arr(c.words).map((w) => str(w)).filter(Boolean)),
      description: str(c.description, 300),
      createdAt: num(c.createdAt, now),
      updatedAt: num(c.updatedAt, now),
      ...(/^[a-z]+\.[a-z0-9-]+$/.test(str(c.builtInId, 80)) && !c.parentId ? { builtInId: str(c.builtInId, 80) } : {}),
    }))
  const pairs = arr(parsed.pairs)
    .filter(isObj)
    .map<CustomPair>((p) => ({
      id: str(p.id, 40) || uid(),
      a: str(p.a),
      b: str(p.b),
      c: str(p.c) || undefined,
      collectionId: str(p.collectionId, 40) || null,
      relation: RELATION_IDS.has(p.relation as Relation) ? (p.relation as Relation) : 'close',
      direction: p.direction === 'fixed' ? 'fixed' : 'random',
      favourite: p.favourite === true,
      createdAt: num(p.createdAt, now),
      updatedAt: num(p.updatedAt, now),
    }))
    .filter((p) => p.a && p.b && normalizeWord(p.a) !== normalizeWord(p.b))
  const favourites = arr(parsed.favourites)
    .filter(isObj)
    .map<FavouritePair>((f) => ({ key: str(f.key, 200), a: str(f.a), b: str(f.b), sourceId: str(f.sourceId, 60), label: str(f.label), addedAt: num(f.addedAt, now) }))
    .filter((f) => f.key && f.a && f.b)
  const players = arr(parsed.players)
    .filter(isObj)
    .map<Player>((p) => ({ id: str(p.id, 40) || uid(), name: str(p.name, 24), avatar: str(p.avatar, 8) || '🙂', color: str(p.color, 12) || 'teal', createdAt: num(p.createdAt, now) }))
    .filter((p) => p.name)
  const groups = arr(parsed.groups)
    .filter(isObj)
    .map<Group>((g) => ({
      id: str(g.id, 40) || uid(),
      name: str(g.name, 40) || 'Imported group',
      emoji: str(g.emoji, 8) || '🎉',
      playerIds: arr(g.playerIds).map((x) => str(x, 40)).filter(Boolean),
      favouriteCategories: arr(g.favouriteCategories).map((x) => str(x, 80)).filter(Boolean),
      collectionIds: arr(g.collectionIds).map((x) => str(x, 40)).filter(Boolean),
      difficulty: g.difficulty as Group['difficulty'],
      modeId: str(g.modeId, 20) || undefined,
      roleCounts: isObj(g.roleCounts) ? (g.roleCounts as Record<string, number>) : undefined,
      rules: isObj(g.rules) ? (g.rules as unknown as Group['rules']) : undefined,
      createdAt: num(g.createdAt, now),
      lastPlayedAt: typeof g.lastPlayedAt === 'number' ? g.lastPlayedAt : undefined,
    }))
  const customRoles = arr(parsed.customRoles)
    .filter(isObj)
    .map<RoleDef>((r) => ({
      id: str(r.id, 40) || uid(),
      name: str(r.name, 24) || 'Custom role',
      emoji: str(r.emoji, 8) || '⭐',
      color: str(r.color, 12) || 'amber',
      team: r.team === 'civilians' || r.team === 'solo' ? r.team : 'imposters',
      word: (['primary', 'secondary', 'tertiary', 'none'] as const).includes(r.word as never) ? (r.word as RoleDef['word']) : 'secondary',
      knowsRole: r.knowsRole !== false,
      canGuessWord: r.canGuessWord === true,
      winsWhenVotedOut: r.winsWhenVotedOut === true,
      description: str(r.description, 200),
    }))

  const added = { collections: 0, pairs: 0, favourites: 0, groups: 0, players: 0, roles: 0 }
  const mergeBy = <T extends { id: string }>(cur: T[], inc: T[], key: keyof typeof added, newer?: (a: T, b: T) => boolean): T[] => {
    const map = new Map(cur.map((x) => [x.id, x]))
    for (const x of inc) {
      const old = map.get(x.id)
      if (!old) added[key]++
      if (!old || !newer || newer(x, old)) map.set(x.id, x)
    }
    return [...map.values()]
  }
  const updated = (a: { updatedAt: number }, b: { updatedAt: number }) => a.updatedAt >= b.updatedAt
  const favMap = new Map(current.favourites.map((f) => [f.key, f]))
  for (const f of favourites) if (!favMap.has(f.key)) (favMap.set(f.key, f), added.favourites++)

  return {
    data: {
      collections: mergeBy(current.collections, collections, 'collections', updated),
      pairs: mergeBy(current.pairs, pairs, 'pairs', updated),
      favourites: [...favMap.values()],
      players: mergeBy(current.players, players, 'players'),
      groups: mergeBy(current.groups, groups, 'groups'),
      customRoles: mergeBy(current.customRoles, customRoles, 'roles'),
    },
    added,
  }
}

function arr(v: unknown): unknown[] {
  return Array.isArray(v) ? v : []
}
function num(v: unknown, d: number) {
  return typeof v === 'number' && Number.isFinite(v) ? v : d
}
function dedupe(words: string[]): string[] {
  const seen = new Set<string>()
  return words.filter((w) => {
    const k = normalizeWord(w)
    if (!k || seen.has(k)) return false
    seen.add(k)
    return true
  })
}

const REL_ALIASES: Record<string, Relation> = {
  x: 'extreme', extreme: 'extreme', twin: 'extreme',
  c: 'close', close: 'close',
  m: 'moderate', moderate: 'moderate',
  l: 'loose', loose: 'loose',
  t: 'tricky', tricky: 'tricky',
  f: 'funny', funny: 'funny',
  h: 'challenging', hard: 'challenging', challenging: 'challenging',
  z: 'chaotic', chaos: 'chaotic', chaotic: 'chaotic',
}

/**
 * Bulk pair import from plain text, one pair per line:
 *   Tea, Coffee
 *   Tea | Coffee | tricky
 *   Shah Rukh Khan vs Salman Khan
 *   Tea = Coffee = Chai
 */
export function parseBulkPairs(text: string): { pairs: { a: string; b: string; c?: string; relation: Relation }[]; skipped: string[] } {
  const pairs: { a: string; b: string; c?: string; relation: Relation }[] = []
  const skipped: string[] = []
  for (const raw of text.split(/\r?\n/)) {
    const line = raw.trim()
    if (!line || line.startsWith('#')) continue
    const parts = line
      .split(/\s*(?:\||=|↔|<->|\t|,|;|\bvs\.?\b)\s*/i)
      .map((x) => x.trim())
      .filter(Boolean)
    let relation: Relation = 'close'
    const last = parts[parts.length - 1]?.toLowerCase()
    if (parts.length >= 3 && last && REL_ALIASES[last]) {
      relation = REL_ALIASES[last]
      parts.pop()
    }
    const [a, b, c] = parts
    if (!a || !b || normalizeWord(a) === normalizeWord(b)) {
      skipped.push(line)
      continue
    }
    pairs.push({ a, b, c, relation })
  }
  return { pairs, skipped }
}

/** Words from a paste: one per line, or comma separated. */
export function parseBulkWords(text: string): string[] {
  return dedupe(
    text
      .split(/[\n,;]/)
      .map((w) => w.trim())
      .filter(Boolean)
      .map((w) => w.slice(0, 80)),
  )
}
