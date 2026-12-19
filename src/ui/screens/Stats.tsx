import { useMemo, useState } from 'react'
import { useApp } from '../../state/store'
import { Button, Card, Chip, EmptyState, List, Row, Screen, Section, cx } from '../components/kit'
import { TEAM_LABEL, plural, timeAgo, pairTitle } from '../format'
import type { GameRecord } from '../../storage/models'

interface PlayerStat {
  id: string
  name: string
  avatar: string
  games: number
  wins: number
  impGames: number
  impWins: number
  caught: number
  points: number
}

export function computeStats(games: GameRecord[]) {
  const teams = { civilians: 0, imposters: 0, solo: 0 }
  const roles = new Map<string, number>()
  const cats = new Map<string, number>()
  const players = new Map<string, PlayerStat>()
  for (const g of games) {
    teams[g.winner]++
    cats.set(g.sourceLabel, (cats.get(g.sourceLabel) ?? 0) + 1)
    for (const p of g.players) {
      roles.set(p.roleName, (roles.get(p.roleName) ?? 0) + 1)
      const s = players.get(p.id) ?? { id: p.id, name: p.name, avatar: p.avatar, games: 0, wins: 0, impGames: 0, impWins: 0, caught: 0, points: 0 }
      s.name = p.name
      s.avatar = p.avatar
      s.games++
      s.points += p.points
      if (p.won) s.wins++
      if (p.team !== 'civilians') {
        s.impGames++
        if (p.won) s.impWins++
        if (!p.alive) s.caught++
      }
      players.set(p.id, s)
    }
  }
  return {
    teams,
    roles: [...roles.entries()].sort((a, b) => b[1] - a[1]),
    cats: [...cats.entries()].sort((a, b) => b[1] - a[1]),
    players: [...players.values()].sort((a, b) => b.wins / b.games - a.wins / a.games || b.games - a.games),
  }
}

export default function Stats() {
  const games = useApp((s) => s.data.games)
  const groups = useApp((s) => s.data.groups)
  const go = useApp((s) => s.go)
  const [groupId, setGroupId] = useState<string | 'all'>('all')
  const list = useMemo(() => (groupId === 'all' ? games : games.filter((g) => g.groupId === groupId)), [games, groupId])
  const st = useMemo(() => computeStats(list), [list])
  const total = list.length
  const groupsWithGames = groups.filter((g) => games.some((x) => x.groupId === g.id))

  return (
    <Screen>
      <header className="safe-top px-5 pb-1 pt-8">
        <h1 className="t-display text-[40px]">Stats</h1>
        <p className="text-[15px] text-muted">{total ? `${plural(total, 'game')} played${groupId === 'all' ? '' : ' by this group'}` : 'Your table’s record'}</p>
      </header>

      {groupsWithGames.length > 0 && (
        <div className="no-scrollbar flex gap-2 overflow-x-auto px-4 pt-3">
          <Chip selected={groupId === 'all'} onClick={() => setGroupId('all')}>
            Everyone
          </Chip>
          {groupsWithGames.map((g) => (
            <Chip key={g.id} selected={groupId === g.id} onClick={() => setGroupId(g.id)}>
              {g.emoji} {g.name}
            </Chip>
          ))}
        </div>
      )}

      {total === 0 ? (
        <EmptyState emoji="📊" title="No games yet" body="Finish a game and the wins, roles and favourite categories show up here." action={<Button onClick={() => go('setup')}>Set up a game</Button>} />
      ) : (
        <>
          <Section title="Who wins">
            <Card className="p-5">
              <div className="flex h-4 overflow-hidden rounded-full" role="img" aria-label={`Civilians ${st.teams.civilians}, imposters ${st.teams.imposters}, solo ${st.teams.solo}`}>
                {(['civilians', 'imposters', 'solo'] as const).map((t) =>
                  st.teams[t] ? <span key={t} className={cx(t === 'civilians' ? 'bg-teal' : t === 'imposters' ? 'bg-pink' : 'bg-lime')} style={{ width: `${(st.teams[t] / total) * 100}%` }} /> : null,
                )}
              </div>
              <div className="mt-4 grid grid-cols-3 gap-3">
                {(['civilians', 'imposters', 'solo'] as const).map((t) => (
                  <div key={t}>
                    <div className="t-display tabular text-[30px]">{Math.round((st.teams[t] / total) * 100)}%</div>
                    <div className="flex items-center gap-1.5 text-[13.5px] text-muted">
                      <span className={cx('h-2.5 w-2.5 rounded-full', t === 'civilians' ? 'bg-teal' : t === 'imposters' ? 'bg-pink' : 'bg-lime')} />
                      {TEAM_LABEL[t]} ({st.teams[t]})
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          </Section>

          <Section title="Players" hint="Win rate, and how often they got away as an imposter">
            <List>
              {st.players.slice(0, 20).map((p, i) => (
                <Row
                  key={p.id}
                  icon={<span className="text-[22px]">{p.avatar}</span>}
                  title={
                    <span className="flex items-center gap-2">
                      {i === 0 && st.players.length > 1 && <span aria-label="Top player">👑</span>}
                      {p.name}
                    </span>
                  }
                  detail={`${plural(p.games, 'game')}, ${p.impGames ? `${p.impWins}/${p.impGames} wins as imposter side` : 'never an imposter yet'}`}
                  onClick={() => go('player', { id: p.id })}
                  right={<span className="t-title tabular text-[18px]">{Math.round((p.wins / p.games) * 100)}%</span>}
                />
              ))}
            </List>
          </Section>

          <div className="grid gap-0 sm:grid-cols-2">
            <Section title="Roles dealt">
              <Card className="space-y-2.5 p-4">
                {st.roles.slice(0, 6).map(([name, n]) => (
                  <Bar key={name} label={name} n={n} max={st.roles[0][1]} />
                ))}
              </Card>
            </Section>
            <Section title="Favourite categories">
              <Card className="space-y-2.5 p-4">
                {st.cats.slice(0, 6).map(([name, n]) => (
                  <Bar key={name} label={name} n={n} max={st.cats[0][1]} />
                ))}
              </Card>
            </Section>
          </div>

          <Section title="Recent games" action={<button className="t-label text-[14px] text-muted" onClick={() => go('history')}>See all</button>}>
            <List>
              {list.slice(0, 5).map((g) => (
                <Row
                  key={g.id}
                  icon={g.winner === 'civilians' ? '🙂' : g.winner === 'imposters' ? '🎭' : '🃏'}
                  title={pairTitle(g.words)}
                  detail={`${TEAM_LABEL[g.winner]} won, ${timeAgo(g.endedAt)}`}
                  onClick={() => go('game', { id: g.id })}
                />
              ))}
            </List>
          </Section>
        </>
      )}
      <Section>
        <List>
          <Row icon="🧑‍🤝‍🧑" title="Player profiles" detail="Everyone you’ve saved, with their record" onClick={() => go('players')} />
          <Row icon="🕰️" title="Game history" detail="Every finished game with words and roles" onClick={() => go('history')} />
        </List>
      </Section>
      <div className="h-6" />
    </Screen>
  )
}

function Bar({ label, n, max }: { label: string; n: number; max: number }) {
  return (
    <div className="flex items-center gap-3 text-[14.5px]">
      <span className="t-label w-32 shrink-0 truncate">{label}</span>
      <span className="h-2.5 flex-1 overflow-hidden rounded-full bg-raised">
        <span className="block h-full rounded-full bg-marigold" style={{ width: `${(n / max) * 100}%` }} />
      </span>
      <span className="t-label tabular w-7 text-right text-muted">{n}</span>
    </div>
  )
}
