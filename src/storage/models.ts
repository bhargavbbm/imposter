import type { Difficulty, GameConfig, GameState, Relation, RoleDef, Rules, Team } from '../engine/types'

export interface Player {
  id: string
  name: string
  avatar: string
  color: string
  createdAt: number
}

export interface Group {
  id: string
  name: string
  emoji: string
  playerIds: string[]
  favouriteCategories: string[]
  collectionIds: string[]
  difficulty?: Difficulty
  modeId?: string
  roleCounts?: Record<string, number>
  rules?: Rules
  createdAt: number
  lastPlayedAt?: number
}

/** A user-made category. parentId null = top-level collection, otherwise a subcategory. */
export interface Collection {
  id: string
  name: string
  emoji: string
  parentId: string | null
  words: string[]
  description: string
  createdAt: number
  updatedAt: number
  /**
   * Top-level collections only: the built-in subcategory (for example "food.drinks") whose words this collection
   * adds to. Its words, subcategories and pairs are then dealt as part of that built-in category. Optional, so
   * collections saved before it existed need no migration.
   */
  builtInId?: string
}

export interface CustomPair {
  id: string
  a: string
  b: string
  c?: string
  collectionId: string | null
  relation: Relation
  direction: 'random' | 'fixed'
  favourite: boolean
  createdAt: number
  updatedAt: number
}

/** Bookmark of a built-in pair (custom pairs carry their own favourite flag). */
export interface FavouritePair {
  key: string
  a: string
  b: string
  sourceId: string
  label: string
  addedAt: number
}

export interface GameRecordPlayer {
  id: string
  name: string
  avatar: string
  roleId: string
  roleName: string
  team: Team
  word: string | null
  alive: boolean
  won: boolean
  points: number
}

export interface GameRecord {
  id: string
  sessionId: string
  groupId: string | null
  startedAt: number
  endedAt: number
  modeId: string
  difficulty: Difficulty
  sourceId: string
  sourceLabel: string
  categoryId: string
  words: { primary: string; secondary?: string; tertiary?: string }
  players: GameRecordPlayer[]
  winner: Team
  reason: string
  rounds: number
  twist: string | null
}

export type ThemePref = 'system' | 'dark' | 'light'

export interface Settings {
  theme: ThemePref
  sound: boolean
  haptics: boolean
  revealStyle: 'hold' | 'tap'
  reducedMotion: boolean
  familyFriendly: boolean
  personalization: boolean
  personalizationStrength: number
  avoidRepeats: boolean
  repeatWindow: number
  onboarded: boolean
  /** Ask GitHub for a newer release at startup (Android app) and when About opens. */
  updateChecks: boolean
}

export const DEFAULT_SETTINGS: Settings = {
  theme: 'system',
  sound: true,
  haptics: true,
  revealStyle: 'hold',
  reducedMotion: false,
  familyFriendly: false,
  personalization: true,
  personalizationStrength: 0.6,
  avoidRepeats: true,
  repeatWindow: 60,
  onboarded: false,
  updateChecks: true,
}

/** Local learning per group (or 'global'). Only category ids, difficulty and recent words. */
export interface UsageProfile {
  key: string
  sourceCounts: Record<string, number>
  difficultyCounts: Partial<Record<Difficulty, number>>
  modeCounts: Record<string, number>
  recentWords: string[]
  games: number
  updatedAt: number
}

export interface Session {
  id: string
  groupId: string | null
  config: GameConfig
  gameNumber: number
  scores: Record<string, number>
  game: GameState
  recorded: boolean
}

export interface StoredData {
  players: Player[]
  groups: Group[]
  collections: Collection[]
  pairs: CustomPair[]
  games: GameRecord[]
  favourites: FavouritePair[]
  customRoles: RoleDef[]
  usage: Record<string, UsageProfile>
  settings: Settings
}
