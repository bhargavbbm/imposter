import { useState } from 'react'
import { Ban, Check, Lock } from 'lucide-react'
import { currentVote, pendingVoters, type GameState } from '../../../engine'
import { gameActions, useApp } from '../../../state/store'
import { Avatar, Button, cx } from '../../components/kit'
import { Handoff, TimerDial, useCountdown } from './common'
import { feedback } from '../../../lib/feedback'

function Candidates({ game, candidates, exclude, selected, onSelect, allowSkip }: { game: GameState; candidates: string[]; exclude?: string; selected: string | null; onSelect: (id: string) => void; allowSkip: boolean }) {
  return (
    <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3" role="radiogroup" aria-label="Choose who to vote out">
      {candidates
        .filter((id) => id !== exclude)
        .map((id) => {
          const p = game.players.find((x) => x.id === id)!
          const on = selected === id
          return (
            <button
              key={id}
              type="button"
              role="radio"
              aria-checked={on}
              onClick={() => (feedback('tap'), onSelect(id))}
              className={cx('pressable flex items-center gap-3 rounded-[22px] p-3 text-left', on ? 'bg-pink text-white' : 'card')}
            >
              <Avatar emoji={p.avatar} color={p.color} size={44} />
              <span className="t-label min-w-0 flex-1 truncate text-[16.5px]">{p.name}</span>
              {on && <Check size={20} strokeWidth={3} />}
            </button>
          )
        })}
      {allowSkip && (
        <button
          type="button"
          role="radio"
          aria-checked={selected === 'skip'}
          onClick={() => (feedback('tap'), onSelect('skip'))}
          className={cx('pressable flex items-center gap-3 rounded-[22px] border-2 border-dashed p-3 text-left', selected === 'skip' ? 'border-ink bg-ink text-bg' : 'border-line')}
        >
          <span className="grid h-11 w-11 place-items-center rounded-[38%] bg-raised text-ink">
            <Ban size={22} />
          </span>
          <span className="t-label flex-1 text-[16px]">Skip</span>
        </button>
      )}
    </div>
  )
}

function VoteTimer({ game }: { game: GameState }) {
  const secs = game.config.rules.votingSeconds
  const t = useCountdown(secs, { autoStart: true, resetKey: game.votes.length })
  if (!secs) return null
  return (
    <div className="flex justify-center pb-2">
      <TimerDial total={secs} left={t.left} running={t.running} onToggle={t.toggle} size="sm" />
    </div>
  )
}

export default function Vote({ game }: { game: GameState }) {
  const vote = currentVote(game)!
  const rules = game.config.rules
  const tied = vote.isRevote ? vote.candidates.map((id) => game.players.find((p) => p.id === id)!.name) : []
  return (
    <div className="flex min-h-[calc(100dvh-64px)] flex-col pb-6">
      {vote.isRevote && (
        <div className="mx-4 mt-2 rounded-[22px] bg-marigold p-4 text-marigold-ink">
          <p className="t-title text-[19px]">It’s a tie</p>
          <p className="text-[15px]">Revote between {tied.join(' and ')}. A second tie means nobody leaves.</p>
        </div>
      )}
      {rules.voteMethod === 'secret' ? <SecretVote key={game.votes.length} game={game} /> : <GroupVote key={game.votes.length} game={game} />}
    </div>
  )
}

function SecretVote({ game }: { game: GameState }) {
  const vote = currentVote(game)!
  const pending = pendingVoters(game)
  const voter = pending[0]
  const [ready, setReady] = useState(false)
  const [choice, setChoice] = useState<string | null>(null)
  const voted = Object.keys(vote.ballots).length
  const total = voted + pending.length

  if (!voter)
    return (
      <div className="anim-fade flex flex-1 flex-col items-center justify-center px-6 text-center">
        <span className="anim-pop grid h-24 w-24 place-items-center rounded-full bg-marigold text-marigold-ink">
          <Lock size={44} />
        </span>
        <h2 className="t-display mt-6 text-[40px]">All votes are in</h2>
        <p className="mt-2 text-[16px] text-muted">Put the phone where everyone can see it.</p>
        <Button size="xl" block className="mt-10" onClick={() => (feedback('eliminate'), gameActions.resolveVotes())}>
          Reveal the result
        </Button>
      </div>
    )

  if (!ready)
    return (
      <Handoff
        key={voter.id}
        player={voter}
        step={`Vote ${voted + 1} of ${total}`}
        title="Secret ballot. Pass the phone to"
        cta={`I’m ${voter.name}, let me vote`}
        onConfirm={() => {
          setChoice(null)
          setReady(true)
        }}
      />
    )

  return (
    <div key={voter.id} className="anim-fade flex flex-1 flex-col px-4 pt-2">
      <VoteTimer game={game} />
      <p className="t-label tabular text-center text-[14px] text-muted">
        Vote {voted + 1} of {total}
      </p>
      <h2 className="t-title mt-1 text-center text-[26px]">{voter.name}, who is the imposter?</h2>
      <p className="mb-4 mt-1 text-center text-[14.5px] text-muted">Nobody sees your vote. Only the totals are shown.</p>
      <Candidates game={game} candidates={vote.candidates} exclude={vote.candidates.length > 1 ? voter.id : undefined} selected={choice} onSelect={setChoice} allowSkip={game.config.rules.allowSkipVote} />
      <div className="mt-auto pt-6">
        <Button
          size="xl"
          block
          variant={choice ? 'primary' : 'secondary'}
          disabled={!choice}
          icon={<Lock size={20} />}
          onClick={() => {
            feedback('vote')
            gameActions.castVote(voter.id, choice!)
            setReady(false)
            setChoice(null)
          }}
        >
          {choice ? (choice === 'skip' ? 'Lock in: skip' : `Lock in vote`) : 'Choose someone'}
        </Button>
      </div>
    </div>
  )
}

function GroupVote({ game }: { game: GameState }) {
  const vote = currentVote(game)!
  const confirm = useApp((s) => s.confirm)
  const [choice, setChoice] = useState<string | null>(null)
  const rules = game.config.rules
  const allowSkip = rules.allowSkipVote
  const name = (id: string) => game.players.find((p) => p.id === id)?.name ?? ''
  return (
    <div className="flex flex-1 flex-col px-4 pt-3">
      <VoteTimer game={game} />
      <h2 className="t-display text-center text-[34px]">Who’s out?</h2>
      <p className="mb-5 mt-1 text-center text-[15px] text-muted">Vote out loud or point on three. Then tap who the group chose.</p>
      <Candidates game={game} candidates={vote.candidates} selected={choice} onSelect={setChoice} allowSkip={allowSkip} />
      <div className="mt-auto pt-6">
        <Button
          size="xl"
          block
          disabled={!choice}
          onClick={async () => {
            if (!choice) return
            const ok = await confirm(
              choice === 'skip'
                ? { title: 'Nobody leaves this round?', body: rules.flow === 'single' ? 'With one final vote, that means the imposters get away.' : undefined, confirm: 'Skip the vote' }
                : { title: `Vote out ${name(choice)}?`, confirm: `Vote out ${name(choice)}`, tone: 'danger' },
            )
            if (!ok) return
            feedback('eliminate')
            gameActions.groupDecision(choice === 'skip' ? null : choice)
          }}
        >
          {choice ? (choice === 'skip' ? 'Skip this vote' : `Vote out ${name(choice)}`) : 'Choose someone'}
        </Button>
      </div>
    </div>
  )
}
