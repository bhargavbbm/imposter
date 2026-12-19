import { useState } from 'react'
import { EyeOff } from 'lucide-react'
import type { GameState } from '../../../engine'
import { currentRevealPlayer } from '../../../engine'
import { gameActions } from '../../../state/store'
import { Button } from '../../components/kit'
import { Handoff, SecretCard, SecretContent } from './common'
import { feedback } from '../../../lib/feedback'

/**
 * Pass-and-play distribution:
 *   hand-off (who should hold the phone) → secret card (hold or tap) → hide & pass.
 * The word is never on screen while the phone changes hands.
 */
export default function Reveal({ game }: { game: GameState }) {
  const player = currentRevealPlayer(game)
  const [stage, setStage] = useState<'handoff' | 'card'>('handoff')
  const [seen, setSeen] = useState(false)
  if (!player) return null
  const step = `${game.revealIndex + 1} of ${game.players.length}`
  const last = game.revealIndex === game.players.length - 1

  if (stage === 'handoff')
    return (
      <Handoff
        key={player.id}
        player={player}
        step={step}
        title={game.revealIndex === 0 ? 'First, hand the phone to' : 'Pass the phone to'}
        cta={`I’m ${player.name}, show my word`}
        note="Hold it so nobody else can see the screen."
        onConfirm={() => {
          setSeen(false)
          setStage('card')
        }}
      />
    )

  return (
    <div key={player.id} className="anim-fade flex min-h-[calc(100dvh-64px)] flex-col gap-4 px-4 pb-6 pt-2">
      <p className="t-label tabular text-center text-[14px] text-muted">
        {player.name}, {step}
      </p>
      <SecretCard color="secret" onSeen={() => setSeen(true)}>
        <SecretContent game={game} player={player} />
      </SecretCard>
      <div className="mt-auto">
        <Button
          size="xl"
          block
          disabled={!seen}
          icon={<EyeOff size={22} />}
          onClick={() => {
            feedback('pass')
            setStage('handoff')
            setSeen(false)
            gameActions.confirmReveal()
          }}
        >
          {seen ? (last ? 'Got it, start the game' : 'Got it, hide and pass on') : 'Look at your word first'}
        </Button>
        <p className="mt-3 text-center text-[13.5px] text-faint">Forgot it later? Use “Check my word” from the menu.</p>
      </div>
    </div>
  )
}
