import { useState } from 'react'
import { Eye, Flag, Ghost, Home as HomeIcon, MoreHorizontal } from 'lucide-react'
import { useApp, gameActions } from '../../../state/store'
import { Avatar, Button, EmptyState, IconButton, Screen, Sheet } from '../../components/kit'
import Reveal from './Reveal'
import { Clues, Discussion, LineUp } from './Talk'
import Vote from './Vote'
import { Elimination, GameOver, Guess } from './Outcome'
import { PrivatePeek, SpectatorPeek } from './common'

const PHASE_LABEL = {
  reveal: 'Dealing words',
  clues: 'Clues',
  discussion: 'Discussion',
  voting: 'Voting',
  elimination: 'Result',
  guess: 'Last guess',
  over: 'Game over',
} as const

export default function Play() {
  const session = useApp((s) => s.session)
  const tab = useApp((s) => s.tab)
  const confirm = useApp((s) => s.confirm)
  const [menu, setMenu] = useState(false)
  const [peek, setPeek] = useState<{ kind: 'word' | 'spectate'; id: string } | null>(null)
  const [choose, setChoose] = useState<'word' | 'spectate' | null>(null)

  if (!session)
    return (
      <Screen>
        <EmptyState emoji="🎭" title="No game in progress" body="Start a new game from the home screen." action={<Button onClick={() => tab('home')}>Go home</Button>} />
      </Screen>
    )

  const game = session.game
  const canPeek = ['clues', 'discussion', 'voting'].includes(game.phase)
  const spectators = game.players.filter((p) => !p.alive)
  const canSpectate = canPeek && game.config.rules.eliminatedCanSpectate && spectators.length > 0

  const body = (() => {
    if (peek?.kind === 'word') return <PrivatePeek game={game} playerId={peek.id} onDone={() => setPeek(null)} />
    if (peek?.kind === 'spectate') return <SpectatorPeek game={game} playerId={peek.id} onDone={() => setPeek(null)} />
    switch (game.phase) {
      case 'reveal':
        return <Reveal key={game.id} game={game} />
      case 'clues':
        return <Clues game={game} />
      case 'discussion':
        return <Discussion key={game.round} game={game} />
      case 'voting':
        return <Vote game={game} />
      case 'elimination':
        return <Elimination key={`${game.round}-${game.votes.length}`} game={game} />
      case 'guess':
        return <Guess game={game} />
      case 'over':
        return <GameOver key={game.id} game={game} />
    }
  })()

  return (
    <Screen className="min-h-[100dvh]">
      <header className="safe-top sticky top-0 z-20 bg-bg/85 backdrop-blur-md">
        <div className="flex h-16 items-center gap-2 px-3">
          <div className="min-w-0 flex-1 pl-1">
            <p className="t-title truncate text-[18px]">{peek ? (peek.kind === 'word' ? 'Check my word' : 'Spectator view') : PHASE_LABEL[game.phase]}</p>
            <p className="truncate text-[13px] text-muted">
              Game {session.gameNumber}
              {game.phase !== 'reveal' && game.phase !== 'over' ? `, round ${game.round}` : ''}
              {session.config.sessionRounds ? ` of ${session.config.sessionRounds}` : ''}
            </p>
          </div>
          {peek ? (
            <Button variant="secondary" size="sm" onClick={() => setPeek(null)}>
              Cancel
            </Button>
          ) : (
            <IconButton label="Game menu" onClick={() => setMenu(true)}>
              <MoreHorizontal size={24} />
            </IconButton>
          )}
        </div>
      </header>
      {body}

      <Sheet open={menu} onClose={() => setMenu(false)} title="Game menu">
        <div className="space-y-4">
          {game.phase !== 'reveal' && game.phase !== 'over' && (
            <div className="card p-4">
              <LineUp game={game} />
            </div>
          )}
          <div className="grid gap-2">
            {canPeek && (
              <Button variant="secondary" size="lg" block icon={<Eye size={20} />} onClick={() => (setMenu(false), setChoose('word'))}>
                Check my word
              </Button>
            )}
            {canSpectate && (
              <Button variant="secondary" size="lg" block icon={<Ghost size={20} />} onClick={() => (setMenu(false), setChoose('spectate'))}>
                Spectator view for eliminated players
              </Button>
            )}
            <Button variant="secondary" size="lg" block icon={<HomeIcon size={20} />} onClick={() => (setMenu(false), tab('home'))}>
              Pause and go home
            </Button>
            {game.phase !== 'over' && (
              <Button
                variant="danger"
                size="lg"
                block
                icon={<Flag size={20} />}
                onClick={async () => {
                  setMenu(false)
                  if (await confirm({ title: 'End this game now?', body: 'Anyone still hiding wins. The result goes into your history.', confirm: 'End game', tone: 'danger' })) gameActions.endEarly()
                }}
              >
                End this game
              </Button>
            )}
          </div>
        </div>
      </Sheet>

      <Sheet open={!!choose} onClose={() => setChoose(null)} title={choose === 'spectate' ? 'Who is watching?' : 'Whose word?'}>
        <p className="mb-3 text-[14.5px] text-muted">{choose === 'spectate' ? 'Only eliminated players can open the spectator view.' : 'You’ll pass a privacy screen before anything is shown.'}</p>
        <div className="grid grid-cols-2 gap-2">
          {(choose === 'spectate' ? spectators : game.players).map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => {
                setPeek({ kind: choose!, id: p.id })
                setChoose(null)
              }}
              className="card pressable flex items-center gap-2.5 p-3 text-left"
            >
              <Avatar emoji={p.avatar} color={p.color} size={36} dim={!p.alive && choose === 'word'} />
              <span className="t-label truncate text-[15.5px]">{p.name}</span>
            </button>
          ))}
        </div>
      </Sheet>
    </Screen>
  )
}
