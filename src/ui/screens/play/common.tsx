import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react'
import { Fingerprint, Pause, Play as PlayIcon, Plus } from 'lucide-react'
import type { GameState, PlayerState } from '../../../engine'
import { useApp } from '../../../state/store'
import { feedback } from '../../../lib/feedback'
import { Avatar, Button, cx } from '../../components/kit'
import { clock, fitFont } from '../../format'

/* ---------- Countdown ---------- */

export function useCountdown(seconds: number, opts: { autoStart?: boolean; onEnd?: () => void; resetKey?: unknown } = {}) {
  const [left, setLeft] = useState(seconds)
  const [running, setRunning] = useState(!!opts.autoStart && seconds > 0)
  const end = useRef(opts.onEnd)
  end.current = opts.onEnd
  useEffect(() => {
    setLeft(seconds)
    setRunning(!!opts.autoStart && seconds > 0)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [seconds, opts.resetKey])
  useEffect(() => {
    if (!running) return
    const t = setInterval(() => {
      setLeft((l) => {
        const n = l - 1
        if (n <= 3 && n > 0) feedback('tick')
        if (n <= 0) {
          setRunning(false)
          feedback('alarm')
          end.current?.()
          return 0
        }
        return n
      })
    }, 1000)
    return () => clearInterval(t)
  }, [running])
  return {
    left,
    running,
    done: seconds > 0 && left === 0,
    toggle: () => setRunning((r) => (left > 0 ? !r : r)),
    add: (s: number) => {
      setLeft((l) => l + s)
      setRunning(true)
    },
    reset: () => {
      setLeft(seconds)
      setRunning(false)
    },
  }
}

export function TimerDial({ total, left, running, onToggle, onAdd, size = 'lg' }: { total: number; left: number; running: boolean; onToggle: () => void; onAdd?: () => void; size?: 'lg' | 'sm' }) {
  const pct = total ? Math.min(1, left / total) : 0
  const urgent = left <= 10 && left > 0
  const done = left === 0
  const d = size === 'lg' ? 188 : 92
  const r = d / 2 - 8
  const c = 2 * Math.PI * r
  return (
    <div className="flex items-center justify-center gap-4">
      <div className="relative" style={{ width: d, height: d }}>
        <svg width={d} height={d} className="-rotate-90" aria-hidden>
          <circle cx={d / 2} cy={d / 2} r={r} fill="none" strokeWidth={size === 'lg' ? 10 : 7} className="stroke-raised" />
          <circle
            cx={d / 2}
            cy={d / 2}
            r={r}
            fill="none"
            strokeWidth={size === 'lg' ? 10 : 7}
            strokeLinecap="round"
            strokeDasharray={c}
            strokeDashoffset={c * (1 - pct)}
            className={cx('transition-[stroke-dashoffset] duration-1000 ease-linear', urgent || done ? 'stroke-pink' : 'stroke-marigold')}
          />
        </svg>
        <div className="absolute inset-0 grid place-items-center">
          <span className={cx('t-display tabular', size === 'lg' ? 'text-[46px]' : 'text-[22px]', done && 'anim-wobble text-danger')} role="timer" aria-live={urgent ? 'assertive' : 'off'}>
            {done ? (size === 'lg' ? 'Time!' : '0:00') : clock(left)}
          </span>
        </div>
      </div>
      {size === 'lg' && (
        <div className="flex flex-col gap-2">
          <button type="button" aria-label={running ? 'Pause timer' : 'Start timer'} onClick={() => (feedback('tap'), onToggle())} disabled={done} className="pressable grid h-14 w-14 place-items-center rounded-2xl bg-raised disabled:opacity-40">
            {running ? <Pause size={24} /> : <PlayIcon size={24} fill="currentColor" />}
          </button>
          {onAdd && (
            <button type="button" aria-label="Add 30 seconds" onClick={() => (feedback('tap'), onAdd())} className="pressable t-label grid h-14 w-14 place-items-center rounded-2xl bg-raised text-[14px]">
              <span className="flex items-center">
                <Plus size={14} />
                30s
              </span>
            </button>
          )}
        </div>
      )}
    </div>
  )
}

/* ---------- Hand-off & secret card ---------- */

export function Handoff({ player, title, cta, note, step, onConfirm }: { player: PlayerState; title: string; cta: string; note?: ReactNode; step?: string; onConfirm: () => void }) {
  return (
    <div className="weave anim-fade flex min-h-[calc(100dvh-64px)] flex-col items-center px-6 pb-8 pt-6 text-center">
      {step && <p className="t-label tabular text-[14px] text-muted">{step}</p>}
      <div className="flex flex-1 flex-col items-center justify-center">
        <p className="text-[17px] text-muted">{title}</p>
        <div className="anim-pop my-6">
          <Avatar emoji={player.avatar} color={player.color} size={112} />
        </div>
        <h2 className="t-display max-w-full break-words text-[clamp(44px,13vw,72px)]">{player.name}</h2>
        {note && <p className="mt-4 max-w-[30ch] text-[15px] leading-snug text-muted">{note}</p>}
      </div>
      <Button
        size="xl"
        block
        onClick={() => {
          feedback('pass')
          onConfirm()
        }}
      >
        {cta}
      </Button>
      <p className="mt-3 text-[13.5px] text-faint">Not {player.name}? Don’t tap. Hand the phone over.</p>
    </div>
  )
}

export function SecretContent({ game, player }: { game: GameState; player: PlayerState }) {
  const role = game.roles[player.roleId]
  const knows = role.knowsRole
  const hint = player.word === null && game.config.rules.wordlessHint ? game.draw.label : null
  return (
    <div className="anim-word flex h-full flex-col items-center justify-center px-5 text-center">
      {knows && (
        <p className="t-label chip-on-role mb-4 rounded-full px-4 py-1.5 text-[15px]">
          {role.emoji} You are {role.id === 'mrwhite' ? 'Mr. White' : `the ${role.name}`}
        </p>
      )}
      {player.word ? (
        <>
          <p className="text-[15px] opacity-75">{knows && role.team !== 'civilians' ? 'Your decoy word' : 'Your word'}</p>
          <p className="t-display mt-2 max-w-full" style={{ fontSize: fitFont(player.word, 68, 'min(100vw, 560px) - 84px', 22) }}>
            {player.word}
          </p>
        </>
      ) : (
        <>
          <p className="t-display text-[clamp(38px,11vw,60px)]">No word</p>
          <p className="mt-3 max-w-[26ch] text-[15px] leading-snug opacity-80">Listen to the clues, blend in, and work out the word.</p>
          {hint && <p className="t-label chip-on-role mt-3 rounded-full px-3 py-1 text-[14px]">Hint: {hint}</p>}
        </>
      )}
      {knows && role.description && !role.builtIn && <p className="mt-4 max-w-[30ch] text-[14px] leading-snug opacity-80">{role.description}</p>}
      {knows && role.id === 'imposter' && player.word && <p className="mt-4 max-w-[30ch] text-[14px] leading-snug opacity-80">Everyone else has a related word. Give clues that could fit both.</p>}
    </div>
  )
}

/**
 * The card that hides a secret. Hold mode: visible only while pressed.
 * Tap mode: tap to show, tap again to hide. `onSeen` fires once the secret has been visible.
 */
export function SecretCard({ color, children, onSeen, label = 'your word' }: { color: string; children: ReactNode; onSeen?: () => void; label?: string }) {
  const style = useApp((s) => s.data.settings.revealStyle)
  const [shown, setShown] = useState(false)
  const seenTimer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const show = useCallback(() => {
    setShown(true)
    feedback('reveal')
    seenTimer.current = setTimeout(() => onSeen?.(), 350)
  }, [onSeen])
  const hide = useCallback(() => {
    setShown((was) => {
      if (was) feedback('hide')
      return false
    })
    if (seenTimer.current) clearTimeout(seenTimer.current)
  }, [])
  useEffect(() => () => {
    if (seenTimer.current) clearTimeout(seenTimer.current)
  }, [])

  const handlers =
    style === 'hold'
      ? {
          onPointerDown: (e: React.PointerEvent) => {
            ;(e.target as HTMLElement).setPointerCapture?.(e.pointerId)
            show()
          },
          onPointerUp: hide,
          onPointerCancel: hide,
          onPointerLeave: hide,
          onKeyDown: (e: React.KeyboardEvent) => (e.key === ' ' || e.key === 'Enter') && !e.repeat && show(),
          onKeyUp: hide,
          onContextMenu: (e: React.MouseEvent) => e.preventDefault(),
        }
      : { onClick: () => (shown ? hide() : show()) }

  return (
    <button
      type="button"
      aria-label={shown ? `Hide ${label}` : style === 'hold' ? `Press and hold to see ${label}` : `Tap to see ${label}`}
      aria-pressed={shown}
      className={cx(`role-${color}`, 'relative w-full select-none overflow-hidden rounded-[32px] transition-transform duration-200', shown ? 'bg-role scale-[1.01]' : 'bg-surface')}
      style={{ height: 'min(56vh, 460px)', touchAction: 'none', WebkitTouchCallout: 'none' }}
      {...handlers}
    >
      {shown ? (
        children
      ) : (
        <div className="weave flex h-full flex-col items-center justify-center gap-4 text-center">
          <span className="role-chalk grid h-24 w-24 place-items-center rounded-full bg-raised text-ink">
            <Fingerprint size={52} strokeWidth={1.5} />
          </span>
          <span className="t-title text-[22px]">{style === 'hold' ? 'Press and hold' : 'Tap to reveal'}</span>
          <span className="max-w-[26ch] text-[14.5px] text-muted">{style === 'hold' ? `Your ${label} shows only while your finger is down.` : 'Make sure nobody is looking over your shoulder.'}</span>
        </div>
      )}
    </button>
  )
}

/** Private re-check of one player's word, with a hand-off guard. */
export function PrivatePeek({ game, playerId, onDone }: { game: GameState; playerId: string; onDone: () => void }) {
  const player = game.players.find((p) => p.id === playerId)!
  const [ready, setReady] = useState(false)
  if (!ready) return <Handoff player={player} title="Only this player should look" cta={`I’m ${player.name}`} onConfirm={() => setReady(true)} />
  return (
    <div className="flex min-h-[calc(100dvh-64px)] flex-col gap-4 px-4 pb-6 pt-2">
      <SecretCard color="secret">
        <SecretContent game={game} player={player} />
      </SecretCard>
      <Button size="xl" block onClick={onDone}>
        Done
      </Button>
    </div>
  )
}

/** Eliminated players may privately view every role. */
export function SpectatorPeek({ game, playerId, onDone }: { game: GameState; playerId: string; onDone: () => void }) {
  const player = game.players.find((p) => p.id === playerId)!
  const [ready, setReady] = useState(false)
  if (!ready) return <Handoff player={player} title="Spectator view, only for" cta={`I’m ${player.name}`} note="You are out of the game. Keep what you see to yourself." onConfirm={() => setReady(true)} />
  return (
    <div className="flex min-h-[calc(100dvh-64px)] flex-col gap-3 px-4 pb-6 pt-2">
      <SecretCard color="secret" label="every role">
        <div className="anim-word h-full overflow-y-auto p-5 text-left">
          <p className="t-label mb-3 text-[15px]">Words: {game.draw.primary} / {game.draw.secondary ?? 'none'}{game.draw.tertiary ? ` / ${game.draw.tertiary}` : ''}</p>
          <ul className="space-y-1.5">
            {game.players.map((p) => (
              <li key={p.id} className="flex items-center gap-2 text-[15px]">
                <span>{p.avatar}</span>
                <span className={cx('t-label flex-1 truncate', !p.alive && 'line-through opacity-60')}>{p.name}</span>
                <span>{game.roles[p.roleId].emoji} {game.roles[p.roleId].name}</span>
              </li>
            ))}
          </ul>
        </div>
      </SecretCard>
      <Button size="xl" block onClick={onDone}>
        Done
      </Button>
    </div>
  )
}
