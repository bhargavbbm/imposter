import { DIFFICULTIES, effectiveRoles, fullRoleCounts, getMode, type GameConfig, type RoleDef } from '../engine'
import { CATEGORY_META } from '../data/library'
import type { Collection } from '../storage/models'
import { FAVOURITES_ID, UNSORTED_ID } from '../state/sources'

export function plural(n: number, one: string, many = `${one}s`) {
  return `${n} ${n === 1 ? one : many}`
}

export function roleName(role: RoleDef, n: number): string {
  if (n === 1) return role.name
  if (role.id === 'mrwhite') return 'Mr. Whites'
  return /s$/.test(role.name) ? role.name : `${role.name}s`
}

/** Lower-case common role names in running text; keep proper names like Mr. White and custom roles. */
export function roleNoun(role: RoleDef, n: number): string {
  const name = roleName(role, n)
  return role.builtIn && role.id !== 'mrwhite' ? name.toLowerCase() : name
}

export function roleSummary(config: GameConfig): string {
  const roles = effectiveRoles(config.customRoles, config.rules)
  const counts = fullRoleCounts(config.players.length, config.roleCounts)
  return Object.entries(counts)
    .filter(([, n]) => n > 0)
    .sort(([a], [b]) => (a === 'civilian' ? -1 : b === 'civilian' ? 1 : 0))
    .map(([id, n]) => `${n} ${roleNoun(roles[id] ?? ({ id, name: id } as RoleDef), n)}`)
    .join(', ')
}

export function rulesSummary(config: GameConfig): string {
  const r = config.rules
  const parts = [
    r.flow === 'single' ? 'One vote' : 'Elimination rounds',
    r.voteMethod === 'secret' ? 'secret ballot' : 'group vote',
    r.discussionSeconds ? `${formatDuration(r.discussionSeconds)} talk` : 'no timer',
  ]
  return parts.join(', ')
}

export function difficultyLabel(d: GameConfig['difficulty']) {
  const x = DIFFICULTIES.find((y) => y.id === d)
  return x ? `${x.emoji} ${x.name}` : d
}

export function modeLabel(id: string) {
  const m = getMode(id)
  return `${m.emoji} ${m.name}`
}

export function formatDuration(sec: number) {
  if (sec < 60) return `${sec}s`
  const m = Math.floor(sec / 60)
  const s = sec % 60
  return s ? `${m}m ${s}s` : `${m} min`
}

export function clock(sec: number) {
  const m = Math.floor(Math.max(0, sec) / 60)
  const s = Math.max(0, sec) % 60
  return `${m}:${String(s).padStart(2, '0')}`
}

export function sourceLabel(id: string, collections: Collection[], subName?: (id: string) => string | undefined): string {
  if (id === FAVOURITES_ID) return 'Favourites'
  if (id === UNSORTED_ID) return 'My pairs'
  if (id.startsWith('c:')) return collections.find((c) => c.id === id.slice(2))?.name ?? 'Deleted collection'
  return subName?.(id) ?? id
}

export function categoryMeta(id: string) {
  return CATEGORY_META.find((c) => c.id === id)
}

export function timeAgo(ts: number): string {
  const d = Date.now() - ts
  const min = Math.round(d / 60000)
  if (min < 1) return 'just now'
  if (min < 60) return `${min} min ago`
  const h = Math.round(min / 60)
  if (h < 24) return plural(h, 'hour') + ' ago'
  const days = Math.round(h / 24)
  if (days < 7) return days === 1 ? 'yesterday' : `${days} days ago`
  return new Date(ts).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: days > 300 ? 'numeric' : undefined })
}

export const TEAM_LABEL = { civilians: 'Civilians', imposters: 'Imposters', solo: 'Solo' } as const
export const TEAM_COLOR = { civilians: 'teal', imposters: 'pink', solo: 'lime' } as const

export function pairTitle(w: { primary: string; secondary?: string }) {
  return w.secondary ? `${w.primary} vs ${w.secondary}` : w.primary
}

/**
 * Font size that keeps the longest single word on one line, so a word is never split mid-way.
 * `available` is a CSS length for the usable width (e.g. 'min(100vw, 560px) - 80px').
 */
export function fitFont(text: string, maxPx: number, available: string, minPx = 16): string {
  const longest = Math.max(4, ...text.split(/\s+/).map((w) => w.length))
  return `clamp(${minPx}px, calc((${available}) / ${(longest * 0.68).toFixed(2)}), ${maxPx}px)`
}
