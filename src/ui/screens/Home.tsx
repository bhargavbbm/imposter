import { useEffect, useState } from 'react'
import { Eye, Play, RotateCcw, Sparkles, Star } from 'lucide-react'
import { useApp } from '../../state/store'
import { GAME_MODES, validateConfig } from '../../engine'
import { Avatar, Button, Card, Screen, Section, cx } from '../components/kit'
import { modeLabel, plural, roleSummary } from '../format'
import { feedback } from '../../lib/feedback'
import { UpdateBanner } from '../components/UpdateBanner'

export default function Home() {
  const { draft, session, data, wotd, starting, startError } = useApp()
  const go = useApp((s) => s.go)
  const setMode = useApp((s) => s.setMode)
  const startSession = useApp((s) => s.startSession)
  const loadGroup = useApp((s) => s.loadGroup)
  const computeWotd = useApp((s) => s.computeWordOfTheDay)
  const toggleFavourite = useApp((s) => s.toggleFavourite)
  const [peek, setPeek] = useState(false)

  useEffect(() => {
    void computeWotd()
  }, [computeWotd])

  const config = draft.config
  const valid = validateConfig(config)
  const group = data.groups.find((g) => g.id === draft.groupId)
  const recentGroups = [...data.groups].sort((a, b) => (b.lastPlayedAt ?? b.createdAt) - (a.lastPlayedAt ?? a.createdAt)).slice(0, 6)
  const live = session && session.game.phase !== 'over'
  const wotdFav = wotd && data.favourites.some((f) => f.key === wotd.key)

  return (
    <Screen className="safe-top">
      <header className="px-5 pb-2 pt-8">
        <h1 className="t-wordmark text-[clamp(52px,15vw,76px)]">Imposter</h1>
        <p className="mt-2 text-[16px] text-muted">Pass the phone. Find the liar.</p>
      </header>

      {live && (
        <div className="px-4 pt-4">
          <Card className="flex items-center gap-3 p-4" onClick={() => go('play')}>
            <span className="anim-pulse grid h-12 w-12 place-items-center rounded-2xl bg-marigold text-marigold-ink">
              <RotateCcw size={22} />
            </span>
            <span className="min-w-0 flex-1">
              <span className="t-label block text-[17px]">Resume game {session.gameNumber}</span>
              <span className="block truncate text-[14px] text-muted">
                {plural(session.config.players.length, 'player')}, round {session.game.round}
              </span>
            </span>
          </Card>
        </div>
      )}

      <UpdateBanner />

      {/* Hero: the next game, ready to start */}
      <div className="px-4 pt-4">
        <div className="relative overflow-hidden rounded-[32px] bg-marigold p-5 text-marigold-ink">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="t-label text-[15px] opacity-70">{group ? `${group.emoji} ${group.name}` : 'Next game'}</p>
              <h2 className="t-display mt-1 text-[34px]">{modeLabel(config.modeId).replace(/^\S+\s/, '')}</h2>
              <p className="mt-1 text-[15px] leading-snug opacity-80">{roleSummary(config)}</p>
            </div>
            <span className="text-[44px] leading-none" aria-hidden>
              {modeLabel(config.modeId).split(' ')[0]}
            </span>
          </div>
          <div className="mt-4 flex -space-x-2" aria-label={plural(config.players.length, 'player')}>
            {config.players.slice(0, 9).map((p) => (
              <span key={p.id} className="rounded-[38%] ring-[3px] ring-marigold">
                <Avatar emoji={p.avatar} color={p.color} size={38} />
              </span>
            ))}
            {config.players.length > 9 && (
              <span className="t-label grid h-[38px] w-[38px] place-items-center rounded-[38%] bg-marigold-ink/15 text-[13px] ring-[3px] ring-marigold">
                +{config.players.length - 9}
              </span>
            )}
          </div>
          <div className="mt-5 flex gap-2">
            <Button
              variant="ink"
              size="lg"
              className="flex-1"
              icon={<Play size={20} fill="currentColor" />}
              disabled={!valid.ok || starting}
              onClick={() => void startSession()}
            >
              {starting ? 'Dealing…' : 'Start game'}
            </Button>
            <Button variant="secondary" size="lg" className="bg-marigold-ink/10 text-marigold-ink" onClick={() => go('setup')}>
              Set up
            </Button>
          </div>
          {!valid.ok && <p className="mt-3 text-[14px] font-semibold">{valid.errors[0]}</p>}
          {startError && <p className="mt-3 text-[14px] font-semibold">{startError}</p>}
        </div>
      </div>

      {recentGroups.length > 0 && (
        <Section title="Play again with" action={<button className="t-label text-[14px] text-muted" onClick={() => go('groups')}>All groups</button>}>
          <div className="no-scrollbar -mx-4 flex gap-2.5 overflow-x-auto px-4 pb-1">
            {recentGroups.map((g) => (
              <button
                key={g.id}
                type="button"
                onClick={() => {
                  feedback('tap')
                  loadGroup(g.id)
                  go('setup')
                }}
                className={cx('card pressable flex min-w-[150px] flex-col items-start gap-2 p-4 text-left', g.id === draft.groupId && 'ring-2 ring-marigold')}
              >
                <span className="text-[30px] leading-none">{g.emoji}</span>
                <span className="t-label max-w-[140px] truncate text-[16px]">{g.name}</span>
                <span className="text-[13px] text-muted">{plural(g.playerIds.length, 'player')}</span>
              </button>
            ))}
          </div>
        </Section>
      )}

      {wotd && (
        <Section title="Today’s pair" hint={`From ${wotd.label}. Same pair for everyone today.`}>
          <div className="card overflow-hidden">
            <div className="grid grid-cols-2">
              <div className="role-teal bg-role flex h-[104px] items-end p-4">
                <span className={cx('t-display text-[24px] leading-none', !peek && 'select-none blur-[9px]')}>{wotd.primary}</span>
              </div>
              <div className="role-pink bg-role flex h-[104px] items-end p-4">
                <span className={cx('t-display text-[24px] leading-none', !peek && 'select-none blur-[9px]')}>{wotd.secondary}</span>
              </div>
            </div>
            <div className="flex items-center gap-2 p-3">
              <Button
                size="sm"
                variant="primary"
                icon={<Sparkles size={16} />}
                disabled={!valid.ok || starting}
                onClick={() => void startSession({ fixedPair: { a: wotd.primary, b: wotd.secondary!, direction: 'random', label: `Today’s pair: ${wotd.label}`, relation: wotd.relation } })}
              >
                Play it
              </Button>
              <Button size="sm" variant="secondary" icon={<Eye size={16} />} onClick={() => setPeek((p) => !p)}>
                {peek ? 'Hide' : 'Peek'}
              </Button>
              <span className="flex-1" />
              <button
                type="button"
                aria-label={wotdFav ? 'Remove from favourites' : 'Save to favourites'}
                className="pressable grid h-9 w-9 place-items-center rounded-xl text-marigold"
                onClick={() => toggleFavourite({ key: wotd.key, a: wotd.primary, b: wotd.secondary!, sourceId: wotd.sourceId, label: wotd.label })}
              >
                <Star size={20} fill={wotdFav ? 'currentColor' : 'none'} />
              </button>
            </div>
          </div>
        </Section>
      )}

      <Section title="Game modes" hint="Pick one to start from. Everything can be changed.">
        <div className="grid grid-cols-2 gap-2.5">
          {GAME_MODES.map((m) => (
            <Card
              key={m.id}
              className={cx('p-4', config.modeId === m.id && 'ring-2 ring-ink')}
              onClick={() => {
                setMode(m.id)
                go('setup')
              }}
            >
              <span className="text-[28px] leading-none">{m.emoji}</span>
              <span className="t-label mt-2 block text-[16px]">{m.name}</span>
              <span className="mt-0.5 block text-[13px] leading-snug text-muted">{m.tagline}</span>
            </Card>
          ))}
        </div>
      </Section>
      <div className="h-6" />
    </Screen>
  )
}
