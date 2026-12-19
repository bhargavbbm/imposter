import type { LibraryCategory, LibrarySubcategory } from './dsl'
import type { WordSource } from '../../engine/words'

export type { LibraryCategory, LibrarySubcategory, LibraryTag } from './dsl'

/** Category metadata is tiny and always available; word data is loaded on demand. */
export interface CategoryMeta {
  id: string
  name: string
  emoji: string
  description: string
  load: () => Promise<{ default: LibraryCategory }>
}

export const CATEGORY_META: CategoryMeta[] = [
  { id: 'ent', name: 'Entertainment', emoji: '🎬', description: 'Films, shows, stars, music and games', load: () => import('./entertainment') },
  { id: 'desi', name: 'Desi culture', emoji: '🪔', description: 'Festivals, traditions, places and everyday life', load: () => import('./desi') },
  { id: 'mithila', name: 'Mithila', emoji: '🐟', description: 'Maithili festivals, food, weddings, art and places', load: () => import('./mithila') },
  { id: 'food', name: 'Food & drinks', emoji: '🍛', description: 'From momo and phuchka to sushi and tiramisu', load: () => import('./food') },
  { id: 'life', name: 'Everyday', emoji: '🌍', description: 'Animals, places, jobs, things, science and sport', load: () => import('./everyday') },
  { id: 'know', name: 'Knowledge', emoji: '📚', description: 'Geography, history, books, myths and music', load: () => import('./knowledge') },
  { id: 'fun', name: 'Fun & internet', emoji: '😂', description: 'Memes, slang, gaming, odd objects and wordplay', load: () => import('./fun') },
]

const cache = new Map<string, LibraryCategory>()
const pending = new Map<string, Promise<LibraryCategory>>()

export function loadCategory(id: string): Promise<LibraryCategory> {
  const hit = cache.get(id)
  if (hit) return Promise.resolve(hit)
  let p = pending.get(id)
  if (!p) {
    const meta = CATEGORY_META.find((m) => m.id === id)
    if (!meta) return Promise.reject(new Error(`Unknown category ${id}`))
    p = meta.load().then((m) => {
      cache.set(id, m.default)
      pending.delete(id)
      return m.default
    })
    pending.set(id, p)
  }
  return p
}

export async function loadAllCategories(): Promise<LibraryCategory[]> {
  return Promise.all(CATEGORY_META.map((m) => loadCategory(m.id)))
}

export function loadedCategories(): LibraryCategory[] {
  return CATEGORY_META.map((m) => cache.get(m.id)).filter(Boolean) as LibraryCategory[]
}

export function categoryIdOf(subId: string): string {
  return subId.split('.')[0]
}

export function findSubcategory(subId: string): LibrarySubcategory | undefined {
  return cache.get(categoryIdOf(subId))?.subcategories.find((s) => s.id === subId)
}

export function allSources(): WordSource[] {
  return loadedCategories().flatMap((c) => c.subcategories.map((s) => s.source))
}
