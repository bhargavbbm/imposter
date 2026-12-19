import { useEffect, useState } from 'react'
import { Pencil, Play, Trash2, UserMinus, UserPlus } from 'lucide-react'
import { useApp, navBack } from '../../../state/store'
import { uid, DIFFICULTIES, GAME_MODES, type Difficulty } from '../../../engine'
import { loadAllCategories, findSubcategory } from '../../../data/library'
import { AVATARS, colorFor } from '../../../lib/avatars'
import { Avatar, Button, Chip, EmptyState, IconButton, List, Row, Screen, Section, TextField, TopBar } from '../../components/kit'
import { SaveGroupSheet } from '../setup/Setup'
import { TEAM_LABEL, plural, timeAgo, pairTitle } from '../../format'
import { topSources, preferredDifficulty } from '../../../personalization/engine'
import type { Group } from '../../../storage/models'

export default function GroupDetail() {
  const id = useApp((s) => s.route.params?.id)
  const data = useApp((s) => s.data)
  const upsertGroup = useApp((s) => s.upsertGroup)
  const upsertPlayer = useApp((s) => s.upsertPlayer)
  const deleteGroup = useApp((s) => s.deleteGroup)
  const loadGroup = useApp((s) => s.loadGroup)
  const confirm = useApp((s) => s.confirm)
  const go = useApp((s) => s.go)
  const [renaming, setRenaming] = useState(false)
  const [newName, setNewName] = useState('')
  const [, setLib] = useState(0)
  useEffect(() => {
    void loadAllCategories().then(() => setLib(1))
  }, [])

  const g = data.groups.find((x) => x.id === id)
  if (!g)
    return (
      <Screen>
        <TopBar title="Group" />
        <EmptyState emoji="🤷" title="Group not found" />
      </Screen>
    )
  const save = (patch: Partial<Group>) => upsertGroup({ ...g, ...patch })
  const members = g.playerIds.map((pid) => data.players.find((p) => p.id === pid)).filter(Boolean) as typeof data.players
  const others = data.players.filter((p) => !g.playerIds.includes(p.id))
  const games = data.games.filter((x) => x.groupId === g.id)
  const profile = data.usage[g.id]
  const learned = topSources(profile, 5)
  const usual = preferredDifficulty(profile)
  const name = (sid: string) => (sid === 'fav' ? '⭐ Favourites' : sid.startsWith('c:') ? data.collections.find((c) => `c:${c.id}` === sid)?.name : findSubcategory(sid) ? `${findSubcategory(sid)!.emoji} ${findSubcategory(sid)!.name}` : undefined)

  const addNew = () => {
    const n = newName.trim()
    if (!n) return
    const existing = data.players.find((p) => p.name.toLowerCase() === n.toLowerCase())
    const p = existing ?? { id: uid(), name: n.slice(0, 24), avatar: AVATARS[(data.players.length * 7) % AVATARS.length], color: colorFor(data.players.length), createdAt: Date.now() }
    if (!existing) upsertPlayer(p)
    if (!g.playerIds.includes(p.id)) save({ playerIds: [...g.playerIds, p.id] })
    setNewName('')
  }

  return (
    <Screen>
      <TopBar
        title={`${g.emoji} ${g.name}`}
        subtitle={`${plural(members.length, 'player')}, ${plural(games.length, 'game')}`}
        right={
          <IconButton label="Rename group" onClick={() => setRenaming(true)}>
            <Pencil size={20} />
          </IconButton>
        }
      />
      <Section>
        <Button
          size="xl"
          block
          icon={<Play size={22} fill="currentColor" />}
          disabled={members.length < 3}
          onClick={() => {
            loadGroup(g.id)
            go('setup')
          }}
        >
          {members.length < 3 ? 'Add at least 3 players' : `Play with ${g.name}`}
        </Button>
      </Section>

      <Section title="Players">
        <List>
          {members.map((p) => (
            <div key={p.id} className="flex items-center gap-1 pr-2">
              <button type="button" onClick={() => go('player', { id: p.id })} className="pressable flex min-h-[60px] min-w-0 flex-1 items-center gap-3 px-4 py-2.5 text-left">
                <Avatar emoji={p.avatar} color={p.color} size={40} />
                <span className="t-label truncate text-[16px]">{p.name}</span>
              </button>
              <IconButton label={`Remove ${p.name} from group`} className="text-faint" onClick={() => save({ playerIds: g.playerIds.filter((x) => x !== p.id) })}>
                <UserMinus size={19} />
              </IconButton>
            </div>
          ))}
        </List>
        <form className="mt-3 flex gap-2" onSubmit={(e) => (e.preventDefault(), addNew())}>
          <TextField className="min-w-0 flex-1" value={newName} onChange={setNewName} placeholder="Add a player" maxLength={24} />
          <Button type="submit" icon={<UserPlus size={18} />}>
            Add
          </Button>
        </form>
        {others.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-2">
            {others.slice(0, 20).map((p) => (
              <Chip key={p.id} onClick={() => save({ playerIds: [...g.playerIds, p.id] })}>
                + {p.avatar} {p.name}
              </Chip>
            ))}
          </div>
        )}
      </Section>

      <Section title="Preferences" hint="Used when you start a game with this group">
        <div className="card space-y-4 p-4">
          <div>
            <p className="t-label mb-2 text-[14px] text-muted">Mode</p>
            <div className="flex flex-wrap gap-2">
              {GAME_MODES.map((m) => (
                <Chip key={m.id} selected={(g.modeId ?? 'classic') === m.id} onClick={() => save({ modeId: m.id, rules: undefined, roleCounts: undefined })}>
                  {m.emoji} {m.name}
                </Chip>
              ))}
            </div>
          </div>
          <div>
            <p className="t-label mb-2 text-[14px] text-muted">Difficulty {usual && <span className="font-normal">(usually {usual})</span>}</p>
            <div className="flex flex-wrap gap-2">
              {DIFFICULTIES.map((d) => (
                <Chip key={d.id} selected={g.difficulty === d.id} onClick={() => save({ difficulty: d.id as Difficulty })}>
                  {d.emoji} {d.name}
                </Chip>
              ))}
            </div>
          </div>
          <div>
            <p className="t-label mb-2 text-[14px] text-muted">Favourite categories</p>
            <div className="flex flex-wrap gap-2">
              {g.favouriteCategories.map((sid) => {
                const n = name(sid)
                return n ? (
                  <Chip key={sid} selected onClick={() => save({ favouriteCategories: g.favouriteCategories.filter((x) => x !== sid) })}>
                    {n} ✕
                  </Chip>
                ) : null
              })}
              {learned
                .filter((sid) => !g.favouriteCategories.includes(sid))
                .map((sid) => {
                  const n = name(sid)
                  return n ? (
                    <Chip key={sid} onClick={() => save({ favouriteCategories: [...g.favouriteCategories, sid] })}>
                      + {n}
                    </Chip>
                  ) : null
                })}
            </div>
            <p className="mt-2 text-[13px] text-muted">Favourites are picked more often. Suggestions come from what you play.</p>
          </div>
        </div>
      </Section>

      {games.length > 0 && (
        <Section title="Game history" action={<button className="t-label text-[14px] text-muted" onClick={() => go('history')}>All games</button>}>
          <List>
            {games.slice(0, 8).map((x) => (
              <Row key={x.id} icon={x.winner === 'civilians' ? '🙂' : '🎭'} title={pairTitle(x.words)} detail={`${TEAM_LABEL[x.winner]} won, ${timeAgo(x.endedAt)}`} onClick={() => go('game', { id: x.id })} />
            ))}
          </List>
        </Section>
      )}

      <Section>
        <Button
          variant="danger"
          block
          icon={<Trash2 size={18} />}
          onClick={async () => {
            if (await confirm({ title: `Delete “${g.name}”?`, body: 'Players and game history are kept.', confirm: 'Delete group', tone: 'danger' })) {
              deleteGroup(g.id)
              navBack()
            }
          }}
        >
          Delete group
        </Button>
      </Section>
      <div className="h-10" />
      <SaveGroupSheet open={renaming} initialName={g.name} initialEmoji={g.emoji} onClose={() => setRenaming(false)} onSave={(n, e) => (save({ name: n.trim(), emoji: e }), setRenaming(false))} />
    </Screen>
  )
}
