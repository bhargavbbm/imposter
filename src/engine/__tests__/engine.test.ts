import { describe, expect, it } from 'vitest'
import {
  CIVILIAN,
  IMPOSTER,
  MR_WHITE,
  UNDERCOVER,
  autoRoleCounts,
  castVote,
  confirmReveal,
  continueAfterElimination,
  createGame,
  currentSpeaker,
  dealRoles,
  drawFixed,
  drawWords,
  endEarly,
  groupDecision,
  isCorrectGuess,
  makeConfig,
  nextClue,
  pairKey,
  pendingVoters,
  resolveVotes,
  scoreGame,
  seededRng,
  secureRng,
  startVoting,
  submitGuess,
  validateConfig,
  viewFor,
  GAME_MODES,
  type GameConfig,
  type GameState,
  type PlayerRef,
  type RoleDef,
  type WordDraw,
  type WordSource,
} from '..'

const players = (n: number): PlayerRef[] =>
  Array.from({ length: n }, (_, i) => ({ id: `p${i}`, name: `Player ${i + 1}`, avatar: '🙂' }))

const draw: WordDraw = {
  primary: 'Tea',
  secondary: 'Coffee',
  tertiary: 'Chai',
  sourceId: 'food.drinks',
  categoryId: 'food',
  label: 'Drinks',
  relation: 'close',
  key: pairKey('Tea', 'Coffee'),
}

function cfg(n: number, counts: Record<string, number>, extra: Partial<GameConfig> = {}): GameConfig {
  return makeConfig(players(n), 'classic', { roleCounts: counts, categoryIds: ['food.drinks'], autoRoles: false, ...extra })
}

function revealAll(s: GameState, seed = 1): GameState {
  const rng = seededRng(seed)
  while (s.phase === 'reveal') s = confirmReveal(s, rng)
  return s
}

function idsByRole(s: GameState, roleId: string) {
  return s.players.filter((p) => p.roleId === roleId).map((p) => p.id)
}

/** Every alive player votes for `target` (target votes for someone else). */
function everyoneVotes(s: GameState, target: string): GameState {
  for (const p of pendingVoters(s)) {
    const other = s.players.find((x) => x.alive && x.id !== target)!.id
    s = castVote(s, p.id, p.id === target ? other : target)
  }
  return s
}

describe('role distribution', () => {
  it('deals exactly the requested counts, civilians fill the rest', () => {
    for (let seed = 1; seed <= 50; seed++) {
      const dealt = dealRoles(players(10), { [IMPOSTER]: 2, [MR_WHITE]: 1, [UNDERCOVER]: 1 }, seededRng(seed))
      const counts: Record<string, number> = {}
      for (const r of Object.values(dealt)) counts[r] = (counts[r] ?? 0) + 1
      expect(counts).toEqual({ [CIVILIAN]: 6, [IMPOSTER]: 2, [MR_WHITE]: 1, [UNDERCOVER]: 1 })
    }
  })

  it('handles the example line-ups from the brief', () => {
    const cases: [number, Record<string, number>, Record<string, number>][] = [
      [8, { [IMPOSTER]: 2 }, { civilian: 6, imposter: 2 }],
      [10, { [IMPOSTER]: 2, [MR_WHITE]: 1, [UNDERCOVER]: 1 }, { civilian: 6, imposter: 2, mrwhite: 1, undercover: 1 }],
      [12, { [IMPOSTER]: 3, [MR_WHITE]: 2 }, { civilian: 7, imposter: 3, mrwhite: 2 }],
    ]
    for (const [n, roleCounts, expected] of cases) {
      const s = createGame(cfg(n, roleCounts), draw, seededRng(n))
      const counts: Record<string, number> = {}
      for (const p of s.players) counts[p.roleId] = (counts[p.roleId] ?? 0) + 1
      expect(counts).toEqual(expected)
    }
  })

  it('spreads roles fairly across seats', () => {
    const hits = new Array(6).fill(0)
    const rng = seededRng(99)
    for (let i = 0; i < 6000; i++) {
      const dealt = dealRoles(players(6), { [IMPOSTER]: 1 }, rng)
      Object.entries(dealt).forEach(([pid, r]) => r === IMPOSTER && hits[Number(pid.slice(1))]++)
    }
    for (const h of hits) expect(h).toBeGreaterThan(850) // expected 1000 each
  })

  it('works with the secure random source', () => {
    const dealt = dealRoles(players(5), { [IMPOSTER]: 1 }, secureRng)
    expect(Object.values(dealt).filter((r) => r === IMPOSTER)).toHaveLength(1)
  })

  it('auto counts always leave civilians in the majority', () => {
    for (const mode of GAME_MODES) {
      for (let n = 3; n <= 30; n++) {
        const counts = autoRoleCounts(mode.id, n, seededRng(n))
        const special = Object.values(counts).reduce((a, b) => a + b, 0)
        expect(special).toBeGreaterThanOrEqual(1)
        expect(n - special).toBeGreaterThan(special)
      }
    }
  })
})

describe('word assignment', () => {
  it('gives each role the right word slot', () => {
    const s = createGame(cfg(10, { [IMPOSTER]: 2, [MR_WHITE]: 1, [UNDERCOVER]: 1 }), draw, seededRng(3))
    for (const p of s.players) {
      if (p.roleId === CIVILIAN) expect(p.word).toBe('Tea')
      if (p.roleId === IMPOSTER) expect(p.word).toBe('Coffee')
      if (p.roleId === UNDERCOVER) expect(p.word).toBe('Chai')
      if (p.roleId === MR_WHITE) expect(p.word).toBeNull()
    }
  })

  it('multiple imposters all share the decoy word', () => {
    const s = createGame(cfg(12, { [IMPOSTER]: 3 }), draw, seededRng(4))
    const imps = s.players.filter((p) => p.roleId === IMPOSTER)
    expect(imps).toHaveLength(3)
    expect(new Set(imps.map((p) => p.word))).toEqual(new Set(['Coffee']))
  })

  it('multiple Mr. Whites all get no word', () => {
    const s = createGame(cfg(12, { [MR_WHITE]: 2, [IMPOSTER]: 1 }), draw, seededRng(5))
    const whites = s.players.filter((p) => p.roleId === MR_WHITE)
    expect(whites).toHaveLength(2)
    expect(whites.every((p) => p.word === null)).toBe(true)
  })

  it('undercover does not know their role, imposter does by default', () => {
    const s = createGame(cfg(8, { [IMPOSTER]: 1, [UNDERCOVER]: 1 }), draw, seededRng(6))
    expect(s.roles[UNDERCOVER].knowsRole).toBe(false)
    expect(s.roles[IMPOSTER].knowsRole).toBe(true)
    const uc = s.players.find((p) => p.roleId === UNDERCOVER)!
    expect(viewFor(s, uc.id).me.role).toBeNull()
  })

  it('rule toggles change the imposter role', () => {
    const base = cfg(6, { [IMPOSTER]: 1 })
    const c = { ...base, rules: { ...base.rules, imposterGetsWord: false, imposterKnowsRole: true, imposterFinalGuess: true } }
    const s = createGame(c, draw, seededRng(7))
    const imp = s.players.find((p) => p.roleId === IMPOSTER)!
    expect(imp.word).toBeNull()
    expect(s.roles[IMPOSTER].canGuessWord).toBe(true)
  })

  it('supports custom roles with their own word slot and team', () => {
    const detective: RoleDef = {
      id: 'detective', name: 'Detective', emoji: '🔎', color: 'sky', team: 'civilians', word: 'primary',
      knowsRole: true, canGuessWord: false, winsWhenVotedOut: false, description: '',
    }
    const jester: RoleDef = {
      id: 'jester', name: 'Jester', emoji: '🃏', color: 'lime', team: 'solo', word: 'secondary',
      knowsRole: true, canGuessWord: false, winsWhenVotedOut: true, description: '',
    }
    const c = cfg(8, { [IMPOSTER]: 1, detective: 1, jester: 1 }, { customRoles: [detective, jester] })
    expect(validateConfig(c).ok).toBe(true)
    const s = createGame(c, draw, seededRng(8))
    const d = s.players.find((p) => p.roleId === 'detective')!
    const j = s.players.find((p) => p.roleId === 'jester')!
    expect(d.word).toBe('Tea')
    expect(d.team).toBe('civilians')
    expect(j.word).toBe('Coffee')
    expect(j.team).toBe('solo')
  })
})

describe('validation', () => {
  it('rejects invalid configurations with clear messages', () => {
    expect(validateConfig(cfg(2, { [IMPOSTER]: 1 })).errors[0]).toMatch(/at least 3/)
    expect(validateConfig(cfg(5, { [IMPOSTER]: 5 })).ok).toBe(false)
    expect(validateConfig(cfg(6, { [IMPOSTER]: 3 })).errors.join()).toMatch(/majority/)
    expect(validateConfig(cfg(6, {})).errors.join()).toMatch(/imposter-side/)
    expect(validateConfig(cfg(6, { [IMPOSTER]: 1 }, { categoryIds: [] })).errors.join()).toMatch(/category/)
    expect(validateConfig(cfg(6, { ghost: 1 })).errors.join()).toMatch(/Unknown role/)
    const dupes = cfg(4, { [IMPOSTER]: 1 })
    dupes.players[1].name = ' player 1 '
    expect(validateConfig(dupes).errors.join()).toMatch(/different name/)
    const blank = cfg(4, { [IMPOSTER]: 1 })
    blank.players[2].name = '   '
    expect(validateConfig(blank).errors.join()).toMatch(/needs a name/)
  })

  it('allows an even split in single-vote mode with a warning', () => {
    const c = cfg(6, { [IMPOSTER]: 3 })
    c.rules = { ...c.rules, flow: 'single' }
    const v = validateConfig(c)
    expect(v.ok).toBe(true)
    expect(v.warnings.length).toBeGreaterThan(0)
  })

  it('createGame refuses an invalid config', () => {
    expect(() => createGame(cfg(2, { [IMPOSTER]: 1 }), draw, seededRng(1))).toThrow()
  })
})

describe('word pairs', () => {
  const src: WordSource = {
    id: 'food.drinks',
    categoryId: 'food',
    name: 'Drinks',
    clusters: [
      { words: ['Tea', 'Chai', 'Green Tea'], rel: 'extreme' },
      { words: ['Coffee', 'Espresso', 'Latte', 'Cappuccino'], rel: 'close' },
      { words: ['Lassi', 'Buttermilk'], rel: 'close' },
    ],
    pairs: [{ a: 'Tea', b: 'Coffee', rel: 'close' }],
  }

  it('is bidirectional: a pair goes either way', () => {
    const rng = seededRng(11)
    const seen = new Set<string>()
    for (let i = 0; i < 200; i++) {
      const d = drawFixed({ a: 'Tea', b: 'Coffee', direction: 'random' }, rng, 2)
      seen.add(`${d.primary}>${d.secondary}`)
    }
    expect(seen).toEqual(new Set(['Tea>Coffee', 'Coffee>Tea']))
  })

  it('a fixed-direction pair always gives civilians the first word', () => {
    const rng = seededRng(12)
    for (let i = 0; i < 100; i++) {
      const d = drawFixed({ a: 'Tea', b: 'Coffee', direction: 'fixed' }, rng, 2)
      expect(d.primary).toBe('Tea')
    }
  })

  it('library draws also randomize direction', () => {
    const one: WordSource = { ...src, clusters: [], pairs: [{ a: 'Tea', b: 'Coffee', rel: 'close' }] }
    const rng = seededRng(13)
    const prim = new Set<string>()
    for (let i = 0; i < 100; i++) prim.add(drawWords([one], { difficulty: 'medium', slots: 2 }, rng).primary)
    expect(prim).toEqual(new Set(['Tea', 'Coffee']))
  })

  it('hard difficulty uses only extreme/close/tricky relations', () => {
    const rng = seededRng(14)
    for (let i = 0; i < 200; i++) {
      const d = drawWords([src], { difficulty: 'hard', slots: 2 }, rng)
      expect(['extreme', 'close', 'tricky']).toContain(d.relation)
    }
  })

  it('easy difficulty prefers cross-cluster pairs', () => {
    const rng = seededRng(15)
    for (let i = 0; i < 100; i++) {
      const d = drawWords([src], { difficulty: 'easy', slots: 2 }, rng)
      expect(d.relation).toBe('moderate')
    }
  })

  it('never pairs a word with itself and finds three distinct words for undercover', () => {
    const rng = seededRng(16)
    for (let i = 0; i < 300; i++) {
      const d = drawWords([src], { difficulty: 'medium', slots: 3 }, rng)
      const words = [d.primary, d.secondary, d.tertiary].map((w) => w!.toLowerCase())
      expect(new Set(words).size).toBe(3)
    }
  })

  it('avoids recently used words when alternatives exist', () => {
    const rng = seededRng(17)
    const avoid = new Set(['tea', 'chai', 'green tea', 'coffee'])
    for (let i = 0; i < 100; i++) {
      const d = drawWords([src], { difficulty: 'medium', slots: 2, avoid }, rng)
      expect(avoid.has(d.primary.toLowerCase())).toBe(false)
      expect(avoid.has(d.secondary!.toLowerCase())).toBe(false)
    }
  })

  it('still produces a game when everything was used recently', () => {
    const avoid = new Set(['tea', 'chai', 'green tea', 'coffee', 'espresso', 'latte', 'cappuccino', 'lassi', 'buttermilk'])
    const d = drawWords([src], { difficulty: 'medium', slots: 2, avoid }, seededRng(18))
    expect(d.primary).toBeTruthy()
  })

  it('pair keys ignore order and case', () => {
    expect(pairKey('Tea', 'Coffee')).toBe(pairKey('coffee', 'TEA'))
  })
})

describe('game flow', () => {
  it('walks reveal → clues → discussion → voting → over', () => {
    let s = createGame(cfg(5, { [IMPOSTER]: 1 }), draw, seededRng(21))
    expect(s.phase).toBe('reveal')
    s = revealAll(s)
    expect(s.players.every((p) => p.seenWord)).toBe(true)
    expect(s.phase).toBe('clues')
    const turns = s.clueOrder.length * s.config.rules.clueRounds
    for (let i = 0; i < turns; i++) {
      expect(currentSpeaker(s)).not.toBeNull()
      s = nextClue(s)
    }
    expect(s.phase).toBe('discussion')
    s = startVoting(s)
    expect(s.phase).toBe('voting')
    const imp = idsByRole(s, IMPOSTER)[0]
    s = everyoneVotes(s, imp)
    s = resolveVotes(s, seededRng(1))
    expect(s.phase).toBe('elimination')
    expect(s.lastEliminated).toBe(imp)
    s = continueAfterElimination(s, seededRng(1))
    expect(s.phase).toBe('over')
    expect(s.outcome?.winner).toBe('civilians')
    expect(s.outcome?.reason).toBe('imposters-caught')
  })

  it('Mr. White never opens the clue round when the rule is on', () => {
    for (let seed = 1; seed < 60; seed++) {
      let s = createGame(cfg(5, { [MR_WHITE]: 1 }), draw, seededRng(seed))
      s = revealAll(s, seed)
      expect(currentSpeaker(s)!.word).not.toBeNull()
    }
  })

  it('voting out a civilian continues, then imposters win on parity', () => {
    let s = revealAll(createGame(cfg(4, { [IMPOSTER]: 1 }), draw, seededRng(22)))
    s = startVoting({ ...s, phase: 'discussion' })
    const civ = idsByRole(s, CIVILIAN)[0]
    s = resolveVotes(everyoneVotes(s, civ), seededRng(2))
    s = continueAfterElimination(s, seededRng(2))
    expect(s.phase).toBe('clues')
    expect(s.round).toBe(2)
    s = startVoting(s)
    const civ2 = s.players.find((p) => p.alive && p.roleId === CIVILIAN)!.id
    s = resolveVotes(everyoneVotes(s, civ2), seededRng(3))
    s = continueAfterElimination(s, seededRng(3))
    expect(s.phase).toBe('over')
    expect(s.outcome?.winner).toBe('imposters')
    expect(s.outcome?.reason).toBe('imposters-parity')
  })

  it('Mr. White can steal the win by guessing the word', () => {
    let s = revealAll(createGame(cfg(6, { [MR_WHITE]: 1 }), draw, seededRng(23)))
    s = startVoting({ ...s, phase: 'discussion' })
    const white = idsByRole(s, MR_WHITE)[0]
    s = resolveVotes(everyoneVotes(s, white), seededRng(4))
    s = continueAfterElimination(s, seededRng(4))
    expect(s.phase).toBe('guess')
    expect(s.pendingGuess).toBe(white)
    s = submitGuess(s, '  the TEA ', seededRng(4))
    expect(s.phase).toBe('over')
    expect(s.outcome?.reason).toBe('word-guessed')
    expect(s.outcome?.winner).toBe('imposters')
  })

  it('a wrong guess from the last imposter hands civilians the win', () => {
    let s = revealAll(createGame(cfg(6, { [MR_WHITE]: 1 }), draw, seededRng(24)))
    s = startVoting({ ...s, phase: 'discussion' })
    const white = idsByRole(s, MR_WHITE)[0]
    s = continueAfterElimination(resolveVotes(everyoneVotes(s, white), seededRng(5)), seededRng(5))
    s = submitGuess(s, 'Juice', seededRng(5))
    expect(s.outcome?.winner).toBe('civilians')
  })

  it('the group can override the guess judgement', () => {
    let s = revealAll(createGame(cfg(6, { [MR_WHITE]: 1 }), draw, seededRng(25)))
    s = startVoting({ ...s, phase: 'discussion' })
    const white = idsByRole(s, MR_WHITE)[0]
    s = continueAfterElimination(resolveVotes(everyoneVotes(s, white), seededRng(5)), seededRng(5))
    s = submitGuess(s, 'Chaai', seededRng(5), true)
    expect(s.outcome?.reason).toBe('word-guessed')
  })

  it('a Jester-style role wins alone when voted out', () => {
    const jester: RoleDef = {
      id: 'jester', name: 'Jester', emoji: '🃏', color: 'lime', team: 'solo', word: 'secondary',
      knowsRole: true, canGuessWord: false, winsWhenVotedOut: true, description: '',
    }
    let s = revealAll(createGame(cfg(7, { [IMPOSTER]: 1, jester: 1 }, { customRoles: [jester] }), draw, seededRng(26)))
    s = startVoting({ ...s, phase: 'discussion' })
    const j = idsByRole(s, 'jester')[0]
    s = continueAfterElimination(resolveVotes(everyoneVotes(s, j), seededRng(6)), seededRng(6))
    expect(s.outcome?.winner).toBe('solo')
    expect(s.outcome?.winnerIds).toEqual([j])
  })

  it('single-vote flow ends after one vote either way', () => {
    const c = cfg(6, { [IMPOSTER]: 1 })
    c.rules = { ...c.rules, flow: 'single', voteMethod: 'group' }
    let s = revealAll(createGame(c, draw, seededRng(27)))
    s = startVoting({ ...s, phase: 'discussion' })
    const civ = idsByRole(s, CIVILIAN)[0]
    s = continueAfterElimination(groupDecision(s, civ), seededRng(7))
    expect(s.outcome?.reason).toBe('single-missed')
    expect(s.outcome?.winner).toBe('imposters')
  })

  it('a majority of skips means nobody leaves', () => {
    let s = revealAll(createGame(cfg(5, { [IMPOSTER]: 1 }), draw, seededRng(28)))
    s = startVoting({ ...s, phase: 'discussion' })
    const voters = pendingVoters(s)
    voters.forEach((p, i) => (s = castVote(s, p.id, i < 3 ? 'skip' : voters[0].id === p.id ? voters[1].id : voters[0].id)))
    s = resolveVotes(s, seededRng(8))
    expect(s.lastEliminated).toBeNull()
    expect(s.votes.at(-1)!.result!.noElimination).toBe('skip')
    s = continueAfterElimination(s, seededRng(8))
    expect(s.round).toBe(2)
  })

  it('rejects illegal ballots', () => {
    let s = revealAll(createGame(cfg(5, { [IMPOSTER]: 1 }), draw, seededRng(29)))
    s = startVoting({ ...s, phase: 'discussion' })
    expect(() => castVote(s, 'p0', 'p0')).toThrow()
    s = { ...s, config: { ...s.config, rules: { ...s.config.rules, allowSkipVote: false } } }
    expect(() => castVote(s, 'p0', 'skip')).toThrow()
  })
})

describe('ties', () => {
  function tiedGame(rule: 'revote' | 'nobody' | 'random') {
    const c = cfg(4, { [IMPOSTER]: 1 })
    c.rules = { ...c.rules, tieRule: rule }
    let s = revealAll(createGame(c, draw, seededRng(30)))
    s = startVoting({ ...s, phase: 'discussion' })
    // p0,p1 vote p2 ; p2,p3 vote p1  → tie between p1 and p2
    s = castVote(s, 'p0', 'p2')
    s = castVote(s, 'p1', 'p2')
    s = castVote(s, 'p2', 'p1')
    s = castVote(s, 'p3', 'p1')
    return resolveVotes(s, seededRng(9))
  }

  it('revote narrows the ballot to the tied players', () => {
    const s = tiedGame('revote')
    expect(s.phase).toBe('voting')
    const v = s.votes.at(-1)!
    expect(v.isRevote).toBe(true)
    expect(v.candidates.sort()).toEqual(['p1', 'p2'])
  })

  it('a second tie in the revote eliminates nobody', () => {
    let s = tiedGame('revote')
    s = castVote(s, 'p0', 'p2')
    s = castVote(s, 'p1', 'p2')
    s = castVote(s, 'p2', 'p1')
    s = castVote(s, 'p3', 'p1')
    s = resolveVotes(s, seededRng(10))
    expect(s.phase).toBe('elimination')
    expect(s.lastEliminated).toBeNull()
  })

  it('nobody rule skips elimination, random rule picks one of the tied', () => {
    expect(tiedGame('nobody').lastEliminated).toBeNull()
    expect(['p1', 'p2']).toContain(tiedGame('random').lastEliminated)
  })
})

describe('secrecy and scoring', () => {
  it('a player view never contains other players’ words or hidden roles', () => {
    const s = revealAll(createGame(cfg(8, { [IMPOSTER]: 2, [MR_WHITE]: 1 }), draw, seededRng(31)))
    for (const p of s.players) {
      const v = viewFor(s, p.id)
      const json = JSON.stringify(v.players)
      expect(json).not.toMatch(/Tea|Coffee/)
      expect(v.players.every((x) => x.roleName === null)).toBe(true)
      expect(v.me.word).toBe(p.word)
    }
  })

  it('awards more points to an imposter-side win', () => {
    let s = revealAll(createGame(cfg(5, { [IMPOSTER]: 1 }), draw, seededRng(32)))
    s = endEarly(s)
    const pts = scoreGame(s)
    const imp = idsByRole(s, IMPOSTER)[0]
    expect(pts[imp]).toBe(2)
    expect(Object.values(pts).reduce((a, b) => a + b)).toBe(2)
  })
})

describe('guess matching', () => {
  it('is lenient about case, accents, articles and small typos', () => {
    expect(isCorrectGuess('tea', 'Tea')).toBe(true)
    expect(isCorrectGuess('Shahrukh Khan', 'Shah Rukh Khan')).toBe(true)
    expect(isCorrectGuess('Pokemon', 'Pokémon')).toBe(true)
    expect(isCorrectGuess('the eiffel tower', 'Eiffel Tower')).toBe(true)
    expect(isCorrectGuess('Samosas', 'Samosa')).toBe(true)
    expect(isCorrectGuess('Burger', 'Pizza')).toBe(false)
    expect(isCorrectGuess('Te', 'Tea')).toBe(false)
  })
})
