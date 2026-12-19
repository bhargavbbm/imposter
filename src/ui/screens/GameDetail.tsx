import { Crown, Star } from 'lucide-react'
import { useApp } from '../../state/store'
import { OUTCOME_COPY, pairKey, type OutcomeReason } from '../../engine'
import { Avatar, Badge, EmptyState, Screen, Section, TopBar, cx } from '../components/kit'
import { TEAM_COLOR, TEAM_LABEL, difficultyLabel, modeLabel, pairTitle } from '../format'

const ROLE_COLOR: Record<string, string> = { civilian: 'teal', imposter: 'pink', mrwhite: 'chalk', undercover: 'violet' }

export default function GameDetail() {
  const id = useApp((s) => s.route.params?.id)
  const g = useApp((s) => s.data.games.find((x) => x.id === id))
  const groups = useApp((s) => s.data.groups)
  const customRoles = useApp((s) => s.data.customRoles)
  const favourites = useApp((s) => s.data.favourites)
  const toggleFavourite = useApp((s) => s.toggleFavourite)
  if (!g)
    return (
      <Screen>
        <TopBar title="Game" />
        <EmptyState emoji="🤷" title="Game not found" body="It may have been cleared from this device." />
      </Screen>
    )
  const group = groups.find((x) => x.id === g.groupId)
  const key = pairKey(g.words.primary, g.words.secondary ?? g.words.primary)
  const fav = favourites.some((f) => f.key === key)
  const colorOf = (roleId: string) => ROLE_COLOR[roleId] ?? customRoles.find((r) => r.id === roleId)?.color ?? 'lime'
  return (
    <Screen>
      <TopBar
        title={pairTitle(g.words)}
        subtitle={new Date(g.endedAt).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' })}
        right={
          g.words.secondary && (
            <button
              type="button"
              aria-label={fav ? 'Remove from favourites' : 'Save pair to favourites'}
              onClick={() => toggleFavourite({ key, a: g.words.primary, b: g.words.secondary!, sourceId: g.sourceId, label: g.sourceLabel })}
              className="pressable mr-2 grid h-11 w-11 place-items-center rounded-2xl text-marigold"
            >
              <Star size={22} fill={fav ? 'currentColor' : 'none'} />
            </button>
          )
        }
      />
      <div className={cx(`role-${TEAM_COLOR[g.winner]}`, 'bg-role mx-4 mt-2 rounded-[28px] p-5')}>
        <p className="t-display text-[34px]">{TEAM_LABEL[g.winner]} won</p>
        <p className="mt-1 text-[15px] opacity-85">{OUTCOME_COPY[g.reason as OutcomeReason] ?? g.reason}</p>
      </div>
      <Section>
        <div className="card grid grid-cols-2 gap-y-3 p-4 text-[14.5px]">
          <Fact label="Category" value={g.sourceLabel} />
          <Fact label="Mode" value={modeLabel(g.modeId)} />
          <Fact label="Difficulty" value={difficultyLabel(g.difficulty)} />
          <Fact label="Rounds" value={String(g.rounds)} />
          {group && <Fact label="Group" value={`${group.emoji} ${group.name}`} />}
          {g.twist && <Fact label="Twist" value={g.twist} />}
          {g.words.tertiary && <Fact label="Undercover word" value={g.words.tertiary} />}
        </div>
      </Section>
      <Section title="Players">
        <div className="card divide-y divide-line overflow-hidden">
          {g.players.map((p) => (
            <div key={p.id} className="flex items-center gap-3 px-4 py-3">
              <Avatar emoji={p.avatar} color={colorOf(p.roleId)} size={38} dim={!p.alive} />
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-1.5">
                  <span className="t-label truncate text-[15.5px]">{p.name}</span>
                  {p.won && <Crown size={14} className="text-marigold" />}
                </div>
                <div className="truncate text-[13.5px] text-muted">
                  {p.word ?? 'No word'}
                  {!p.alive ? ', voted out' : ''}
                </div>
              </div>
              <Badge color={colorOf(p.roleId)}>{p.roleName}</Badge>
              <span className="t-label tabular w-8 text-right text-[14px] text-muted">+{p.points}</span>
            </div>
          ))}
        </div>
      </Section>
      <div className="h-8" />
    </Screen>
  )
}

function Fact({ label, value }: { label: string; value: string }) {
  return (
    <div className="min-w-0">
      <div className="text-[12.5px] text-muted">{label}</div>
      <div className="t-label truncate text-[15px]">{value}</div>
    </div>
  )
}
