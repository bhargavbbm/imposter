import { useMemo, useState } from 'react'
import { Trash2 } from 'lucide-react'
import { useApp, navBack } from '../../../state/store'
import { AVATARS, PLAYER_COLORS } from '../../../lib/avatars'
import { Avatar, Button, Card, EmptyState, List, Row, Screen, Section, TextField, TopBar, cx } from '../../components/kit'
import { TEAM_LABEL, plural, timeAgo } from '../../format'

export default function PlayerDetail() {
  const id = useApp((s) => s.route.params?.id)
  const { players, games, groups } = useApp((s) => s.data)
  const upsert = useApp((s) => s.upsertPlayer)
  const remove = useApp((s) => s.deletePlayer)
  const confirm = useApp((s) => s.confirm)
  const go = useApp((s) => s.go)
  const saved = players.find((p) => p.id === id)
  const mine = useMemo(() => games.filter((g) => g.players.some((p) => p.id === id)), [games, id])
  const fromHistory = mine[0]?.players.find((p) => p.id === id)
  const [name, setName] = useState(saved?.name ?? '')

  const st = useMemo(() => {
    const roles = new Map<string, { n: number; won: number }>()
    let wins = 0
    let points = 0
    let caught = 0
    for (const g of mine) {
      const me = g.players.find((p) => p.id === id)!
      const r = roles.get(me.roleName) ?? { n: 0, won: 0 }
      r.n++
      if (me.won) (r.won++, wins++)
      points += me.points
      if (!me.alive && me.team !== 'civilians') caught++
      roles.set(me.roleName, r)
    }
    return { wins, points, caught, roles: [...roles.entries()].sort((a, b) => b[1].n - a[1].n) }
  }, [mine, id])

  if (!saved && !fromHistory)
    return (
      <Screen>
        <TopBar title="Player" />
        <EmptyState emoji="🤷" title="Player not found" />
      </Screen>
    )
  const display = saved ?? { id: id!, name: fromHistory!.name, avatar: fromHistory!.avatar, color: 'teal', createdAt: 0 }
  const memberOf = groups.filter((g) => g.playerIds.includes(display.id))

  return (
    <Screen>
      <TopBar title={display.name} subtitle={saved ? undefined : 'From game history (not saved)'} />
      <div className="flex flex-col items-center pt-2">
        <Avatar emoji={display.avatar} color={display.color} size={96} />
      </div>
      <Section>
        <Card className="grid grid-cols-3 gap-2 p-4 text-center">
          <Num n={mine.length} label="games" />
          <Num n={mine.length ? Math.round((st.wins / mine.length) * 100) : 0} label="% wins" />
          <Num n={st.points} label="points" />
        </Card>
      </Section>
      {st.roles.length > 0 && (
        <Section title="Roles">
          <List>
            {st.roles.map(([role, r]) => (
              <Row key={role} title={role} detail={`${plural(r.n, 'time')}, won ${r.won}`} />
            ))}
          </List>
          {st.caught > 0 && <p className="mt-2 px-1 text-[13.5px] text-muted">Caught {plural(st.caught, 'time')} while on the imposter side.</p>}
        </Section>
      )}

      {saved && (
        <Section title="Profile">
          <div className="card space-y-4 p-4">
            <TextField label="Name" value={name} onChange={setName} maxLength={24} />
            {name.trim() && name.trim() !== saved.name && (
              <Button size="sm" onClick={() => upsert({ ...saved, name: name.trim() })}>
                Save name
              </Button>
            )}
            <div className="flex flex-wrap gap-2">
              {PLAYER_COLORS.map((c) => (
                <button key={c} type="button" aria-label={c} aria-pressed={saved.color === c} onClick={() => upsert({ ...saved, color: c })} className={cx(`role-${c}`, 'pressable bg-role h-9 w-9 rounded-full', saved.color === c && 'ring-[3px] ring-ink ring-offset-2 ring-offset-surface')} />
              ))}
            </div>
            <div className="grid grid-cols-8 gap-1.5">
              {AVATARS.map((a) => (
                <button key={a} type="button" aria-pressed={saved.avatar === a} onClick={() => upsert({ ...saved, avatar: a })} className={cx('pressable grid aspect-square place-items-center rounded-xl text-[20px]', saved.avatar === a ? 'bg-ink' : 'bg-raised')}>
                  {a}
                </button>
              ))}
            </div>
          </div>
        </Section>
      )}

      {memberOf.length > 0 && (
        <Section title="Groups">
          <List>
            {memberOf.map((g) => (
              <Row key={g.id} icon={g.emoji} title={g.name} onClick={() => go('group', { id: g.id })} />
            ))}
          </List>
        </Section>
      )}

      {mine.length > 0 && (
        <Section title="Recent games">
          <List>
            {mine.slice(0, 8).map((g) => {
              const me = g.players.find((p) => p.id === id)!
              return <Row key={g.id} icon={me.won ? '🏆' : '·'} title={`${me.roleName}: ${me.word ?? 'no word'}`} detail={`${TEAM_LABEL[g.winner]} won, ${timeAgo(g.endedAt)}`} onClick={() => go('game', { id: g.id })} />
            })}
          </List>
        </Section>
      )}

      {saved && (
        <Section>
          <Button
            variant="danger"
            block
            icon={<Trash2 size={18} />}
            onClick={async () => {
              if (await confirm({ title: `Delete ${saved.name}?`, body: 'They’ll be removed from saved groups. Past games stay in history.', confirm: 'Delete player', tone: 'danger' })) {
                remove(saved.id)
                navBack()
              }
            }}
          >
            Delete player
          </Button>
        </Section>
      )}
      <div className="h-10" />
    </Screen>
  )
}

function Num({ n, label }: { n: number; label: string }) {
  return (
    <div>
      <div className="t-display tabular text-[28px]">{n}</div>
      <div className="text-[12.5px] text-muted">{label}</div>
    </div>
  )
}
