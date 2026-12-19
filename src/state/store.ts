import { create } from 'zustand'
import {
  autoRoleCounts,
  castVote,
  confirmReveal,
  continueAfterElimination,
  createGame,
  drawFixed,
  drawWords,
  effectiveRoles,
  endEarly,
  getMode,
  groupDecision,
  makeConfig,
  nextClue,
  resolveVotes,
  rollTwist,
  rulesForMode,
  scoreGame,
  secureRng,
  skipToDiscussion,
  slotsNeeded,
  oddWordIsBlind,
  startVoting,
  submitGuess,
  uid,
  validateConfig,
  wordOfTheDay,
  seededRng,
  type Ballot,
  type Difficulty,
  type GameConfig,
  type GameState,
  type PlayerRef,
  type RoleDef,
  type Rules,
  type WordDraw,
} from '../engine'
import { MemoryBackend, openDatabase, type Backend, type StoreName } from '../storage/db'
import {
  DEFAULT_SETTINGS,
  type Collection,
  type CustomPair,
  type FavouritePair,
  type GameRecord,
  type Group,
  type Player,
  type Session,
  type Settings,
  type StoredData,
  type UsageProfile,
} from '../storage/models'
import { avoidSet, emptyProfile, recordPlay, sourceWeights } from '../personalization/engine'
import { builtInExtensions, customSources, favouritesSource, resolveSources } from './sources'
import { buildExport, mergeImport } from '../storage/importExport'
import { avatarFor, colorFor } from '../lib/avatars'
import { allSources, loadAllCategories } from '../data/library'

/* ---------------- Routes ---------------- */

export type RouteName =
  | 'welcome'
  | 'home'
  | 'setup'
  | 'setup-players'
  | 'setup-roles'
  | 'setup-categories'
  | 'setup-difficulty'
  | 'setup-rules'
  | 'play'
  | 'stats'
  | 'history'
  | 'game'
  | 'library'
  | 'collection'
  | 'pair'
  | 'groups'
  | 'group'
  | 'players'
  | 'player'
  | 'settings'
  | 'about'

export interface Route {
  name: RouteName
  params?: Record<string, string>
}

export const TAB_ROUTES: RouteName[] = ['home', 'library', 'groups', 'stats', 'settings']

export interface Dialog {
  title: string
  body?: string
  confirm: string
  cancel?: string
  tone?: 'danger' | 'default'
  resolve: (ok: boolean) => void
}

export interface Toast {
  id: number
  text: string
}

export interface Draft {
  config: GameConfig
  groupId: string | null
}

export const DEFAULT_CATEGORIES = [
  'food.drinks',
  'food.street-food',
  'food.desserts',
  'life.animals',
  'life.professions',
  'life.household',
  'ent.bollywood-movies',
  'life.countries',
  'life.sports',
]

function defaultPlayers(n = 4): PlayerRef[] {
  return Array.from({ length: n }, (_, i) => ({ id: uid(), name: `Player ${i + 1}`, avatar: avatarFor(i), color: colorFor(i) }))
}

function defaultDraft(): Draft {
  return { config: makeConfig(defaultPlayers(), 'classic', { categoryIds: DEFAULT_CATEGORIES }), groupId: null }
}

const EMPTY_DATA: StoredData = {
  players: [],
  groups: [],
  collections: [],
  pairs: [],
  games: [],
  favourites: [],
  customRoles: [],
  usage: {},
  settings: DEFAULT_SETTINGS,
}

let db: Backend = new MemoryBackend()

function persist(store: StoreName, value: object, key?: string) {
  db.put(store, value, key).catch((e) => console.warn('save failed', e))
}
function unpersist(store: StoreName, key: string) {
  db.delete(store, key).catch((e) => console.warn('delete failed', e))
}

/* ---------------- Store ---------------- */

interface AppState {
  ready: boolean
  persistent: boolean
  data: StoredData
  route: Route
  stack: Route[]
  draft: Draft
  session: Session | null
  starting: boolean
  startError: string | null
  toast: Toast | null
  dialog: Dialog | null
  wotd: WordDraw | null

  init(): Promise<void>
  go(name: RouteName, params?: Record<string, string>): void
  back(): void
  tab(name: RouteName): void
  notify(text: string): void
  confirm(d: Omit<Dialog, 'resolve'>): Promise<boolean>
  closeDialog(ok: boolean): void

  updateSettings(patch: Partial<Settings>): void

  upsertPlayer(p: Player): void
  deletePlayer(id: string): void
  upsertGroup(g: Group): void
  deleteGroup(id: string): void
  saveDraftAsGroup(name: string, emoji: string): Group
  loadGroup(id: string): void

  upsertCollection(c: Collection): void
  deleteCollection(id: string): void
  upsertPair(p: CustomPair): void
  deletePair(id: string): void
  toggleFavourite(f: Omit<FavouritePair, 'addedAt'>): void
  upsertRole(r: RoleDef): void
  deleteRole(id: string): void

  setDraft(patch: Partial<GameConfig>): void
  setDraftPlayers(players: PlayerRef[]): void
  setMode(modeId: string): void
  setRoleCount(roleId: string, n: number): void
  setAutoRoles(on: boolean): void
  setRules(patch: Partial<Rules>): void
  resetDraft(): void

  startSession(opts?: { fixedPair?: GameConfig['fixedPair'] }): Promise<boolean>
  nextGame(): Promise<boolean>
  play(fn: (g: GameState) => GameState): void
  endSession(): void
  computeWordOfTheDay(): Promise<void>

  exportJson(opts: { includeGroups: boolean; collectionIds?: string[] }): string
  importJson(raw: string): string
  resetAll(): Promise<void>
  resetPersonalization(): void
}

export const useApp = create<AppState>((set, get) => ({
  ready: false,
  persistent: false,
  data: EMPTY_DATA,
  route: { name: 'home' },
  stack: [{ name: 'home' }],
  draft: defaultDraft(),
  session: null,
  starting: false,
  startError: null,
  toast: null,
  dialog: null,
  wotd: null,

  async init() {
    db = await openDatabase()
    const kv = <T,>(k: string) => db.get<T>('kv', k)
    const [players, groups, collections, pairs, games, settings, favourites, customRoles, usage, draft, session] = await Promise.all([
      db.getAll<Player>('players'),
      db.getAll<Group>('groups'),
      db.getAll<Collection>('collections'),
      db.getAll<CustomPair>('pairs'),
      db.getAll<GameRecord>('games'),
      kv<Settings>('settings'),
      kv<FavouritePair[]>('favourites'),
      kv<RoleDef[]>('customRoles'),
      kv<Record<string, UsageProfile>>('usage'),
      kv<Draft>('draft'),
      kv<Session>('session'),
    ])
    const s = { ...DEFAULT_SETTINGS, ...settings }
    const start: Route = s.onboarded ? { name: 'home' } : { name: 'welcome' }
    set({
      ready: true,
      persistent: db.persistent,
      data: {
        players,
        groups,
        collections,
        pairs,
        games: games.sort((a, b) => b.endedAt - a.endedAt),
        favourites: favourites ?? [],
        customRoles: customRoles ?? [],
        usage: usage ?? {},
        settings: s,
      },
      draft: draft?.config?.rules ? { ...draft, config: { ...draft.config, rules: { ...rulesForMode('classic'), ...draft.config.rules } } } : defaultDraft(),
      session: session && session.game?.phase ? session : null,
      route: start,
      stack: [start],
    })
  },

  go(name, params) {
    const route = { name, params }
    set((s) => ({ route, stack: [...s.stack, route] }))
  },
  back() {
    set((s) => {
      if (s.stack.length <= 1) return s
      const stack = s.stack.slice(0, -1)
      return { stack, route: stack[stack.length - 1] }
    })
  },
  tab(name) {
    set({ route: { name }, stack: [{ name }] })
  },
  notify(text) {
    const id = Date.now()
    set({ toast: { id, text } })
    setTimeout(() => get().toast?.id === id && set({ toast: null }), 2600)
  },
  confirm(d) {
    return new Promise((resolve) => set({ dialog: { ...d, resolve } }))
  },
  closeDialog(ok) {
    get().dialog?.resolve(ok)
    set({ dialog: null })
  },

  updateSettings(patch) {
    const settings = { ...get().data.settings, ...patch }
    set((s) => ({ data: { ...s.data, settings } }))
    persist('kv', settings, 'settings')
  },

  upsertPlayer(p) {
    set((s) => ({ data: { ...s.data, players: upsert(s.data.players, p) } }))
    persist('players', p)
  },
  deletePlayer(id) {
    set((s) => {
      const groups = s.data.groups.map((g) => (g.playerIds.includes(id) ? { ...g, playerIds: g.playerIds.filter((x) => x !== id) } : g))
      groups.forEach((g) => persist('groups', g))
      return { data: { ...s.data, players: s.data.players.filter((p) => p.id !== id), groups } }
    })
    unpersist('players', id)
  },
  upsertGroup(g) {
    set((s) => ({ data: { ...s.data, groups: upsert(s.data.groups, g) } }))
    persist('groups', g)
  },
  deleteGroup(id) {
    set((s) => ({ data: { ...s.data, groups: s.data.groups.filter((g) => g.id !== id) }, draft: s.draft.groupId === id ? { ...s.draft, groupId: null } : s.draft }))
    unpersist('groups', id)
  },
  saveDraftAsGroup(name, emoji) {
    const { draft, data } = get()
    // Reuse existing player profiles by name so stats follow people across groups.
    const playerIds: string[] = []
    const refs: PlayerRef[] = []
    for (const [i, ref] of draft.config.players.entries()) {
      const existing = data.players.find((p) => p.id === ref.id) ?? data.players.find((p) => p.name.toLowerCase() === ref.name.trim().toLowerCase())
      const player: Player = existing
        ? { ...existing, name: ref.name.trim(), avatar: ref.avatar }
        : { id: ref.id, name: ref.name.trim(), avatar: ref.avatar || avatarFor(i), color: ref.color ?? colorFor(i), createdAt: Date.now() }
      get().upsertPlayer(player)
      playerIds.push(player.id)
      refs.push({ id: player.id, name: player.name, avatar: player.avatar, color: player.color })
    }
    const group: Group = {
      id: draft.groupId ?? uid(),
      name: name.trim() || 'My group',
      emoji,
      playerIds,
      favouriteCategories: draft.config.categoryIds,
      collectionIds: draft.config.categoryIds.filter((c) => c.startsWith('c:')).map((c) => c.slice(2)),
      difficulty: draft.config.difficulty,
      modeId: draft.config.modeId,
      roleCounts: draft.config.roleCounts,
      rules: draft.config.rules,
      createdAt: data.groups.find((g) => g.id === draft.groupId)?.createdAt ?? Date.now(),
      lastPlayedAt: data.groups.find((g) => g.id === draft.groupId)?.lastPlayedAt,
    }
    get().upsertGroup(group)
    const nextDraft = { config: { ...draft.config, players: refs }, groupId: group.id }
    set({ draft: nextDraft })
    persist('kv', nextDraft, 'draft')
    return group
  },
  loadGroup(id) {
    const { data } = get()
    const g = data.groups.find((x) => x.id === id)
    if (!g) return
    const players = g.playerIds
      .map((pid) => data.players.find((p) => p.id === pid))
      .filter(Boolean)
      .map((p) => ({ id: p!.id, name: p!.name, avatar: p!.avatar, color: p!.color }))
    const modeId = g.modeId ?? 'classic'
    const config = makeConfig(players, modeId, {
      categoryIds: g.favouriteCategories.length ? g.favouriteCategories : DEFAULT_CATEGORIES,
      difficulty: g.difficulty ?? getMode(modeId).difficulty ?? 'medium',
      rules: g.rules ? { ...rulesForMode(modeId), ...g.rules } : rulesForMode(modeId),
      customRoles: data.customRoles,
    })
    if (g.roleCounts && validateConfig({ ...config, roleCounts: g.roleCounts, autoRoles: false }).ok) {
      config.roleCounts = g.roleCounts
      config.autoRoles = false
    }
    const draft = { config, groupId: g.id }
    set({ draft })
    persist('kv', draft, 'draft')
  },

  upsertCollection(c) {
    set((s) => ({ data: { ...s.data, collections: upsert(s.data.collections, c) } }))
    persist('collections', c)
  },
  deleteCollection(id) {
    const { data } = get()
    const doomed = new Set([id, ...data.collections.filter((c) => c.parentId === id).map((c) => c.id)])
    const pairs = data.pairs.filter((p) => !(p.collectionId && doomed.has(p.collectionId)))
    data.pairs.filter((p) => p.collectionId && doomed.has(p.collectionId)).forEach((p) => unpersist('pairs', p.id))
    doomed.forEach((d) => unpersist('collections', d))
    set((s) => ({
      data: { ...s.data, collections: s.data.collections.filter((c) => !doomed.has(c.id)), pairs },
      draft: { ...s.draft, config: { ...s.draft.config, categoryIds: s.draft.config.categoryIds.filter((c) => !doomed.has(c.replace(/^c:/, ''))) } },
    }))
  },
  upsertPair(p) {
    set((s) => ({ data: { ...s.data, pairs: upsert(s.data.pairs, p) } }))
    persist('pairs', p)
  },
  deletePair(id) {
    set((s) => ({ data: { ...s.data, pairs: s.data.pairs.filter((p) => p.id !== id) } }))
    unpersist('pairs', id)
  },
  toggleFavourite(f) {
    const favs = get().data.favourites
    const exists = favs.some((x) => x.key === f.key)
    const favourites = exists ? favs.filter((x) => x.key !== f.key) : [{ ...f, addedAt: Date.now() }, ...favs]
    set((s) => ({ data: { ...s.data, favourites } }))
    persist('kv', favourites, 'favourites')
    get().notify(exists ? 'Removed from favourites' : 'Saved to favourites')
  },
  upsertRole(r) {
    const customRoles = upsert(get().data.customRoles, r)
    set((s) => ({ data: { ...s.data, customRoles }, draft: { ...s.draft, config: { ...s.draft.config, customRoles } } }))
    persist('kv', customRoles, 'customRoles')
  },
  deleteRole(id) {
    const customRoles = get().data.customRoles.filter((r) => r.id !== id)
    set((s) => {
      const roleCounts = { ...s.draft.config.roleCounts }
      delete roleCounts[id]
      return { data: { ...s.data, customRoles }, draft: { ...s.draft, config: { ...s.draft.config, customRoles, roleCounts } } }
    })
    persist('kv', customRoles, 'customRoles')
  },

  setDraft(patch) {
    set((s) => {
      const draft = { ...s.draft, config: { ...s.draft.config, ...patch } }
      persist('kv', draft, 'draft')
      return { draft }
    })
  },
  setDraftPlayers(players) {
    const { config } = get().draft
    const patch: Partial<GameConfig> = { players }
    if (config.autoRoles) patch.roleCounts = autoRoleCounts(config.modeId, Math.max(3, players.length))
    get().setDraft(patch)
  },
  setMode(modeId) {
    const { config } = get().draft
    const mode = getMode(modeId)
    get().setDraft({
      modeId,
      rules: modeId === 'custom' ? config.rules : rulesForMode(modeId),
      difficulty: mode.difficulty ?? (config.difficulty === 'chaos' ? 'medium' : config.difficulty),
      chaos: !!mode.chaos,
      autoRoles: true,
      roleCounts: autoRoleCounts(modeId, Math.max(3, config.players.length)),
    })
  },
  setRoleCount(roleId, n) {
    const counts = { ...get().draft.config.roleCounts, [roleId]: Math.max(0, n) }
    if (counts[roleId] === 0) delete counts[roleId]
    get().setDraft({ roleCounts: counts, autoRoles: false })
  },
  setAutoRoles(on) {
    const { config } = get().draft
    get().setDraft(on ? { autoRoles: true, roleCounts: autoRoleCounts(config.modeId, Math.max(3, config.players.length)) } : { autoRoles: false })
  },
  setRules(patch) {
    get().setDraft({ rules: { ...get().draft.config.rules, ...patch } })
  },
  resetDraft() {
    const d = defaultDraft()
    set({ draft: d })
    persist('kv', d, 'draft')
  },

  async startSession(opts) {
    set({ starting: true, startError: null })
    try {
      const { draft, data } = get()
      const config: GameConfig = { ...draft.config, customRoles: data.customRoles, fixedPair: opts?.fixedPair }
      const game = await buildGame(config, data, draft.groupId)
      const session: Session = { id: uid(), groupId: draft.groupId, config, gameNumber: 1, scores: {}, game, recorded: false }
      set({ session, starting: false })
      persist('kv', session, 'session')
      get().go('play')
      return true
    } catch (e) {
      set({ starting: false, startError: e instanceof Error ? e.message : String(e) })
      return false
    }
  },

  async nextGame() {
    const { session, data } = get()
    if (!session) return false
    set({ starting: true, startError: null })
    try {
      let config = { ...session.config, fixedPair: undefined }
      if (config.autoRoles || config.chaos) config = { ...config, roleCounts: autoRoleCounts(config.modeId, config.players.length, secureRng) }
      const game = await buildGame(config, data, session.groupId)
      const next: Session = { ...session, config, gameNumber: session.gameNumber + 1, game, recorded: false }
      set({ session: next, starting: false })
      persist('kv', next, 'session')
      return true
    } catch (e) {
      set({ starting: false, startError: e instanceof Error ? e.message : String(e) })
      return false
    }
  },

  play(fn) {
    const { session } = get()
    if (!session) return
    let game: GameState
    try {
      game = fn(session.game)
    } catch (e) {
      get().notify(e instanceof Error ? e.message : String(e))
      return
    }
    let next: Session = { ...session, game }
    if (game.phase === 'over' && !session.recorded) next = recordFinishedGame(next, get, set)
    set({ session: next })
    persist('kv', next, 'session')
  },

  endSession() {
    set({ session: null })
    unpersist('kv', 'session')
    get().tab('home')
  },

  async computeWordOfTheDay() {
    if (get().wotd) return
    await loadAllCategories()
    const fam = get().data.settings.familyFriendly
    const sources = allSources().filter((s) => !fam || !s.id.startsWith('fun.party'))
    set({ wotd: wordOfTheDay(sources, new Date(), seededRng) })
  },

  exportJson(opts) {
    return JSON.stringify(buildExport(get().data, opts), null, 2)
  },
  importJson(raw) {
    const res = mergeImport(raw, get().data)
    set((s) => ({ data: { ...s.data, ...res.data } }))
    res.data.collections.forEach((c) => persist('collections', c))
    res.data.pairs.forEach((p) => persist('pairs', p))
    res.data.players.forEach((p) => persist('players', p))
    res.data.groups.forEach((g) => persist('groups', g))
    persist('kv', res.data.favourites, 'favourites')
    persist('kv', res.data.customRoles, 'customRoles')
    const a = res.added
    const parts = [
      a.collections && `${a.collections} collection${a.collections === 1 ? '' : 's'}`,
      a.pairs && `${a.pairs} pair${a.pairs === 1 ? '' : 's'}`,
      a.favourites && `${a.favourites} favourite${a.favourites === 1 ? '' : 's'}`,
      a.groups && `${a.groups} group${a.groups === 1 ? '' : 's'}`,
      a.players && `${a.players} player${a.players === 1 ? '' : 's'}`,
      a.roles && `${a.roles} role${a.roles === 1 ? '' : 's'}`,
    ].filter(Boolean)
    return parts.length ? `Imported ${parts.join(', ')}.` : 'Everything in that file was already here.'
  },

  resetPersonalization() {
    set((s) => ({ data: { ...s.data, usage: {} } }))
    persist('kv', {}, 'usage')
  },

  async resetAll() {
    for (const s of ['kv', 'players', 'groups', 'collections', 'pairs', 'games'] as StoreName[]) await db.clear(s)
    set({ data: { ...EMPTY_DATA, settings: { ...DEFAULT_SETTINGS, onboarded: true } }, draft: defaultDraft(), session: null, wotd: null })
    persist('kv', { ...DEFAULT_SETTINGS, onboarded: true }, 'settings')
    get().tab('home')
  },
}))

function upsert<T extends { id: string }>(list: T[], item: T): T[] {
  const i = list.findIndex((x) => x.id === item.id)
  if (i < 0) return [...list, item]
  const out = list.slice()
  out[i] = item
  return out
}

/** Pick words with personalization, then deal a fresh game. */
async function buildGame(config: GameConfig, data: StoredData, groupId: string | null): Promise<GameState> {
  const v = validateConfig(config)
  if (!v.ok) throw new Error(v.errors[0])
  const rng = secureRng
  const twist = config.chaos ? rollTwist(rng) : null
  const roles = effectiveRoles(config.customRoles, config.rules)
  const slots = slotsNeeded(config, roles)
  let draw: WordDraw
  if (config.fixedPair) {
    draw = drawFixed(config.fixedPair, rng, slots)
  } else {
    const custom = customSources(data.collections, data.pairs)
    const fav = favouritesSource(data.favourites, data.pairs)
    const wild = twist?.id === 'wild'
    const { selected, universe } = await resolveSources(
      config.categoryIds,
      custom,
      fav,
      { familyFriendly: data.settings.familyFriendly, everything: wild },
      builtInExtensions(data.collections, data.pairs),
    )
    if (!selected.length) throw new Error('None of the chosen categories has words yet. Pick another category or add words to your collection.')
    const st = data.settings
    const groupProfile = data.usage[groupId ?? 'global']
    const weights = st.personalization
      ? sourceWeights(groupProfile, selected.map((s) => s.id), new Set(data.groups.find((g) => g.id === groupId)?.favouriteCategories ?? []), st.personalizationStrength)
      : undefined
    const avoid = st.avoidRepeats ? avoidSet([groupProfile, data.usage.global], st.repeatWindow) : undefined
    const difficulty: Difficulty = wild ? 'chaos' : config.difficulty
    draw = drawWords(selected, { difficulty, slots, avoid, weights, universe, blind: oddWordIsBlind(config, roles) }, rng)
  }
  return createGame(config, draw, rng, twist, recentSpecialRoles(data.games, config.players.map((p) => p.id)))
}

/**
 * Who had a special role in the last two games of this sitting (finished within the last six hours), as
 * player id → 1 (previous game) or 2 (the one before). Lets the deal spread roles around.
 */
export function recentSpecialRoles(games: GameRecord[], playerIds: string[], now = Date.now()): Record<string, number> {
  const ids = new Set(playerIds)
  const recent = games
    .filter((g) => now - g.endedAt < 6 * 60 * 60 * 1000 && g.players.some((p) => ids.has(p.id)))
    .sort((a, b) => b.endedAt - a.endedAt)
    .slice(0, 2)
  const out: Record<string, number> = {}
  recent.forEach((g, i) => {
    for (const p of g.players) if (ids.has(p.id) && p.roleId !== 'civilian' && out[p.id] === undefined) out[p.id] = i + 1
  })
  return out
}

function recordFinishedGame(session: Session, get: () => AppState, set: (p: Partial<AppState> | ((s: AppState) => Partial<AppState>)) => void): Session {
  const g = session.game
  const points = scoreGame(g)
  const scores = { ...session.scores }
  for (const [id, p] of Object.entries(points)) scores[id] = (scores[id] ?? 0) + p
  const record: GameRecord = {
    id: g.id,
    sessionId: session.id,
    groupId: session.groupId,
    startedAt: g.startedAt,
    endedAt: g.endedAt ?? Date.now(),
    modeId: g.config.modeId,
    difficulty: g.config.difficulty,
    sourceId: g.draw.sourceId,
    sourceLabel: g.draw.label,
    categoryId: g.draw.categoryId,
    words: { primary: g.draw.primary, secondary: g.draw.secondary, tertiary: g.draw.tertiary },
    players: g.players.map((p) => ({
      id: p.id,
      name: p.name,
      avatar: p.avatar,
      roleId: p.roleId,
      roleName: g.roles[p.roleId]?.name ?? p.roleId,
      team: p.team,
      word: p.word,
      alive: p.alive,
      won: g.outcome?.winnerIds.includes(p.id) ?? false,
      points: points[p.id] ?? 0,
    })),
    winner: g.outcome!.winner,
    reason: g.outcome!.reason,
    rounds: g.round,
    twist: g.twist?.title ?? null,
  }
  const { data } = get()
  const played = {
    sourceId: g.draw.sourceId,
    difficulty: g.config.difficulty,
    modeId: g.config.modeId,
    words: [g.draw.primary, g.draw.secondary, g.draw.tertiary].filter(Boolean) as string[],
  }
  const usage = { ...data.usage }
  usage.global = recordPlay(usage.global ?? emptyProfile('global'), played)
  if (session.groupId) usage[session.groupId] = recordPlay(usage[session.groupId] ?? emptyProfile(session.groupId), played)
  const groups = data.groups.map((x) => (x.id === session.groupId ? { ...x, lastPlayedAt: Date.now() } : x))
  const grp = groups.find((x) => x.id === session.groupId)
  if (grp) persist('groups', grp)
  persist('games', record)
  persist('kv', usage, 'usage')
  set((s) => ({ data: { ...s.data, games: [record, ...s.data.games], usage, groups } }))
  return { ...session, scores, recorded: true }
}

/* ---------------- Game action shortcuts for the UI ---------------- */

export const gameActions = {
  confirmReveal: () => useApp.getState().play((g) => confirmReveal(g, secureRng)),
  nextClue: () => useApp.getState().play(nextClue),
  skipToDiscussion: () => useApp.getState().play(skipToDiscussion),
  startVoting: () => useApp.getState().play(startVoting),
  castVote: (voter: string, ballot: Ballot) => useApp.getState().play((g) => castVote(g, voter, ballot)),
  resolveVotes: () => useApp.getState().play((g) => resolveVotes(g, secureRng)),
  groupDecision: (target: string | null) => useApp.getState().play((g) => groupDecision(g, target)),
  continue: () => useApp.getState().play((g) => continueAfterElimination(g, secureRng)),
  submitGuess: (guess: string, override?: boolean) => useApp.getState().play((g) => submitGuess(g, guess, secureRng, override)),
  endEarly: () => useApp.getState().play(endEarly),
}

/** Back that keeps the browser/Android history in step with the in-app stack. */
export function navBack() {
  const s = useApp.getState()
  if (!__SINGLE_FILE__ && (history.state as { imp?: number } | null)?.imp && s.stack.length > 1) history.back()
  else s.back()
}
