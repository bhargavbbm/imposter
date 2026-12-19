/**
 * Minimal promise wrapper over IndexedDB (no dependency).
 * Falls back to an in-memory store when IndexedDB is unavailable (private mode,
 * some embedded pages), so the game always works; data just won't persist there.
 */
export type StoreName = 'kv' | 'players' | 'groups' | 'collections' | 'pairs' | 'games'

const STORES: StoreName[] = ['kv', 'players', 'groups', 'collections', 'pairs', 'games']
const DB_NAME = 'imposter'
const DB_VERSION = 1

export interface Backend {
  readonly persistent: boolean
  getAll<T>(store: StoreName): Promise<T[]>
  get<T>(store: StoreName, key: string): Promise<T | undefined>
  put<T extends object>(store: StoreName, value: T, key?: string): Promise<void>
  delete(store: StoreName, key: string): Promise<void>
  clear(store: StoreName): Promise<void>
}

function req<T>(r: IDBRequest<T>): Promise<T> {
  return new Promise((resolve, reject) => {
    r.onsuccess = () => resolve(r.result)
    r.onerror = () => reject(r.error)
  })
}

class IdbBackend implements Backend {
  readonly persistent = true
  constructor(private db: IDBDatabase) {}
  private store(name: StoreName, mode: IDBTransactionMode) {
    return this.db.transaction(name, mode).objectStore(name)
  }
  getAll<T>(store: StoreName) {
    return req(this.store(store, 'readonly').getAll()) as Promise<T[]>
  }
  get<T>(store: StoreName, key: string) {
    return req(this.store(store, 'readonly').get(key)) as Promise<T | undefined>
  }
  async put<T extends object>(store: StoreName, value: T, key?: string) {
    const s = this.store(store, 'readwrite')
    // Values pass through structuredClone so React state proxies never reach IDB.
    await req(store === 'kv' ? s.put(structuredClone(value), key) : s.put(structuredClone(value)))
  }
  async delete(store: StoreName, key: string) {
    await req(this.store(store, 'readwrite').delete(key))
  }
  async clear(store: StoreName) {
    await req(this.store(store, 'readwrite').clear())
  }
}

export class MemoryBackend implements Backend {
  readonly persistent = false
  private data = new Map<StoreName, Map<string, unknown>>(STORES.map((s) => [s, new Map()]))
  async getAll<T>(store: StoreName) {
    return [...this.data.get(store)!.values()].map((v) => structuredClone(v)) as T[]
  }
  async get<T>(store: StoreName, key: string) {
    const v = this.data.get(store)!.get(key)
    return (v === undefined ? undefined : structuredClone(v)) as T | undefined
  }
  async put<T extends object>(store: StoreName, value: T, key?: string) {
    const k = store === 'kv' ? key! : (value as { id: string }).id
    this.data.get(store)!.set(k, structuredClone(value))
  }
  async delete(store: StoreName, key: string) {
    this.data.get(store)!.delete(key)
  }
  async clear(store: StoreName) {
    this.data.get(store)!.clear()
  }
}

export async function openDatabase(): Promise<Backend> {
  try {
    if (typeof indexedDB === 'undefined') throw new Error('no indexedDB')
    const open = indexedDB.open(DB_NAME, DB_VERSION)
    open.onupgradeneeded = () => {
      const db = open.result
      for (const s of STORES) {
        if (db.objectStoreNames.contains(s)) continue
        if (s === 'kv') db.createObjectStore(s)
        else db.createObjectStore(s, { keyPath: 'id' })
      }
    }
    const db = await Promise.race([
      req(open),
      new Promise<never>((_, reject) => setTimeout(() => reject(new Error('indexedDB timeout')), 2500)),
    ])
    return new IdbBackend(db)
  } catch {
    return new MemoryBackend()
  }
}
