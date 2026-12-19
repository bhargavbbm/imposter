import { useApp } from '../../../state/store'
import { DEFAULT_RULES, type Rules } from '../../../engine'
import { Button, List, Screen, Section, Segmented, Stepper, Toggle, TopBar } from '../../components/kit'
import { formatDuration } from '../../format'

const TIMER_STEPS = [0, 30, 45, 60, 90, 120, 180, 240, 300, 420, 600]

function TimerRow({ label, detail, value, onChange }: { label: string; detail: string; value: number; onChange: (n: number) => void }) {
  const i = Math.max(0, TIMER_STEPS.findIndex((t) => t >= value))
  return (
    <div className="flex min-h-[64px] items-center gap-3 px-4 py-2">
      <div className="min-w-0 flex-1">
        <div className="t-label text-[16px]">{label}</div>
        <div className="text-[13.5px] text-muted">{detail}</div>
      </div>
      <div className="flex items-center gap-1 rounded-2xl bg-raised p-1">
        <button type="button" aria-label={`Shorter ${label}`} disabled={i === 0} onClick={() => onChange(TIMER_STEPS[i - 1])} className="pressable grid h-10 w-10 place-items-center rounded-xl text-[20px] hover:bg-surface">
          −
        </button>
        <span className="t-label tabular w-16 text-center text-[15px]" aria-live="polite">
          {value ? formatDuration(value) : 'Off'}
        </span>
        <button type="button" aria-label={`Longer ${label}`} disabled={i >= TIMER_STEPS.length - 1} onClick={() => onChange(TIMER_STEPS[Math.min(TIMER_STEPS.length - 1, i + 1)])} className="pressable grid h-10 w-10 place-items-center rounded-xl text-[20px] hover:bg-surface">
          +
        </button>
      </div>
    </div>
  )
}

export default function SetupRules() {
  const config = useApp((s) => s.draft.config)
  const setRules = useApp((s) => s.setRules)
  const setDraft = useApp((s) => s.setDraft)
  const r = config.rules
  const set = (patch: Partial<Rules>) => setRules(patch)

  return (
    <Screen>
      <TopBar title="Rules and timers" right={<Button variant="ghost" size="sm" onClick={() => setRules(DEFAULT_RULES)}>Reset</Button>} />

      <Section title="How the game ends">
        <Segmented
          value={r.flow}
          onChange={(flow) => set({ flow })}
          options={[
            { value: 'elimination', label: 'Elimination rounds' },
            { value: 'single', label: 'One final vote' },
          ]}
        />
        <p className="mt-2 px-1 text-[14px] leading-snug text-muted">
          {r.flow === 'elimination'
            ? 'Vote someone out each round until every imposter is caught, or they match the civilians.'
            : 'One vote decides it. Catch any imposter and civilians win.'}
        </p>
      </Section>

      <Section title="Rounds and timers">
        <List>
          <Stepper label="Clue laps before voting" detail={r.clueRounds ? 'Each player gives a clue per lap' : 'Skip straight to open discussion'} value={r.clueRounds} min={0} max={5} onChange={(clueRounds) => set({ clueRounds })} />
          <TimerRow label="Clue timer" detail="Time for each player’s clue" value={r.clueSeconds} onChange={(clueSeconds) => set({ clueSeconds })} />
          <TimerRow label="Discussion" detail="Countdown before the vote" value={r.discussionSeconds} onChange={(discussionSeconds) => set({ discussionSeconds })} />
          <TimerRow label="Voting" detail="Countdown during the vote" value={r.votingSeconds} onChange={(votingSeconds) => set({ votingSeconds })} />
          <Stepper label="Games in this session" detail={config.sessionRounds ? 'A final leaderboard after the last one' : 'Keep playing until you stop'} value={config.sessionRounds} min={0} max={20} onChange={(sessionRounds) => setDraft({ sessionRounds })} />
        </List>
      </Section>

      <Section title="Voting">
        <Segmented
          value={r.voteMethod}
          onChange={(voteMethod) => set({ voteMethod })}
          options={[
            { value: 'secret', label: 'Secret ballot' },
            { value: 'group', label: 'Group decides' },
          ]}
        />
        <p className="mt-2 px-1 text-[14px] leading-snug text-muted">
          {r.voteMethod === 'secret' ? 'Pass the phone and everyone votes privately.' : 'Vote out loud or by pointing, then tap who the group chose.'}
        </p>
        <List className="mt-3">
          <Toggle checked={r.allowSkipVote} onChange={(allowSkipVote) => set({ allowSkipVote })} label="Allow skipping" detail="Players can vote to eliminate nobody" />
          <div className="px-4 py-3">
            <div className="t-label text-[16px]">When there’s a tie</div>
            <Segmented
              className="mt-2"
              value={r.tieRule}
              onChange={(tieRule) => set({ tieRule })}
              options={[
                { value: 'revote', label: 'Revote' },
                { value: 'nobody', label: 'Nobody out' },
                { value: 'random', label: 'Random' },
              ]}
            />
          </div>
        </List>
      </Section>

      <Section title="Imposters">
        <List>
          <Toggle checked={r.imposterGetsWord} onChange={(imposterGetsWord) => set({ imposterGetsWord })} label="Imposters get a related word" detail="Off: imposters get no word and must bluff from scratch" />
          <Toggle checked={r.imposterKnowsRole} onChange={(imposterKnowsRole) => set({ imposterKnowsRole })} label="Imposters know they’re imposters" detail="Off: their word looks like everyone else’s card" />
          <Toggle checked={r.imposterFinalGuess} onChange={(imposterFinalGuess) => set({ imposterFinalGuess })} label="Final guess for caught imposters" detail="Name the civilians’ word to steal the win" />
          <Toggle checked={r.mrWhiteGuess} onChange={(mrWhiteGuess) => set({ mrWhiteGuess })} label="Mr. White guesses when caught" />
          <Toggle checked={r.wordlessHint} onChange={(wordlessHint) => set({ wordlessHint })} label="Hint for players without a word" detail="Shows them the category name" />
          <Toggle checked={r.wordlessNotFirst} onChange={(wordlessNotFirst) => set({ wordlessNotFirst })} label="Players without a word never go first" />
          <Toggle
            checked={r.spreadRoles !== false}
            onChange={(spreadRoles) => set({ spreadRoles })}
            label="Spread roles around"
            detail="Someone who was just the imposter or undercover is less likely to get it again. Never impossible, so nobody can be sure."
          />
        </List>
      </Section>

      <Section title="Reveals">
        <List>
          <Toggle checked={r.revealRoleOnElimination} onChange={(revealRoleOnElimination) => set({ revealRoleOnElimination })} label="Show role when someone is voted out" />
          <Toggle checked={r.revealRolesAtEnd} onChange={(revealRolesAtEnd) => set({ revealRolesAtEnd })} label="Reveal every role at the end" />
          <Toggle checked={r.eliminatedCanSpectate} onChange={(eliminatedCanSpectate) => set({ eliminatedCanSpectate })} label="Eliminated players can watch" detail="They may privately peek at every role. Off: they step away" />
        </List>
      </Section>
      <div className="h-10" />
    </Screen>
  )
}
