import { useMemo, useState } from 'react'
import { Search } from 'lucide-react'
import { useApp } from '../../state/store'
import { Button, EmptyState, List, Row, Screen, Section, TopBar } from '../components/kit'
import { TEAM_LABEL, modeLabel, plural, timeAgo, pairTitle } from '../format'

export default function History() {
  const games = useApp((s) => s.data.games)
  const groups = useApp((s) => s.data.groups)
  const go = useApp((s) => s.go)
  const [q, setQ] = useState('')
  const list = useMemo(() => {
    const t = q.trim().toLowerCase()
    if (!t) return games
    return games.filter((g) => [g.words.primary, g.words.secondary, g.sourceLabel, ...g.players.map((p) => p.name)].some((x) => x?.toLowerCase().includes(t)))
  }, [games, q])

  const byDay = useMemo(() => {
    const m = new Map<string, typeof list>()
    for (const g of list) {
      const d = new Date(g.endedAt).toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'long' })
      m.set(d, [...(m.get(d) ?? []), g])
    }
    return [...m.entries()]
  }, [list])

  return (
    <Screen>
      <TopBar title="Game history" subtitle={plural(games.length, 'game')} />
      {games.length === 0 ? (
        <EmptyState emoji="🕰️" title="Nothing here yet" body="Every finished game is saved here with its words, roles and winner." action={<Button onClick={() => go('setup')}>Set up a game</Button>} />
      ) : (
        <>
          <div className="px-4 pt-1">
            <label className="flex h-12 items-center gap-2 rounded-[14px] bg-raised px-4">
              <Search size={18} className="text-faint" />
              <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search words, players or categories" aria-label="Search history" className="h-full min-w-0 flex-1 bg-transparent text-[16px] outline-none placeholder:text-faint" />
            </label>
          </div>
          {byDay.map(([day, gs]) => (
            <Section key={day} title={day}>
              <List>
                {gs.map((g) => {
                  const group = groups.find((x) => x.id === g.groupId)
                  return (
                    <Row
                      key={g.id}
                      icon={g.winner === 'civilians' ? '🙂' : g.winner === 'imposters' ? '🎭' : '🃏'}
                      title={pairTitle(g.words)}
                      detail={`${TEAM_LABEL[g.winner]} won. ${modeLabel(g.modeId).replace(/^\S+\s/, '')}${group ? `, ${group.name}` : ''}, ${timeAgo(g.endedAt)}`}
                      onClick={() => go('game', { id: g.id })}
                    />
                  )
                })}
              </List>
            </Section>
          ))}
          {list.length === 0 && <EmptyState emoji="🔍" title="No matching games" body="Try a word, a player’s name or a category." />}
        </>
      )}
      <div className="h-8" />
    </Screen>
  )
}
