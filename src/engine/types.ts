/**
 * Core domain types for the Imposter engine.
 * Nothing in src/engine imports React, the DOM or storage, so the same code
 * can run on a future game server.
 */

export type Team = 'civilians' | 'imposters' | 'solo'

/** Which word a role receives. primary = Word A, secondary = Word B, tertiary = Word C. */
export type WordSlot = 'primary' | 'secondary' | 'tertiary' | 'none'

export type RoleId = string

export interface RoleDef {
  id: RoleId
  name: string
  emoji: string
  /** Design-token colour name (teal, pink, chalk, violet, amber, sky, lime, coral) */
  color: string
  team: Team
  word: WordSlot
  /** If true the player is told their role on the reveal screen. */
  knowsRole: boolean
  /** If true, when voted out the player may guess the civilians' word to steal the win. */
  canGuessWord: boolean
  /** Jester-style: the player wins alone if the group votes them out. */
  winsWhenVotedOut: boolean
  description: string
  builtIn?: boolean
}

/** How two words relate. Drives difficulty. */
export type Relation =
  | 'extreme' // nearly the same thing: Tea / Chai
  | 'close' // same family: Tea / Coffee
  | 'moderate' // same subcategory: Tea / Lassi
  | 'loose' // same broad category: Tea / Samosa
  | 'tricky' // sounds or looks alike, misleading
  | 'funny' // comedic contrast
  | 'challenging' // needs real knowledge
  | 'chaotic' // anything goes

export type Difficulty = 'easy' | 'medium' | 'hard' | 'expert' | 'chaos'

export interface PlayerRef {
  id: string
  name: string
  avatar: string
  color?: string
}

export type Flow = 'elimination' | 'single'
export type VoteMethod = 'secret' | 'group'
export type TieRule = 'revote' | 'nobody' | 'random'

export interface Rules {
  flow: Flow
  voteMethod: VoteMethod
  tieRule: TieRule
  allowSkipVote: boolean
  /** Clue rotations before each vote. 0 = free discussion only. */
  clueRounds: number
  /** 0 = no timer */
  discussionSeconds: number
  votingSeconds: number
  clueSeconds: number
  imposterKnowsRole: boolean
  imposterGetsWord: boolean
  imposterFinalGuess: boolean
  mrWhiteGuess: boolean
  /** Show the category name to players who get no word. */
  wordlessHint: boolean
  eliminatedCanSpectate: boolean
  revealRoleOnElimination: boolean
  revealRolesAtEnd: boolean
  /** A player without a word never opens the clue round. */
  wordlessNotFirst: boolean
  /** Hide how many of each role are in play. */
  hideRoleCounts: boolean
  /** Someone who just had a special role is less likely to get one in the next two games. Missing = on. */
  spreadRoles?: boolean
}

export interface FixedPair {
  a: string
  b: string
  c?: string
  /** random = either word may go to civilians; fixed = a always goes to civilians */
  direction: 'random' | 'fixed'
  label?: string
  relation?: Relation
}

export interface GameConfig {
  modeId: string
  players: PlayerRef[]
  /** Counts for every non-civilian role. Civilians fill the remaining seats. */
  roleCounts: Record<RoleId, number>
  autoRoles: boolean
  customRoles: RoleDef[]
  /** Word-source ids: built-in subcategory ids, `c:<collectionId>` or `fav`. */
  categoryIds: string[]
  difficulty: Difficulty
  /** Games in a session; 0 = play until you stop. */
  sessionRounds: number
  rules: Rules
  chaos: boolean
  fixedPair?: FixedPair
}

export interface WordDraw {
  primary: string
  secondary?: string
  tertiary?: string
  sourceId: string
  categoryId: string
  label: string
  relation: Relation
  /** Order-independent key, used for favourites and repeat avoidance. */
  key: string
}

export type Phase = 'reveal' | 'clues' | 'discussion' | 'voting' | 'elimination' | 'guess' | 'over'

export interface PlayerState extends PlayerRef {
  roleId: RoleId
  team: Team
  word: string | null
  alive: boolean
  eliminatedRound?: number
  seenWord: boolean
}

export type Ballot = string | 'skip'

export interface VoteRound {
  round: number
  /** Eligible targets. In a revote only the tied players. */
  candidates: string[]
  isRevote: boolean
  ballots: Record<string, Ballot>
  result?: VoteResult
}

export interface VoteResult {
  eliminated: string | null
  tally: Record<string, number>
  skipVotes: number
  tie: boolean
  /** Why nobody left, if nobody did. */
  noElimination?: 'skip' | 'tie' | 'no-votes'
  randomTiebreak?: boolean
}

export type OutcomeReason =
  | 'imposters-caught'
  | 'imposters-parity'
  | 'word-guessed'
  | 'voted-out-wins'
  | 'single-caught'
  | 'single-missed'
  | 'ended-early'

export interface Outcome {
  winner: Team
  winnerIds: string[]
  reason: OutcomeReason
}

export interface GuessRecord {
  playerId: string
  guess: string
  correct: boolean
}

export interface ChaosTwist {
  id: string
  title: string
  description: string
}

export interface GameState {
  id: string
  config: GameConfig
  roles: Record<RoleId, RoleDef>
  draw: WordDraw
  players: PlayerState[]
  phase: Phase
  /** Index into players of whoever is next to see their word. */
  revealIndex: number
  /** Vote round, starting at 1. */
  round: number
  clueOrder: string[]
  clueTurn: number
  votes: VoteRound[]
  pendingGuess: string | null
  guesses: GuessRecord[]
  lastEliminated: string | null
  outcome: Outcome | null
  twist: ChaosTwist | null
  startedAt: number
  endedAt: number | null
}

export interface ValidationResult {
  ok: boolean
  errors: string[]
  warnings: string[]
}
