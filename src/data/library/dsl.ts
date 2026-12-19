import type { Relation } from '../../engine/types'
import type { WordCluster, SourcePair, WordSource } from '../../engine/words'

/**
 * Compact authoring format for the built-in library.
 *
 * clusters: groups separated by `;` or new lines, words separated by `,`.
 *   A group starting with `!` is "extremely similar" (Tea, Chai), otherwise "closely related".
 *   Words in different groups of the same subcategory pair as "moderately related".
 *
 * pairs: `A = B : code` separated by `;` or new lines. Optional third word: `A = B = C : code`.
 *   codes: x extreme, c close, m moderate, l loose, t tricky, f funny, h challenging, z chaotic
 *
 * Strings parse in well under a millisecond per subcategory, and keep the bundle small.
 */

export type LibraryTag = 'kids' | 'adult' | 'hard' | 'india' | 'nepal' | 'bengal' | 'global'

export interface LibrarySubcategory {
  id: string
  name: string
  emoji: string
  tags: LibraryTag[]
  source: WordSource
}

export interface LibraryCategory {
  id: string
  name: string
  emoji: string
  description: string
  subcategories: LibrarySubcategory[]
}

const CODES: Record<string, Relation> = {
  x: 'extreme',
  c: 'close',
  m: 'moderate',
  l: 'loose',
  t: 'tricky',
  f: 'funny',
  h: 'challenging',
  z: 'chaotic',
}

const split = (s: string) =>
  s
    .split(/[;\n]/)
    .map((x) => x.trim())
    .filter(Boolean)

export function parseClusters(text: string): WordCluster[] {
  return split(text).map((group) => {
    const extreme = group.startsWith('!')
    const words = (extreme ? group.slice(1) : group)
      .split(',')
      .map((w) => w.trim())
      .filter(Boolean)
    return { words, rel: extreme ? 'extreme' : 'close' }
  })
}

export function parsePairs(text: string): SourcePair[] {
  return split(text).map((line) => {
    const m = line.match(/^(.*?)\s*:\s*([xcmlthfz])$/)
    const body = m ? m[1] : line
    const rel = m ? CODES[m[2]] : 'close'
    const [a, b, c] = body.split('=').map((w) => w.trim())
    return c ? { a, b, c, rel } : { a, b, rel }
  })
}

export function sub(
  categoryId: string,
  slug: string,
  name: string,
  emoji: string,
  clusters: string,
  pairs = '',
  tags: LibraryTag[] = [],
): LibrarySubcategory {
  const id = `${categoryId}.${slug}`
  return {
    id,
    name,
    emoji,
    tags,
    source: { id, categoryId, name, clusters: parseClusters(clusters), pairs: parsePairs(pairs) },
  }
}

export function category(
  id: string,
  name: string,
  emoji: string,
  description: string,
  subs: (s: typeof sub extends (c: string, ...rest: infer R) => infer T ? (...args: R) => T : never) => LibrarySubcategory[],
): LibraryCategory {
  return { id, name, emoji, description, subcategories: subs((...args) => sub(id, ...args)) }
}
