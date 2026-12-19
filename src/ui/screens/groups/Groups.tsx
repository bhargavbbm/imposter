import { Play, Plus, UserRound } from 'lucide-react'
import { useApp } from '../../../state/store'
import { Avatar, Button, Card, EmptyState, List, Row, Screen, Section } from '../../components/kit'
import { modeLabel, plural, timeAgo } from '../../format'

export default function Groups() {
  const { groups, players, games } = useApp((s) => s.data)
  const go = useApp((s) => s.go)
  const loadGroup = useApp((s) => s.loadGroup)
  const resetDraft = useApp((s) => s.resetDraft)
  const sorted = [...groups].sort((a, b) => (b.lastPlayedAt ?? b.createdAt) - (a.lastPlayedAt ?? a.createdAt))

  return (
    <Screen>
      <header className="safe-top px-5 pb-1 pt-8">
        <h1 className="t-display text-[40px]">Groups</h1>
        <p className="text-[15px] text-muted">Save your friend circles and start again in one tap</p>
      </header>

      {sorted.length === 0 ? (
        <EmptyState
          emoji="🎉"
          title="No saved groups yet"
          body="Set up a game with your friends, then tap “Save as a group”. Next time, everyone’s names and your favourite settings are ready."
          action={
            <Button
              icon={<Plus size={18} />}
              onClick={() => {
                resetDraft()
                go('setup')
              }}
            >
              Set up a group
            </Button>
          }
        />
      ) : (
        <Section>
          <div className="space-y-2.5">
            {sorted.map((g) => {
              const members = g.playerIds.map((id) => players.find((p) => p.id === id)).filter(Boolean)
              const played = games.filter((x) => x.groupId === g.id).length
              return (
                <Card key={g.id} className="p-4" onClick={() => go('group', { id: g.id })}>
                  <div className="flex items-start gap-3">
                    <span className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-raised text-[30px]">{g.emoji}</span>
                    <div className="min-w-0 flex-1">
                      <h2 className="t-title truncate text-[19px]">{g.name}</h2>
                      <p className="truncate text-[14px] text-muted">
                        {modeLabel(g.modeId ?? 'classic')}, {plural(played, 'game')}
                        {g.lastPlayedAt ? `, last ${timeAgo(g.lastPlayedAt)}` : ''}
                      </p>
                      <div className="mt-2.5 flex -space-x-1.5">
                        {members.slice(0, 10).map((p) => (
                          <Avatar key={p!.id} emoji={p!.avatar} color={p!.color} size={28} />
                        ))}
                      </div>
                    </div>
                    <Button
                      size="sm"
                      aria-label={`Play with ${g.name}`}
                      icon={<Play size={15} fill="currentColor" />}
                      onClick={(e) => {
                        e.stopPropagation()
                        loadGroup(g.id)
                        go('setup')
                      }}
                    >
                      Play
                    </Button>
                  </div>
                </Card>
              )
            })}
          </div>
          <Button
            variant="secondary"
            block
            className="mt-3"
            icon={<Plus size={18} />}
            onClick={() => {
              resetDraft()
              go('setup')
            }}
          >
            New group
          </Button>
        </Section>
      )}

      <Section>
        <List>
          <Row icon={<UserRound size={20} />} title="Player profiles" detail={plural(players.length, 'saved player')} onClick={() => go('players')} />
        </List>
      </Section>
      <div className="h-6" />
    </Screen>
  )
}
