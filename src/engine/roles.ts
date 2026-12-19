import type { GameConfig, PlayerRef, RoleDef, RoleId, Rules, Team } from './types'
import { shuffle, weightedIndex, type Rng } from './rng'

export const CIVILIAN = 'civilian'
export const IMPOSTER = 'imposter'
export const MR_WHITE = 'mrwhite'
export const UNDERCOVER = 'undercover'

export const BUILT_IN_ROLES: RoleDef[] = [
  {
    id: CIVILIAN,
    name: 'Civilian',
    emoji: '🙂',
    color: 'teal',
    team: 'civilians',
    word: 'primary',
    knowsRole: false,
    canGuessWord: false,
    winsWhenVotedOut: false,
    description: 'Gets the main word. Give clues that prove it without giving it away.',
    builtIn: true,
  },
  {
    id: IMPOSTER,
    name: 'Imposter',
    emoji: '🎭',
    color: 'pink',
    team: 'imposters',
    word: 'secondary',
    knowsRole: true,
    canGuessWord: false,
    winsWhenVotedOut: false,
    description: 'Gets a related but different word, and knows it. Blend in.',
    builtIn: true,
  },
  {
    id: MR_WHITE,
    name: 'Mr. White',
    emoji: '👻',
    color: 'chalk',
    team: 'imposters',
    word: 'none',
    knowsRole: true,
    canGuessWord: true,
    winsWhenVotedOut: false,
    description: 'Gets no word at all. Bluff, listen, and guess the word if caught.',
    builtIn: true,
  },
  {
    id: UNDERCOVER,
    name: 'Undercover',
    emoji: '🕵️',
    color: 'violet',
    team: 'imposters',
    word: 'tertiary',
    knowsRole: false,
    canGuessWord: false,
    winsWhenVotedOut: false,
    description: 'Gets a very close word and does not know it is different.',
    builtIn: true,
  },
]

export const ROLE_COLORS = ['teal', 'pink', 'chalk', 'violet', 'amber', 'sky', 'lime', 'coral'] as const

export function roleTeamLabel(team: Team): string {
  return team === 'civilians' ? 'Civilians' : team === 'imposters' ? 'Imposters' : 'Solo'
}

/** All roles available to a config, with rule toggles applied to the built-ins. */
export function effectiveRoles(customRoles: RoleDef[], rules: Rules): Record<RoleId, RoleDef> {
  const out: Record<RoleId, RoleDef> = {}
  for (const r of BUILT_IN_ROLES) out[r.id] = { ...r }
  const imp = out[IMPOSTER]
  imp.knowsRole = rules.imposterKnowsRole
  imp.word = rules.imposterGetsWord ? 'secondary' : 'none'
  imp.canGuessWord = rules.imposterFinalGuess
  out[MR_WHITE].canGuessWord = rules.mrWhiteGuess
  for (const r of customRoles) {
    if (out[r.id]?.builtIn) continue
    out[r.id] = { ...r, builtIn: false }
  }
  return out
}

/** Counts of every role including civilians, which fill the remaining seats. */
export function fullRoleCounts(playerCount: number, roleCounts: Record<RoleId, number>): Record<RoleId, number> {
  const out: Record<RoleId, number> = {}
  let special = 0
  for (const [id, n] of Object.entries(roleCounts)) {
    if (id === CIVILIAN) continue
    const c = Math.max(0, Math.floor(n || 0))
    if (c > 0) {
      out[id] = c
      special += c
    }
  }
  out[CIVILIAN] = Math.max(0, playerCount - special)
  return out
}

export function teamCounts(
  playerCount: number,
  roleCounts: Record<RoleId, number>,
  roles: Record<RoleId, RoleDef>,
): Record<Team, number> {
  const t: Record<Team, number> = { civilians: 0, imposters: 0, solo: 0 }
  for (const [id, n] of Object.entries(fullRoleCounts(playerCount, roleCounts))) {
    const role = roles[id]
    if (role) t[role.team] += n
  }
  return t
}

/** Largest number of imposter-side players that still leaves civilians in the majority. */
export function maxThreats(playerCount: number): number {
  return Math.max(1, Math.ceil(playerCount / 2) - 1)
}

/**
 * Sensible role counts for a mode and player count.
 * Always leaves civilians strictly outnumbering the imposter side.
 */
export function autoRoleCounts(modeId: string, n: number, rng?: Rng): Record<RoleId, number> {
  const cap = maxThreats(n)
  let counts: Record<RoleId, number>
  switch (modeId) {
    case 'quick':
      counts = { [IMPOSTER]: 1 }
      break
    case 'double':
      counts = { [IMPOSTER]: 2 }
      break
    case 'multi':
      counts = { [IMPOSTER]: Math.max(2, Math.round(n / 3.5)) }
      break
    case 'mrwhite':
      counts = { [MR_WHITE]: n >= 9 ? 2 : 1, [IMPOSTER]: n >= 6 ? 1 : 0 }
      break
    case 'undercover':
      counts = { [UNDERCOVER]: n >= 8 ? 2 : 1, [MR_WHITE]: n >= 6 ? 1 : 0 }
      break
    case 'chaos': {
      const r = rng ? rng.next.bind(rng) : Math.random
      const total = Math.max(1, Math.min(cap, 1 + Math.floor(r() * cap)))
      counts = { [IMPOSTER]: 0, [MR_WHITE]: 0, [UNDERCOVER]: 0 }
      const pool = [IMPOSTER, IMPOSTER, MR_WHITE, UNDERCOVER]
      for (let i = 0; i < total; i++) counts[pool[Math.floor(r() * pool.length)]]++
      break
    }
    default:
      counts = { [IMPOSTER]: n >= 9 ? 2 : 1 }
  }
  return clampCounts(counts, cap)
}

/** Reduce counts (largest first) until the total fits under the cap. */
export function clampCounts(counts: Record<RoleId, number>, cap: number): Record<RoleId, number> {
  const out = { ...counts }
  let total = Object.values(out).reduce((a, b) => a + b, 0)
  while (total > cap) {
    const [id] = Object.entries(out).sort((a, b) => b[1] - a[1])[0]
    out[id]--
    total--
  }
  for (const k of Object.keys(out)) if (out[k] <= 0) delete out[k]
  if (Object.keys(out).length === 0) out[IMPOSTER] = 1
  return out
}

/** How much less likely a player is to get a special role again, by how many games ago they last had one. */
export const SPREAD_WEIGHTS: Record<number, number> = { 1: 0.25, 2: 0.5 }

/**
 * Randomly deal roles to players. Returns roleId per player id.
 *
 * `recentSpecial` maps player id → how many games ago they last had a non-civilian role (1 = the previous game).
 * Those players are less likely to be picked again (a quarter as likely right after, half the game after that),
 * but never excluded: a player who just had a special role can't be sure they're a civilian now.
 */
export function dealRoles(
  players: PlayerRef[],
  roleCounts: Record<RoleId, number>,
  rng: Rng,
  recentSpecial: Record<string, number> = {},
): Record<string, RoleId> {
  const counts = fullRoleCounts(players.length, roleCounts)
  const deck: RoleId[] = []
  for (const [id, n] of Object.entries(counts)) for (let i = 0; i < n; i++) deck.push(id)
  if (deck.length !== players.length) throw new Error('Role counts do not match player count')
  const specials = shuffle(
    rng,
    deck.filter((id) => id !== CIVILIAN),
  )
  // Choose who gets the special roles by weighted draws without replacement, then hand them out in shuffled order.
  const pool = players.map((p) => ({ id: p.id, weight: SPREAD_WEIGHTS[recentSpecial[p.id]] ?? 1 }))
  const out: Record<string, RoleId> = {}
  for (const role of specials) {
    const i = weightedIndex(
      rng,
      pool.map((p) => p.weight),
    )
    out[pool[i].id] = role
    pool.splice(i, 1)
  }
  for (const p of pool) out[p.id] = CIVILIAN
  return out
}

/**
 * How many different words the line-up needs. A third word is only drawn when both the second and the third are
 * dealt (Imposter and Undercover together). With Undercover alone, the undercover gets the second word: the
 * closest partner of the main word, rather than some other word of its group.
 */
export function slotsNeeded(config: GameConfig, roles: Record<RoleId, RoleDef>): 1 | 2 | 3 {
  const counts = fullRoleCounts(config.players.length, config.roleCounts)
  let second = false
  let third = false
  for (const [id, n] of Object.entries(counts)) {
    if (n <= 0) continue
    const w = roles[id]?.word
    if (w === 'tertiary') third = true
    else if (w === 'secondary') second = true
  }
  return second && third ? 3 : second || third ? 2 : 1
}

/** True when someone dealt a different word doesn't know they're the odd one out (Undercover-style). */
export function oddWordIsBlind(config: GameConfig, roles: Record<RoleId, RoleDef>): boolean {
  const counts = fullRoleCounts(config.players.length, config.roleCounts)
  return Object.entries(counts).some(([id, n]) => {
    const r = roles[id]
    return n > 0 && !!r && (r.word === 'secondary' || r.word === 'tertiary') && !r.knowsRole
  })
}
