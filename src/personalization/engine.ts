import type { Difficulty } from '../engine/types'
import { normalizeWord } from '../engine/words'
import type { UsageProfile } from '../storage/models'

/**
 * Lightweight on-device personalization. No model, no network:
 * - exponentially decayed play counts per word source
 * - difficulty and mode histograms
 * - a rolling window of recently used words
 */

export const DECAY = 0.9

export function emptyProfile(key: string): UsageProfile {
  return { key, sourceCounts: {}, difficultyCounts: {}, modeCounts: {}, recentWords: [], games: 0, updatedAt: 0 }
}

export interface PlayedGame {
  sourceId: string
  difficulty: Difficulty
  modeId: string
  words: string[]
}

export function recordPlay(p: UsageProfile, g: PlayedGame, recentCap = 150): UsageProfile {
  const sourceCounts: Record<string, number> = {}
  for (const [k, v] of Object.entries(p.sourceCounts)) {
    const d = v * DECAY
    if (d > 0.05) sourceCounts[k] = d
  }
  sourceCounts[g.sourceId] = (sourceCounts[g.sourceId] ?? 0) + 1
  const difficultyCounts = { ...p.difficultyCounts, [g.difficulty]: (p.difficultyCounts[g.difficulty] ?? 0) + 1 }
  const modeCounts = { ...p.modeCounts, [g.modeId]: (p.modeCounts[g.modeId] ?? 0) + 1 }
  const fresh = g.words.map(normalizeWord).filter(Boolean)
  const recentWords = [...fresh, ...p.recentWords.filter((w) => !fresh.includes(w))].slice(0, recentCap)
  return { ...p, sourceCounts, difficultyCounts, modeCounts, recentWords, games: p.games + 1, updatedAt: Date.now() }
}

/**
 * Selection weight multipliers. strength 0 = uniform; 1 = strongly prefer what the group plays.
 * Favourites always get a boost; nothing drops to zero so variety survives.
 */
export function sourceWeights(
  p: UsageProfile | undefined,
  sourceIds: string[],
  favourites: Set<string>,
  strength: number,
): Record<string, number> {
  const out: Record<string, number> = {}
  const max = p ? Math.max(1, ...sourceIds.map((id) => p.sourceCounts[id] ?? 0)) : 1
  for (const id of sourceIds) {
    const familiarity = p ? (p.sourceCounts[id] ?? 0) / max : 0
    let w = 1 + strength * familiarity
    if (favourites.has(id)) w *= 1 + strength
    out[id] = w
  }
  return out
}

/** Words to avoid: the most recent `window` words of this profile (and the global one). */
export function avoidSet(profiles: (UsageProfile | undefined)[], window: number): Set<string> {
  const s = new Set<string>()
  for (const p of profiles) for (const w of p?.recentWords.slice(0, window) ?? []) s.add(w)
  return s
}

export function topSources(p: UsageProfile | undefined, n: number): string[] {
  if (!p) return []
  return Object.entries(p.sourceCounts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, n)
    .map(([k]) => k)
}

export function preferredDifficulty(p: UsageProfile | undefined): Difficulty | null {
  if (!p || p.games < 2) return null
  const best = Object.entries(p.difficultyCounts).sort((a, b) => (b[1] ?? 0) - (a[1] ?? 0))[0]
  return best ? (best[0] as Difficulty) : null
}

export function preferredMode(p: UsageProfile | undefined): string | null {
  if (!p || p.games < 2) return null
  const best = Object.entries(p.modeCounts).sort((a, b) => b[1] - a[1])[0]
  return best ? best[0] : null
}
