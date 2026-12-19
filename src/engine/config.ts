import type { Difficulty, GameConfig, PlayerRef, RoleDef, Rules, ValidationResult } from './types'
import { autoRoleCounts, effectiveRoles, fullRoleCounts, teamCounts } from './roles'

export const MIN_PLAYERS = 3
export const MAX_PLAYERS = 30

export const DEFAULT_RULES: Rules = {
  flow: 'elimination',
  voteMethod: 'secret',
  tieRule: 'revote',
  allowSkipVote: true,
  clueRounds: 1,
  discussionSeconds: 180,
  votingSeconds: 0,
  clueSeconds: 0,
  imposterKnowsRole: true,
  imposterGetsWord: true,
  imposterFinalGuess: false,
  mrWhiteGuess: true,
  wordlessHint: false,
  eliminatedCanSpectate: true,
  revealRoleOnElimination: true,
  revealRolesAtEnd: true,
  wordlessNotFirst: true,
  hideRoleCounts: false,
  spreadRoles: true,
}

export interface GameMode {
  id: string
  name: string
  emoji: string
  tagline: string
  description: string
  minPlayers: number
  difficulty?: Difficulty
  rules: Partial<Rules>
  chaos?: boolean
}

export const GAME_MODES: GameMode[] = [
  {
    id: 'classic',
    name: 'Classic',
    emoji: '🎭',
    tagline: 'One imposter, elimination rounds',
    description: 'Everyone gets the word except the imposter, who gets a related one. Vote people out until the imposter is caught or takes over.',
    minPlayers: 3,
    rules: {},
  },
  {
    id: 'quick',
    name: 'Quick game',
    emoji: '⚡',
    tagline: 'One clue each, one vote',
    description: 'A five-minute round: a single clue lap, a short discussion and one group vote decides it.',
    minPlayers: 3,
    rules: { flow: 'single', voteMethod: 'group', discussionSeconds: 90, clueRounds: 1 },
  },
  {
    id: 'double',
    name: 'Double imposter',
    emoji: '👯',
    tagline: 'Two imposters share a word',
    description: 'Two imposters with the same decoy word. They may find each other before you find them.',
    minPlayers: 5,
    rules: {},
  },
  {
    id: 'multi',
    name: 'Imposter army',
    emoji: '🎪',
    tagline: 'Lots of imposters for big groups',
    description: 'Roughly one imposter for every three or four players. Best with 8 or more.',
    minPlayers: 6,
    rules: {},
  },
  {
    id: 'mrwhite',
    name: 'Mr. White',
    emoji: '👻',
    tagline: 'Someone has no word at all',
    description: 'Mr. White gets nothing and must bluff from your clues. If caught, they can still win by guessing the word.',
    minPlayers: 4,
    rules: { mrWhiteGuess: true, wordlessNotFirst: true },
  },
  {
    id: 'undercover',
    name: 'Undercover',
    emoji: '🕵️',
    tagline: 'They do not know they are different',
    description: 'Undercovers get a very close word and think they are civilians. Add Mr. White at 6 or more players.',
    minPlayers: 4,
    difficulty: 'hard',
    rules: { imposterKnowsRole: false },
  },
  {
    id: 'chaos',
    name: 'Chaos',
    emoji: '🌀',
    tagline: 'Random roles, wild words, twists',
    description: 'Hidden role counts, unexpected word pairs and a random twist every game. Nobody is safe.',
    minPlayers: 4,
    difficulty: 'chaos',
    chaos: true,
    rules: { hideRoleCounts: true },
  },
  {
    id: 'custom',
    name: 'Custom',
    emoji: '🎛️',
    tagline: 'Every rule is yours',
    description: 'Start from Classic and change anything: roles, timers, voting, guesses.',
    minPlayers: 3,
    rules: {},
  },
]

export function getMode(id: string): GameMode {
  return GAME_MODES.find((m) => m.id === id) ?? GAME_MODES[0]
}

export function rulesForMode(modeId: string, base: Rules = DEFAULT_RULES): Rules {
  return { ...base, ...getMode(modeId).rules }
}

export function makeConfig(players: PlayerRef[], modeId = 'classic', overrides: Partial<GameConfig> = {}): GameConfig {
  const mode = getMode(modeId)
  return {
    modeId,
    players,
    roleCounts: autoRoleCounts(modeId, players.length),
    autoRoles: true,
    customRoles: [],
    categoryIds: [],
    difficulty: mode.difficulty ?? 'medium',
    sessionRounds: 0,
    rules: rulesForMode(modeId),
    chaos: !!mode.chaos,
    ...overrides,
  }
}

export function normalizeName(name: string): string {
  return name.trim().replace(/\s+/g, ' ')
}

export function validateConfig(config: GameConfig): ValidationResult {
  const errors: string[] = []
  const warnings: string[] = []
  const n = config.players.length
  const roles = effectiveRoles(config.customRoles, config.rules)

  if (n < MIN_PLAYERS) errors.push(`Add at least ${MIN_PLAYERS} players.`)
  if (n > MAX_PLAYERS) errors.push(`Up to ${MAX_PLAYERS} players can play on one phone.`)

  const seen = new Set<string>()
  for (const p of config.players) {
    const name = normalizeName(p.name)
    if (!name) {
      errors.push('Every player needs a name.')
      break
    }
    const key = name.toLowerCase()
    if (seen.has(key)) {
      errors.push(`Two players are called “${name}”. Give each player a different name.`)
      break
    }
    seen.add(key)
  }

  for (const [id, count] of Object.entries(config.roleCounts)) {
    if (count < 0 || !Number.isFinite(count)) errors.push('Role counts cannot be negative.')
    if (count > 0 && !roles[id]) errors.push(`Unknown role “${id}”. Remove it from the line-up.`)
  }

  const special = Object.entries(config.roleCounts).reduce((a, [id, c]) => (id === 'civilian' ? a : a + Math.max(0, c)), 0)
  if (n >= MIN_PLAYERS && special >= n) errors.push('There are more special roles than players. Leave at least one civilian.')

  const teams = teamCounts(n, config.roleCounts, roles)
  if (n >= MIN_PLAYERS && special < n) {
    if (teams.imposters === 0) errors.push('Add at least one imposter-side role (Imposter, Mr. White, Undercover or a custom one).')
    if (teams.civilians === 0) errors.push('At least one player must be on the civilians’ side.')
    else if (teams.imposters >= teams.civilians && teams.imposters > 0) {
      if (config.rules.flow === 'elimination')
        errors.push('The imposter side would start with a majority and win instantly. Remove a special role or add players.')
      else warnings.push('The imposter side is as big as the civilians’ side. This will be a tough round for civilians.')
    }
  }

  const counts = fullRoleCounts(n, config.roleCounts)
  let wordless = 0
  for (const [id, c] of Object.entries(counts)) if (roles[id]?.word === 'none') wordless += c
  if (n > 0 && wordless > 0 && wordless >= Math.ceil(n / 2))
    warnings.push('Half the table has no word. Clues will be thin.')
  if (n === 3 && special > 0 && counts['mrwhite'])
    warnings.push('Mr. White is very hard to hide with only 3 players.')

  if (!config.fixedPair && config.categoryIds.length === 0) errors.push('Choose at least one category.')
  if (config.fixedPair) {
    if (!config.fixedPair.a.trim() || !config.fixedPair.b.trim()) errors.push('The chosen word pair is missing a word.')
  }

  if (config.rules.discussionSeconds < 0 || config.rules.votingSeconds < 0) errors.push('Timers cannot be negative.')
  if (config.rules.clueRounds < 0 || config.rules.clueRounds > 5) errors.push('Clue laps must be between 0 and 5.')

  for (const r of config.customRoles) {
    if (!r.name.trim()) errors.push('A custom role has no name.')
  }

  return { ok: errors.length === 0, errors: [...new Set(errors)], warnings }
}

export function cloneRole(role: RoleDef): RoleDef {
  return { ...role }
}
