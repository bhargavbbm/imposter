import { create } from 'zustand'
import { checkForUpdate, type UpdateResult } from '../lib/updates'
import { installedVersion } from '../lib/version'

/** Checks started by the app itself: at most this often. "Check now" in About always asks. */
const STARTUP_INTERVAL = 12 * 60 * 60 * 1000
const ABOUT_INTERVAL = 60 * 60 * 1000

// Kept in localStorage, not IndexedDB, so the update check never touches the game database.
const KEY = 'imposter.updates.v1'

interface Saved {
  checkedAt: number | null
  result: UpdateResult | null
  dismissed: string | null
}

function load(): Saved {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) ?? 'null') as Partial<Saved> | null
    if (raw && typeof raw === 'object') {
      return {
        checkedAt: typeof raw.checkedAt === 'number' ? raw.checkedAt : null,
        result: raw.result && typeof raw.result === 'object' && typeof raw.result.kind === 'string' ? raw.result : null,
        dismissed: typeof raw.dismissed === 'string' ? raw.dismissed : null,
      }
    }
  } catch {
    /* storage unavailable or damaged: start fresh */
  }
  return { checkedAt: null, result: null, dismissed: null }
}

function save(s: Saved) {
  try {
    localStorage.setItem(KEY, JSON.stringify({ checkedAt: s.checkedAt, result: s.result, dismissed: s.dismissed }))
  } catch {
    /* not fatal: the next check asks again */
  }
}

export type CheckReason = 'startup' | 'about' | 'manual'

interface UpdateState extends Saved {
  checking: boolean
  check(reason: CheckReason): Promise<void>
  dismiss(version: string): void
}

export const useUpdates = create<UpdateState>((set, get) => ({
  ...load(),
  checking: false,

  async check(reason) {
    if (__SINGLE_FILE__ || get().checking) return
    const { version } = await installedVersion()
    const s = get()
    const now = Date.now()
    // A saved answer about another installed version (the app was updated since) says nothing about this one.
    const fresh = s.result?.current === version
    if (!fresh && s.result) set({ result: null, checkedAt: null })
    if (fresh && s.result?.kind === 'error' && s.result.error === 'rate-limited' && s.result.retryAt && now < s.result.retryAt) return
    const interval = reason === 'startup' ? STARTUP_INTERVAL : reason === 'about' ? ABOUT_INTERVAL : 0
    if (fresh && s.checkedAt && now - s.checkedAt < interval) return

    set({ checking: true })
    const result = await checkForUpdate({ current: version })
    // Being offline asked nothing of GitHub, so it doesn't count as a check.
    const checkedAt = result.kind === 'error' && result.error === 'offline' ? get().checkedAt : Date.now()
    set({ checking: false, result, checkedAt })
    save(get())
  },

  dismiss(version) {
    set({ dismissed: version })
    save(get())
  },
}))
