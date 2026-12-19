import type { WordSource } from '../engine/words'
import type { Collection, CustomPair, FavouritePair } from '../storage/models'
import { CATEGORY_META, findSubcategory, loadCategory, categoryIdOf, loadAllCategories, allSources } from '../data/library'

export const FAVOURITES_ID = 'fav'
export const UNSORTED_ID = 'c:unsorted'

/** Top-level ancestor of a collection. */
export function rootOf(collections: Collection[], id: string): Collection | undefined {
  let c = collections.find((x) => x.id === id)
  const seen = new Set<string>()
  while (c?.parentId && !seen.has(c.id)) {
    seen.add(c.id)
    c = collections.find((x) => x.id === c!.parentId)
  }
  return c
}

/** The built-in subcategory a collection adds its words to (through its top-level collection), if any. */
export function extendsBuiltIn(collections: Collection[], id: string): string | undefined {
  const b = rootOf(collections, id)?.builtInId
  return b && isBuiltInId(b) ? b : undefined
}

const toSourcePair = (p: CustomPair) => ({ a: p.a, b: p.b, c: p.c, rel: p.relation, fixed: p.direction === 'fixed' })

/**
 * Each custom collection becomes a word source; its words form one close-knit cluster.
 * Collections that add to a built-in category are left out here: their words join that category instead.
 */
export function customSources(collections: Collection[], pairs: CustomPair[]): WordSource[] {
  const out: WordSource[] = collections.filter((col) => !extendsBuiltIn(collections, col.id)).map((col) => ({
    id: `c:${col.id}`,
    categoryId: `c:${rootOf(collections, col.id)?.id ?? col.id}`,
    name: col.name,
    clusters: col.words.length ? [{ words: [...col.words], rel: 'close' as const }] : [],
    pairs: pairs.filter((p) => p.collectionId === col.id).map(toSourcePair),
  }))
  const unsorted = pairs.filter((p) => !p.collectionId || !collections.some((c) => c.id === p.collectionId))
  if (unsorted.length) {
    out.push({
      id: UNSORTED_ID,
      categoryId: UNSORTED_ID,
      name: 'My pairs',
      clusters: [],
      pairs: unsorted.map((p) => ({ a: p.a, b: p.b, c: p.c, rel: p.relation, fixed: p.direction === 'fixed' })),
    })
  }
  return out
}

export type Extensions = Map<string, Pick<WordSource, 'clusters' | 'pairs'>>

/** Words and pairs the player added to built-in categories, by built-in subcategory id. */
export function builtInExtensions(collections: Collection[], pairs: CustomPair[]): Extensions {
  const out: Extensions = new Map()
  for (const col of collections) {
    const target = extendsBuiltIn(collections, col.id)
    if (!target) continue
    const ext = out.get(target) ?? { clusters: [], pairs: [] }
    if (col.words.length) ext.clusters.push({ words: [...col.words], rel: 'close' })
    ext.pairs.push(...pairs.filter((p) => p.collectionId === col.id).map(toSourcePair))
    out.set(target, ext)
  }
  return out
}

/** A built-in source with the player's additions merged in. */
export function withExtensions(src: WordSource, ext?: Pick<WordSource, 'clusters' | 'pairs'>): WordSource {
  if (!ext || (!ext.clusters.length && !ext.pairs.length)) return src
  return { ...src, clusters: [...src.clusters, ...ext.clusters], pairs: [...src.pairs, ...ext.pairs] }
}

export function favouritesSource(favs: FavouritePair[], pairs: CustomPair[]): WordSource {
  return {
    id: FAVOURITES_ID,
    categoryId: FAVOURITES_ID,
    name: 'Favourites',
    clusters: [],
    pairs: [
      ...favs.map((f) => ({ a: f.a, b: f.b, rel: 'close' as const })),
      ...pairs.filter((p) => p.favourite).map((p) => ({ a: p.a, b: p.b, c: p.c, rel: p.relation, fixed: p.direction === 'fixed' })),
    ],
  }
}

export function isBuiltInId(id: string): boolean {
  return CATEGORY_META.some((m) => id.startsWith(`${m.id}.`))
}

/** Load whatever library chunks the selection needs, then return the matching sources. */
export async function resolveSources(
  ids: string[],
  custom: WordSource[],
  favourites: WordSource,
  opts: { familyFriendly: boolean; everything?: boolean },
  extensions: Extensions = new Map(),
): Promise<{ selected: WordSource[]; universe: WordSource[] }> {
  const builtinCats = new Set(ids.filter(isBuiltInId).map(categoryIdOf))
  if (opts.everything) await loadAllCategories()
  else await Promise.all([...builtinCats].map((c) => loadCategory(c)))
  const allowed = (id: string) => !opts.familyFriendly || !findSubcategory(id)?.tags.includes('adult')
  const selected: WordSource[] = []
  for (const id of ids) {
    if (id === FAVOURITES_ID) {
      if (favourites.pairs.length) selected.push(favourites)
    } else if (id.startsWith('c:')) {
      const s = custom.find((x) => x.id === id)
      if (s) selected.push(s)
    } else {
      const sub = findSubcategory(id)
      if (sub && allowed(id)) selected.push(withExtensions(sub.source, extensions.get(id)))
    }
  }
  const universe = opts.everything ? [...allSources().filter((s) => allowed(s.id)).map((s) => withExtensions(s, extensions.get(s.id))), ...custom] : selected
  return { selected, universe }
}
