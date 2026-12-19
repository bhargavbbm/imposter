import type {
  Ballot,
  ChaosTwist,
  GameConfig,
  GameState,
  Outcome,
  PlayerState,
  RoleDef,
  Team,
  VoteResult,
  VoteRound,
  WordDraw,
} from './types'
import { dealRoles, effectiveRoles } from './roles'
import { isCorrectGuess } from './guess'
import { pick, shuffle, uid, type Rng } from './rng'
import { validateConfig } from './config'

/**
 * The game is a pure state machine: every function takes a state and returns a new one.
 * The UI dispatches these; a future server would run exactly the same functions.
 *
 *   reveal → (clues →) discussion → voting → elimination → (guess →) next round | over
 */

export class GameError extends Error {}

function wordFor(role: RoleDef, draw: WordDraw): string | null {
  switch (role.word) {
    case 'primary':
      return draw.primary
    case 'secondary':
      return draw.secondary ?? draw.primary
    case 'tertiary':
      return draw.tertiary ?? draw.secondary ?? draw.primary
    default:
      return null
  }
}

/**
 * `recentSpecial`: player id → games since they last had a special role (see dealRoles). Used unless the
 * "Spread roles around" rule is off.
 */
export function createGame(config: GameConfig, draw: WordDraw, rng: Rng, twist: ChaosTwist | null = null, recentSpecial: Record<string, number> = {}): GameState {
  const v = validateConfig(config)
  if (!v.ok) throw new GameError(v.errors[0])
  const rules = { ...config.rules }
  if (twist?.id === 'speed') rules.clueSeconds = 8
  if (twist?.id === 'mystery') rules.hideRoleCounts = true
  const cfg: GameConfig = { ...config, rules }
  const roles = effectiveRoles(cfg.customRoles, rules)
  const dealt = dealRoles(cfg.players, cfg.roleCounts, rng, rules.spreadRoles === false ? {} : recentSpecial)
  const players: PlayerState[] = cfg.players.map((p) => {
    const role = roles[dealt[p.id]]
    return {
      ...p,
      name: p.name.trim(),
      roleId: role.id,
      team: role.team,
      word: wordFor(role, draw),
      alive: true,
      seenWord: false,
    }
  })
  return {
    id: uid(rng),
    config: cfg,
    roles,
    draw,
    players,
    phase: 'reveal',
    revealIndex: 0,
    round: 1,
    clueOrder: [],
    clueTurn: 0,
    votes: [],
    pendingGuess: null,
    guesses: [],
    lastEliminated: null,
    outcome: null,
    twist,
    startedAt: Date.now(),
    endedAt: null,
  }
}

export function alivePlayers(s: GameState): PlayerState[] {
  return s.players.filter((p) => p.alive)
}

export function playerById(s: GameState, id: string): PlayerState {
  const p = s.players.find((x) => x.id === id)
  if (!p) throw new GameError(`Unknown player ${id}`)
  return p
}

export function roleOf(s: GameState, id: string): RoleDef {
  return s.roles[playerById(s, id).roleId]
}

function assertPhase(s: GameState, ...phases: GameState['phase'][]) {
  if (!phases.includes(s.phase)) throw new GameError(`Cannot do that during ${s.phase}`)
}

/* ---------------- Reveal ---------------- */

export function currentRevealPlayer(s: GameState): PlayerState | null {
  return s.phase === 'reveal' ? (s.players[s.revealIndex] ?? null) : null
}

/** The current player has seen their word and handed the phone on. */
export function confirmReveal(s: GameState, rng: Rng): GameState {
  assertPhase(s, 'reveal')
  const players = s.players.map((p, i) => (i === s.revealIndex ? { ...p, seenWord: true } : p))
  const next = { ...s, players, revealIndex: s.revealIndex + 1 }
  return next.revealIndex >= players.length ? startRound(next, rng) : next
}

/* ---------------- Clues & discussion ---------------- */

export function buildClueOrder(s: GameState, rng: Rng): string[] {
  let order = shuffle(rng, alivePlayers(s)).map((p) => p.id)
  if (s.twist?.id === 'reverse') order = order.reverse()
  if (s.config.rules.wordlessNotFirst) {
    const firstWithWord = order.findIndex((id) => playerById(s, id).word !== null)
    if (firstWithWord > 0) order = [...order.slice(firstWithWord), ...order.slice(0, firstWithWord)]
  }
  return order
}

function startRound(s: GameState, rng: Rng): GameState {
  const clueOrder = buildClueOrder(s, rng)
  return {
    ...s,
    clueOrder,
    clueTurn: 0,
    lastEliminated: s.lastEliminated,
    phase: s.config.rules.clueRounds > 0 ? 'clues' : 'discussion',
  }
}

export function totalClueTurns(s: GameState): number {
  return s.clueOrder.length * s.config.rules.clueRounds
}

export function currentSpeaker(s: GameState): PlayerState | null {
  if (s.phase !== 'clues' || s.clueOrder.length === 0) return null
  return playerById(s, s.clueOrder[s.clueTurn % s.clueOrder.length])
}

export function nextClue(s: GameState): GameState {
  assertPhase(s, 'clues')
  const clueTurn = s.clueTurn + 1
  return clueTurn >= totalClueTurns(s) ? { ...s, clueTurn, phase: 'discussion' } : { ...s, clueTurn }
}

export function skipToDiscussion(s: GameState): GameState {
  assertPhase(s, 'clues')
  return { ...s, phase: 'discussion' }
}

/* ---------------- Voting ---------------- */

export function startVoting(s: GameState): GameState {
  assertPhase(s, 'discussion', 'clues')
  const round: VoteRound = {
    round: s.round,
    candidates: alivePlayers(s).map((p) => p.id),
    isRevote: false,
    ballots: {},
  }
  return { ...s, phase: 'voting', votes: [...s.votes, round] }
}

export function currentVote(s: GameState): VoteRound | null {
  const v = s.votes[s.votes.length - 1]
  return s.phase === 'voting' && v && !v.result ? v : null
}

/** Players who still need to cast a secret ballot, in seat order. */
export function pendingVoters(s: GameState): PlayerState[] {
  const v = currentVote(s)
  if (!v) return []
  return alivePlayers(s).filter((p) => !(p.id in v.ballots))
}

export function castVote(s: GameState, voterId: string, ballot: Ballot): GameState {
  assertPhase(s, 'voting')
  const v = currentVote(s)
  if (!v) throw new GameError('No vote in progress')
  const voter = playerById(s, voterId)
  if (!voter.alive) throw new GameError('Eliminated players cannot vote')
  if (ballot === 'skip' && !s.config.rules.allowSkipVote) throw new GameError('Skipping is turned off')
  if (ballot !== 'skip') {
    if (!v.candidates.includes(ballot)) throw new GameError('That player is not on the ballot')
    if (ballot === voterId && v.candidates.length > 1) throw new GameError('You cannot vote for yourself')
  }
  const votes = s.votes.slice()
  votes[votes.length - 1] = { ...v, ballots: { ...v.ballots, [voterId]: ballot } }
  return { ...s, votes }
}

export function tally(v: VoteRound): { tally: Record<string, number>; skipVotes: number } {
  const t: Record<string, number> = {}
  for (const id of v.candidates) t[id] = 0
  let skipVotes = 0
  for (const b of Object.values(v.ballots)) {
    if (b === 'skip') skipVotes++
    else t[b] = (t[b] ?? 0) + 1
  }
  return { tally: t, skipVotes }
}

/** Close the ballot box and work out who leaves. Handles skips and ties per the rules. */
export function resolveVotes(s: GameState, rng: Rng): GameState {
  assertPhase(s, 'voting')
  const v = currentVote(s)
  if (!v) throw new GameError('No vote in progress')
  const { tally: t, skipVotes } = tally(v)
  const max = Math.max(0, ...Object.values(t))
  const leaders = Object.keys(t).filter((id) => t[id] === max && max > 0)
  let result: VoteResult
  if (max === 0) result = { eliminated: null, tally: t, skipVotes, tie: false, noElimination: skipVotes > 0 ? 'skip' : 'no-votes' }
  else if (skipVotes > max) result = { eliminated: null, tally: t, skipVotes, tie: false, noElimination: 'skip' }
  else if (leaders.length === 1) result = { eliminated: leaders[0], tally: t, skipVotes, tie: false }
  else {
    const rule = s.config.rules.tieRule
    if (rule === 'revote' && !v.isRevote) {
      const votes = s.votes.slice()
      votes[votes.length - 1] = { ...v, result: { eliminated: null, tally: t, skipVotes, tie: true, noElimination: 'tie' } }
      votes.push({ round: s.round, candidates: leaders, isRevote: true, ballots: {} })
      return { ...s, votes }
    }
    if (rule === 'random') result = { eliminated: pick(rng, leaders), tally: t, skipVotes, tie: true, randomTiebreak: true }
    else result = { eliminated: null, tally: t, skipVotes, tie: true, noElimination: 'tie' }
  }
  return applyVoteResult(s, result)
}

/** Group vote: the table agreed out loud and taps one player (or nobody). */
export function groupDecision(s: GameState, targetId: string | null): GameState {
  assertPhase(s, 'voting')
  const v = currentVote(s)
  if (!v) throw new GameError('No vote in progress')
  if (targetId && !v.candidates.includes(targetId)) throw new GameError('That player is not on the ballot')
  if (!targetId && !s.config.rules.allowSkipVote && s.config.rules.flow === 'elimination')
    throw new GameError('Skipping is turned off')
  const t: Record<string, number> = {}
  if (targetId) t[targetId] = alivePlayers(s).length
  return applyVoteResult(s, {
    eliminated: targetId,
    tally: t,
    skipVotes: targetId ? 0 : alivePlayers(s).length,
    tie: false,
    noElimination: targetId ? undefined : 'skip',
  })
}

function applyVoteResult(s: GameState, result: VoteResult): GameState {
  const votes = s.votes.slice()
  votes[votes.length - 1] = { ...votes[votes.length - 1], result }
  const players = s.players.map((p) => (p.id === result.eliminated ? { ...p, alive: false, eliminatedRound: s.round } : p))
  return { ...s, votes, players, lastEliminated: result.eliminated, phase: 'elimination' }
}

/* ---------------- After a vote ---------------- */

export function teamAlive(s: GameState, team: Team): number {
  return s.players.filter((p) => p.alive && p.team === team).length
}

function finish(s: GameState, winner: Team, reason: Outcome['reason'], soloId?: string): GameState {
  const winnerIds = soloId ? [soloId] : s.players.filter((p) => p.team === winner).map((p) => p.id)
  return { ...s, phase: 'over', outcome: { winner, winnerIds, reason }, endedAt: Date.now(), pendingGuess: null }
}

/** Decide the game, or null if it continues. */
export function checkWin(s: GameState): GameState | null {
  const imps = teamAlive(s, 'imposters')
  const civs = teamAlive(s, 'civilians')
  if (s.config.rules.flow === 'single') {
    const out = s.lastEliminated ? playerById(s, s.lastEliminated) : null
    return out && out.team === 'imposters' ? finish(s, 'civilians', 'single-caught') : finish(s, 'imposters', 'single-missed')
  }
  if (imps === 0) return finish(s, 'civilians', 'imposters-caught')
  if (imps >= civs) return finish(s, 'imposters', 'imposters-parity')
  return null
}

/** Move on from the elimination screen: guess, game over, or the next round. */
export function continueAfterElimination(s: GameState, rng: Rng): GameState {
  assertPhase(s, 'elimination')
  const outId = s.lastEliminated
  if (outId) {
    const role = roleOf(s, outId)
    if (role.winsWhenVotedOut) return finish(s, role.team, 'voted-out-wins', role.team === 'solo' ? outId : undefined)
    if (role.canGuessWord) return { ...s, phase: 'guess', pendingGuess: outId }
  }
  return checkWin(s) ?? nextRound(s, rng)
}

function nextRound(s: GameState, rng: Rng): GameState {
  return startRound({ ...s, round: s.round + 1 }, rng)
}

/**
 * The eliminated guesser names the civilians' word.
 * `override` lets the group accept or reject a guess the matcher judged differently.
 */
export function submitGuess(s: GameState, guess: string, rng: Rng, override?: boolean): GameState {
  assertPhase(s, 'guess')
  const pid = s.pendingGuess
  if (!pid) throw new GameError('Nobody is guessing')
  const correct = override ?? isCorrectGuess(guess, s.draw.primary)
  const guesses = [...s.guesses, { playerId: pid, guess: guess.trim(), correct }]
  const next: GameState = { ...s, guesses, pendingGuess: null, phase: 'elimination' }
  if (correct) {
    const p = playerById(s, pid)
    return finish(next, p.team, 'word-guessed', p.team === 'solo' ? pid : undefined)
  }
  return checkWin(next) ?? nextRound(next, rng)
}

/** The table stops early. Whoever is still hiding wins. */
export function endEarly(s: GameState): GameState {
  if (s.phase === 'over') return s
  return teamAlive(s, 'imposters') > 0 ? finish(s, 'imposters', 'ended-early') : finish(s, 'civilians', 'ended-early')
}

/* ---------------- Scoring & views ---------------- */

/** Points for a finished game. Imposter-side wins are worth more because they are harder. */
export function scoreGame(s: GameState): Record<string, number> {
  const pts: Record<string, number> = {}
  for (const p of s.players) pts[p.id] = 0
  if (!s.outcome) return pts
  const per = s.outcome.winner === 'civilians' ? 1 : s.outcome.winner === 'imposters' ? 2 : 3
  for (const id of s.outcome.winnerIds) pts[id] += per
  for (const g of s.guesses) if (g.correct) pts[g.playerId] += 1
  return pts
}

export const OUTCOME_COPY: Record<Outcome['reason'], string> = {
  'imposters-caught': 'Every imposter was caught.',
  'imposters-parity': 'The imposters now match the civilians in number.',
  'word-guessed': 'The secret word was guessed.',
  'voted-out-wins': 'They wanted to be voted out, and you obliged.',
  'single-caught': 'The vote caught an imposter.',
  'single-missed': 'The vote missed. The imposters got away.',
  'ended-early': 'The game was ended early.',
}

/**
 * What one player may know. This is what an online server would send to each device:
 * other players' words and roles are never included until the game is over.
 */
export interface PlayerView {
  me: { id: string; name: string; word: string | null; role: RoleDef | null; alive: boolean; hint: string | null }
  phase: GameState['phase']
  round: number
  players: { id: string; name: string; avatar: string; alive: boolean; roleName: string | null }[]
  outcome: Outcome | null
}

export function viewFor(s: GameState, playerId: string): PlayerView {
  const me = playerById(s, playerId)
  const myRole = s.roles[me.roleId]
  const over = s.phase === 'over'
  const showRoles = over && s.config.rules.revealRolesAtEnd
  return {
    me: {
      id: me.id,
      name: me.name,
      word: me.word,
      role: myRole.knowsRole || over ? myRole : null,
      alive: me.alive,
      hint: me.word === null && s.config.rules.wordlessHint ? s.draw.label : null,
    },
    phase: s.phase,
    round: s.round,
    players: s.players.map((p) => ({
      id: p.id,
      name: p.name,
      avatar: p.avatar,
      alive: p.alive,
      roleName:
        showRoles || (!p.alive && s.config.rules.revealRoleOnElimination) ? s.roles[p.roleId].name : null,
    })),
    outcome: s.outcome,
  }
}
