import { useEffect, useMemo, useState } from 'react'
import { Crown, RotateCcw, Settings2, Star, Trophy } from 'lucide-react'
import { isCorrectGuess, OUTCOME_COPY, pairKey, scoreGame, type GameState } from '../../../engine'
import { gameActions, useApp } from '../../../state/store'
import { Avatar, Badge, Button, TextField, cx } from '../../components/kit'
import { Handoff } from './common'
import { TEAM_COLOR, TEAM_LABEL, fitFont } from '../../format'
import { feedback } from '../../../lib/feedback'

export function Elimination({ game }: { game: GameState }) {
  const last = game.votes[game.votes.length - 1]
  const result = last?.result
  const out = game.players.find((p) => p.id === game.lastEliminated)
  const role = out ? game.roles[out.roleId] : null
  const showRole = game.config.rules.revealRoleOnElimination
  const [revealed, setRevealed] = useState(false)
  useEffect(() => {
    const t = setTimeout(() => {
      setRevealed(true)
      if (out && showRole) feedback(out.team === 'civilians' ? 'lose' : 'win')
    }, 1300)
    return () => clearTimeout(t)
  }, [out, showRole])

  const counts = result ? Object.entries(result.tally).filter(([, n]) => n > 0).sort((a, b) => b[1] - a[1]) : []
  const max = Math.max(1, ...counts.map(([, n]) => n), result?.skipVotes ?? 0)
  const secret = game.config.rules.voteMethod === 'secret'

  return (
    <div className="flex min-h-[calc(100dvh-64px)] flex-col px-4 pb-6">
      <div className="flex flex-1 flex-col items-center justify-center text-center">
        {out ? (
          <>
            <div className="anim-pop">
              <Avatar emoji={out.avatar} color={out.color} size={116} />
            </div>
            <h2 className="t-display mt-6 text-[clamp(36px,11vw,56px)]">{out.name}</h2>
            <p className="mt-1 text-[18px] text-muted">was voted out{result?.randomTiebreak ? ' (tie broken at random)' : ''}</p>
            {showRole && role && (
              <div className={cx(`role-${role.color}`, 'mt-8 w-full max-w-[360px] rounded-[28px] p-5 transition-all duration-500', revealed ? 'bg-role anim-pop' : 'bg-raised')}>
                {revealed ? (
                  <>
                    <p className="t-label text-[15px] opacity-75">{out.name} was</p>
                    <p className="t-display mt-1 text-[38px]">
                      {role.emoji} {role.id === 'mrwhite' ? 'Mr. White' : `${/^[aeiou]/i.test(role.name) ? 'an' : 'a'} ${role.name}`}
                    </p>
                    {out.word && <p className="mt-1 text-[15px] opacity-80">Their word: {out.word}</p>}
                  </>
                ) : (
                  <p className="t-title animate-pulse text-[22px]">And they were…</p>
                )}
              </div>
            )}
          </>
        ) : (
          <>
            <span className="anim-pop text-[72px]">🤝</span>
            <h2 className="t-display mt-4 text-[40px]">Nobody leaves</h2>
            <p className="mt-2 text-[16px] text-muted">{result?.noElimination === 'tie' ? 'The vote was tied.' : result?.noElimination === 'skip' ? 'Most of the table chose to skip.' : 'No votes were cast.'}</p>
          </>
        )}

        {secret && counts.length + (result?.skipVotes ?? 0) > 0 && (
          <div className="mt-8 w-full max-w-[360px] space-y-1.5 text-left" aria-label="Vote totals">
            {counts.map(([id, n]) => {
              const p = game.players.find((x) => x.id === id)!
              return (
                <div key={id} className="flex items-center gap-2 text-[14.5px]">
                  <span className="t-label w-24 truncate">{p.name}</span>
                  <span className="h-3 flex-1 overflow-hidden rounded-full bg-raised">
                    <span className="block h-full rounded-full bg-pink" style={{ width: `${(n / max) * 100}%` }} />
                  </span>
                  <span className="t-label tabular w-5 text-right">{n}</span>
                </div>
              )
            })}
            {result!.skipVotes > 0 && (
              <div className="flex items-center gap-2 text-[14.5px] text-muted">
                <span className="t-label w-24">Skip</span>
                <span className="h-3 flex-1 overflow-hidden rounded-full bg-raised">
                  <span className="block h-full rounded-full bg-faint" style={{ width: `${(result!.skipVotes / max) * 100}%` }} />
                </span>
                <span className="t-label tabular w-5 text-right">{result!.skipVotes}</span>
              </div>
            )}
          </div>
        )}
      </div>
      <Button size="xl" block disabled={!!out && showRole && !revealed} onClick={gameActions.continue}>
        Continue
      </Button>
    </div>
  )
}

export function Guess({ game }: { game: GameState }) {
  const p = game.players.find((x) => x.id === game.pendingGuess)!
  const role = game.roles[p.roleId]
  const [ready, setReady] = useState(false)
  const [guess, setGuess] = useState('')
  const [locked, setLocked] = useState(false)
  const auto = locked && isCorrectGuess(guess, game.draw.primary)

  if (!ready)
    return (
      <Handoff
        player={p}
        title={`${role.emoji} Last chance for`}
        cta={`I’m ${p.name}, let me guess`}
        note={`Name the civilians’ word. Get it right and the ${role.team === 'solo' ? 'win is yours' : 'imposters win'}.`}
        onConfirm={() => setReady(true)}
      />
    )

  if (!locked)
    return (
      <div className="flex min-h-[calc(100dvh-64px)] flex-col px-4 pb-6 pt-6">
        <h2 className="t-display text-[34px]">{p.name}, what’s the word?</h2>
        <p className="mt-2 text-[15.5px] text-muted">Spelling doesn’t have to be perfect. The table gets the final say.</p>
        <TextField className="mt-6" value={guess} onChange={setGuess} placeholder="Type your guess" autoFocus maxLength={60} onEnter={() => guess.trim() && setLocked(true)} />
        <Button size="xl" block className="mt-auto" disabled={!guess.trim()} onClick={() => (feedback('vote'), setLocked(true))}>
          Lock in my guess
        </Button>
      </div>
    )

  return (
    <div className="flex min-h-[calc(100dvh-64px)] flex-col px-4 pb-6 pt-6 text-center">
      <p className="text-[16px] text-muted">{p.name} guessed</p>
      <p className="t-display mt-1 break-words" style={{ fontSize: fitFont(guess, 40, 'min(100vw, 560px) - 40px', 18) }}>“{guess.trim()}”</p>
      <p className="mt-6 text-[16px] text-muted">The civilians’ word was</p>
      <p className="t-display role-teal text-role mt-1" style={{ fontSize: fitFont(game.draw.primary, 44, 'min(100vw, 560px) - 40px', 18) }}>
        {game.draw.primary}
      </p>
      <p className={cx('t-label mx-auto mt-6 rounded-full px-4 py-2 text-[15px]', auto ? 'bg-teal/20' : 'bg-pink/15')}>{auto ? 'Looks like a match' : 'Doesn’t look like a match'}</p>
      <div className="mt-auto space-y-2">
        <Button size="xl" block variant={auto ? 'primary' : 'secondary'} onClick={() => (feedback('win'), gameActions.submitGuess(guess, true))}>
          Correct, they win
        </Button>
        <Button size="xl" block variant={auto ? 'secondary' : 'primary'} onClick={() => (feedback('lose'), gameActions.submitGuess(guess, false))}>
          Wrong guess
        </Button>
      </div>
    </div>
  )
}

function Confetti() {
  const bits = useMemo(
    () =>
      Array.from({ length: 36 }, (_, i) => ({
        left: Math.random() * 100,
        delay: Math.random() * 0.6,
        dur: 1.8 + Math.random() * 1.6,
        dx: `${(Math.random() - 0.5) * 120}px`,
        rot: `${Math.random() * 720}deg`,
        color: ['#ffb224', '#19c6b1', '#ff4f8b', '#8e6bff', '#4cb4ff', '#a8e04a'][i % 6],
        w: 6 + Math.random() * 6,
      })),
    [],
  )
  return (
    <div className="pointer-events-none fixed inset-0 z-40 overflow-hidden" aria-hidden>
      {bits.map((b, i) => (
        <span
          key={i}
          className="absolute top-0 rounded-sm"
          style={{
            left: `${b.left}%`,
            width: b.w,
            height: b.w * 1.6,
            background: b.color,
            animation: `confetti-fall ${b.dur}s ${b.delay}s cubic-bezier(.2,.6,.4,1) both`,
            ['--dx' as string]: b.dx,
            ['--rot' as string]: b.rot,
          }}
        />
      ))}
    </div>
  )
}

export function GameOver({ game }: { game: GameState }) {
  const session = useApp((s) => s.session)!
  const favourites = useApp((s) => s.data.favourites)
  const toggleFavourite = useApp((s) => s.toggleFavourite)
  const nextGame = useApp((s) => s.nextGame)
  const endSession = useApp((s) => s.endSession)
  const starting = useApp((s) => s.starting)
  const startError = useApp((s) => s.startError)
  const confirm = useApp((s) => s.confirm)
  const tab = useApp((s) => s.tab)
  const go = useApp((s) => s.go)
  const o = game.outcome!
  const rules = game.config.rules
  const points = scoreGame(game)
  const key = pairKey(game.draw.primary, game.draw.secondary ?? game.draw.primary)
  const fav = favourites.some((f) => f.key === key)
  const finalGame = session.config.sessionRounds > 0 && session.gameNumber >= session.config.sessionRounds
  const board = [...game.players].sort((a, b) => (session.scores[b.id] ?? 0) - (session.scores[a.id] ?? 0))
  const top = session.scores[board[0]?.id] ?? 0
  const winnerTeam = o.winner === 'solo' ? game.players.find((p) => p.id === o.winnerIds[0]) : null
  const showC = !!game.draw.tertiary && game.players.some((p) => game.roles[p.roleId].word === 'tertiary')
  const wordTiles = 1 + (game.draw.secondary ? 1 : 0) + (showC ? 1 : 0)

  useEffect(() => {
    feedback(o.winner === 'civilians' ? 'win' : 'lose')
  }, [o.winner])

  return (
    <div className="pb-8">
      <Confetti />
      <div className={cx(`role-${TEAM_COLOR[o.winner]}`, 'bg-role anim-pop mx-4 mt-2 rounded-[32px] p-6')}>
        <p className="t-label text-[15px] opacity-75">Game {session.gameNumber}{game.twist ? `, twist: ${game.twist.title}` : ''}</p>
        <h2 className="t-display mt-1 text-[clamp(40px,12vw,58px)]">{winnerTeam ? `${winnerTeam.name} wins` : `${TEAM_LABEL[o.winner]} win`}</h2>
        <p className="mt-2 text-[16px] opacity-85">{OUTCOME_COPY[o.reason]}</p>
      </div>

      <div className="mx-4 mt-3 grid grid-cols-2 gap-2.5">
        <WordTile color="teal" label="Civilians’ word" word={game.draw.primary} />
        {game.draw.secondary && <WordTile color="pink" label="Imposters’ word" word={game.draw.secondary} />}
        {showC && <WordTile color="violet" label="Undercover word" word={game.draw.tertiary!} />}
        <button
          type="button"
          onClick={() => toggleFavourite({ key, a: game.draw.primary, b: game.draw.secondary ?? game.draw.primary, sourceId: game.draw.sourceId, label: game.draw.label })}
          className={cx('card pressable flex items-start justify-between p-4 text-left', wordTiles % 2 === 0 ? 'col-span-2 flex-row items-center gap-3' : 'flex-col')}
        >
          <Star size={22} className="shrink-0 text-marigold" fill={fav ? 'currentColor' : 'none'} />
          <span className={cx('min-w-0', wordTiles % 2 === 0 ? 'flex-1' : 'mt-3')}>
            <span className="t-label block text-[14.5px]">{fav ? 'In favourites' : 'Save this pair'}</span>
            <span className="block text-[12.5px] text-muted">{game.draw.label}</span>
          </span>
        </button>
      </div>

      {rules.revealRolesAtEnd && (
        <section className="px-4 pt-6">
          <h3 className="t-title mb-2.5 px-1 text-[18px]">Who was who</h3>
          <div className="card divide-y divide-line overflow-hidden">
            {game.players.map((p) => {
              const r = game.roles[p.roleId]
              const won = o.winnerIds.includes(p.id)
              return (
                <div key={p.id} className="flex items-center gap-3 px-4 py-3">
                  <Avatar emoji={p.avatar} color={p.color} size={40} dim={!p.alive} />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="t-label truncate text-[16px]">{p.name}</span>
                      {won && <Crown size={15} className="shrink-0 text-marigold" />}
                    </div>
                    <div className="truncate text-[13.5px] text-muted">
                      {p.word ?? 'No word'}
                      {!p.alive && `, out in round ${p.eliminatedRound}`}
                    </div>
                  </div>
                  <Badge color={r.color}>
                    {r.emoji} {r.name}
                  </Badge>
                  <span className="t-label tabular w-8 text-right text-[14px] text-muted">+{points[p.id]}</span>
                </div>
              )
            })}
          </div>
        </section>
      )}

      <section className="px-4 pt-6">
        <h3 className="t-title mb-2.5 flex items-center gap-2 px-1 text-[18px]">
          <Trophy size={18} /> {finalGame ? 'Final leaderboard' : 'Session scores'}
          {session.config.sessionRounds > 0 && <span className="t-label text-[14px] text-muted">game {session.gameNumber} of {session.config.sessionRounds}</span>}
        </h3>
        <div className="card p-2">
          {board.map((p, i) => {
            const s = session.scores[p.id] ?? 0
            return (
              <div key={p.id} className="flex items-center gap-3 rounded-2xl px-2 py-2">
                <span className="t-title tabular w-6 text-center text-[17px] text-faint">{i + 1}</span>
                <Avatar emoji={p.avatar} color={p.color} size={34} />
                <span className="t-label min-w-0 flex-1 truncate text-[15.5px]">{p.name}</span>
                <span className="h-2.5 w-20 overflow-hidden rounded-full bg-raised">
                  <span className="block h-full rounded-full bg-marigold" style={{ width: `${top ? (s / top) * 100 : 0}%` }} />
                </span>
                <span className="t-title tabular w-8 text-right text-[17px]">{s}</span>
              </div>
            )
          })}
        </div>
        <p className="mt-2 px-1 text-[13px] text-faint">Civilian win +1, imposter-side win +2, solo win +3, correct guess +1.</p>
      </section>

      {startError && <p className="mx-4 mt-4 rounded-2xl bg-pink/12 px-4 py-3 text-[14.5px] text-danger">{startError}</p>}
      <div className="space-y-2 px-4 pt-6">
        {!finalGame && (
          <Button size="xl" block icon={<RotateCcw size={22} />} disabled={starting} onClick={() => void nextGame()}>
            {starting ? 'Dealing…' : 'Next game, new word'}
          </Button>
        )}
        <div className="grid grid-cols-2 gap-2">
          <Button
            variant="secondary"
            size="lg"
            icon={<Settings2 size={18} />}
            onClick={async () => {
              if (!finalGame && !(await confirm({ title: 'Change the setup?', body: 'This ends the current session. Scores so far stay in your history.', confirm: 'Change setup' }))) return
              endSession()
              tab('home')
              go('setup')
            }}
          >
            Change setup
          </Button>
          <Button variant={finalGame ? 'primary' : 'secondary'} size="lg" onClick={endSession}>
            {finalGame ? 'Finish' : 'End session'}
          </Button>
        </div>
      </div>
    </div>
  )
}

function WordTile({ color, label, word }: { color: string; label: string; word: string }) {
  return (
    <div className={cx(`role-${color}`, 'bg-role flex min-h-[104px] flex-col justify-between rounded-[22px] p-4')}>
      <span className="t-label text-[13px] opacity-75">{label}</span>
      <span className="t-display leading-tight" style={{ fontSize: fitFont(word, 24, '(min(100vw, 560px) - 42px) / 2 - 32px', 13) }}>
        {word}
      </span>
    </div>
  )
}
