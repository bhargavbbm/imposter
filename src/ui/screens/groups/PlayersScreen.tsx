import { useMemo, useState } from 'react'
import { UserPlus } from 'lucide-react'
import { useApp } from '../../../state/store'
import { uid } from '../../../engine'
import { AVATARS, colorFor } from '../../../lib/avatars'
import { Avatar, Button, EmptyState, List, Row, Screen, Section, TextField, TopBar } from '../../components/kit'
import { computeStats } from '../Stats'
import { plural } from '../../format'

export default function PlayersScreen() {
  const { players, games, groups } = useApp((s) => s.data)
  const upsert = useApp((s) => s.upsertPlayer)
  const go = useApp((s) => s.go)
  const notify = useApp((s) => s.notify)
  const [name, setName] = useState('')
  const stats = useMemo(() => new Map(computeStats(games).players.map((p) => [p.id, p])), [games])
  const sorted = [...players].sort((a, b) => (stats.get(b.id)?.games ?? 0) - (stats.get(a.id)?.games ?? 0) || a.name.localeCompare(b.name))

  const add = () => {
    const n = name.trim()
    if (!n) return
    if (players.some((p) => p.name.toLowerCase() === n.toLowerCase())) return notify(`${n} is already saved`)
    upsert({ id: uid(), name: n.slice(0, 24), avatar: AVATARS[(players.length * 7) % AVATARS.length], color: colorFor(players.length), createdAt: Date.now() })
    setName('')
  }

  return (
    <Screen>
      <TopBar title="Player profiles" subtitle={plural(players.length, 'player')} />
      <Section>
        <form className="flex gap-2" onSubmit={(e) => (e.preventDefault(), add())}>
          <TextField className="min-w-0 flex-1" value={name} onChange={setName} placeholder="Add a player" maxLength={24} />
          <Button type="submit" icon={<UserPlus size={18} />}>
            Add
          </Button>
        </form>
      </Section>
      {sorted.length === 0 ? (
        <EmptyState emoji="🧑‍🤝‍🧑" title="No saved players" body="Players are saved when you save a group, or add them here. Their wins and roles follow them across groups." />
      ) : (
        <Section>
          <List>
            {sorted.map((p) => {
              const s = stats.get(p.id)
              const inGroups = groups.filter((g) => g.playerIds.includes(p.id)).length
              return (
                <Row
                  key={p.id}
                  icon={<Avatar emoji={p.avatar} color={p.color} size={40} />}
                  title={p.name}
                  detail={s ? `${plural(s.games, 'game')}, ${Math.round((s.wins / s.games) * 100)}% wins${inGroups ? `, in ${plural(inGroups, 'group')}` : ''}` : inGroups ? `In ${plural(inGroups, 'group')}` : 'No games yet'}
                  onClick={() => go('player', { id: p.id })}
                />
              )
            })}
          </List>
        </Section>
      )}
      <div className="h-8" />
    </Screen>
  )
}
