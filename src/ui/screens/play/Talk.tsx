import { ChevronRight, Gavel, MessageCircle, SkipForward } from 'lucide-react'
import { alivePlayers, currentSpeaker, effectiveRoles, fullRoleCounts, totalClueTurns, type GameState } from '../../../engine'
import { gameActions } from '../../../state/store'
import { Avatar, Button, cx } from '../../components/kit'
import { TimerDial, useCountdown } from './common'
import { roleNoun } from '../../format'
import { feedback } from '../../../lib/feedback'

export function TwistBanner({ game }: { game: GameState }) {
  if (!game.twist) return null
  return (
    <div className="mx-4 mt-2 rounded-[22px] bg-violet p-4 text-white">
      <p className="t-label text-[13px] opacity-80">🌀 Chaos twist</p>
      <p className="t-title mt-0.5 text-[19px]">{game.twist.title}</p>
      <p className="mt-0.5 text-[14.5px] leading-snug opacity-90">{game.twist.description}</p>
    </div>
  )
}

export function LineUp({ game }: { game: GameState }) {
  const rules = game.config.rules
  const roles = effectiveRoles(game.config.customRoles, rules)
  const counts = fullRoleCounts(game.players.length, game.config.roleCounts)
  const out = game.players.filter((p) => !p.alive)
  return (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[14px] text-muted">
      {rules.hideRoleCounts ? (
        <span>The line-up is secret this game.</span>
      ) : (
        Object.entries(counts)
          .filter(([, n]) => n > 0)
          .map(([id, n]) => {
            const r = roles[id]
            const gone = rules.revealRoleOnElimination ? out.filter((p) => p.roleId === id).length : 0
            return (
              <span key={id} className="t-label inline-flex items-center gap-1">
                {r?.emoji} {n - gone} {roleNoun(r, n - gone)}
                {gone > 0 && <span className="text-faint line-through">{gone}</span>}
              </span>
            )
          })
      )}
    </div>
  )
}

export function Clues({ game }: { game: GameState }) {
  const speaker = currentSpeaker(game)!
  const total = totalClueTurns(game)
  const lap = Math.floor(game.clueTurn / game.clueOrder.length) + 1
  const laps = game.config.rules.clueRounds
  const clueSeconds = game.config.rules.clueSeconds
  const timer = useCountdown(clueSeconds, { autoStart: true, resetKey: game.clueTurn })
  const upcoming = game.clueOrder.slice((game.clueTurn % game.clueOrder.length) + 1)

  return (
    <div className="flex min-h-[calc(100dvh-64px)] flex-col pb-6">
      <TwistBanner game={game} />
      <div className="flex flex-1 flex-col items-center justify-center px-6 text-center">
        <p className="t-label tabular text-[14px] text-muted">
          Clue {game.clueTurn + 1} of {total}
          {laps > 1 && `, lap ${lap} of ${laps}`}
        </p>
        <div key={speaker.id} className="anim-pop mt-6">
          <Avatar emoji={speaker.avatar} color={speaker.color} size={104} />
        </div>
        <h2 key={`n-${speaker.id}`} className="t-display anim-word mt-5 max-w-full break-words text-[clamp(40px,12vw,64px)]">
          {speaker.name}
        </h2>
        <p className="mt-2 text-[17px] text-muted">{game.clueTurn === 0 ? 'starts. Give one clue about your word.' : 'gives a clue'}</p>
        {clueSeconds > 0 && (
          <div className="mt-6">
            <TimerDial total={clueSeconds} left={timer.left} running={timer.running} onToggle={timer.toggle} size="sm" />
          </div>
        )}
        {upcoming.length > 0 && (
          <div className="mt-8 flex max-w-full flex-wrap justify-center gap-1.5" aria-label="Up next">
            {upcoming.slice(0, 8).map((id, i) => {
              const p = game.players.find((x) => x.id === id)!
              return (
                <span key={id} className={cx('t-label inline-flex items-center gap-1 rounded-full bg-raised px-3 py-1.5 text-[13.5px]', i > 0 && 'opacity-60')}>
                  {p.avatar} {p.name}
                </span>
              )
            })}
          </div>
        )}
      </div>
      <div className="space-y-2 px-4">
        <Button size="xl" block icon={<ChevronRight size={24} />} onClick={() => (feedback('pass'), gameActions.nextClue())}>
          {game.clueTurn + 1 >= total ? 'Done, start the discussion' : 'Next player'}
        </Button>
        <Button variant="ghost" size="md" block icon={<SkipForward size={18} />} onClick={gameActions.skipToDiscussion}>
          Skip to discussion
        </Button>
      </div>
    </div>
  )
}

export function Discussion({ game }: { game: GameState }) {
  const secs = game.config.rules.discussionSeconds
  const timer = useCountdown(secs, { autoStart: true, resetKey: game.round })
  const alive = alivePlayers(game)
  return (
    <div className="flex min-h-[calc(100dvh-64px)] flex-col pb-6">
      <TwistBanner game={game} />
      <div className="px-5 pt-4 text-center">
        <p className="t-label text-[14px] text-muted">Round {game.round}</p>
        <h2 className="t-display mt-1 text-[40px]">Discuss</h2>
        <p className="mx-auto mt-1 max-w-[32ch] text-[15.5px] leading-snug text-muted">Who gave a clue that didn’t quite fit? Accuse, defend, and agree on a suspect.</p>
      </div>
      <div className="flex flex-1 flex-col items-center justify-center py-6">
        {secs > 0 ? (
          <TimerDial total={secs} left={timer.left} running={timer.running} onToggle={timer.toggle} onAdd={() => timer.add(30)} />
        ) : (
          <div className="grid h-36 w-36 place-items-center rounded-full bg-raised">
            <MessageCircle size={56} className="text-faint" />
          </div>
        )}
      </div>
      <div className="px-4">
        <div className="card p-4">
          <div className="mb-3 flex flex-wrap gap-2">
            {game.players.map((p) => (
              <span key={p.id} className={cx('t-label inline-flex items-center gap-1.5 rounded-full bg-raised py-1 pl-1 pr-3 text-[14px]', !p.alive && 'opacity-40 line-through')}>
                <Avatar emoji={p.avatar} color={p.color} size={26} dim={!p.alive} />
                {p.name}
              </span>
            ))}
          </div>
          <LineUp game={game} />
          <p className="mt-1 text-[13.5px] text-faint">{alive.length} players still in.</p>
        </div>
        <Button size="xl" block className="mt-3" icon={<Gavel size={22} />} onClick={() => (feedback('vote'), gameActions.startVoting())}>
          {timer.done || !secs ? 'Time to vote' : 'Vote now'}
        </Button>
      </div>
    </div>
  )
}
