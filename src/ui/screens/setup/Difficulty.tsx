import { useApp, navBack } from '../../../state/store'
import { DIFFICULTIES, RELATIONS } from '../../../engine'
import { preferredDifficulty } from '../../../personalization/engine'
import { Screen, Section, TopBar, cx } from '../../components/kit'
import { feedback } from '../../../lib/feedback'

const EXAMPLES: Record<string, [string, string]> = {
  easy: ['Tea', 'Lassi'],
  medium: ['Tea', 'Coffee'],
  hard: ['Tea', 'Chai'],
  expert: ['Ephemeral', 'Transient'],
  chaos: ['Tea', 'Traffic cone'],
}

export default function SetupDifficulty() {
  const difficulty = useApp((s) => s.draft.config.difficulty)
  const setDraft = useApp((s) => s.setDraft)
  const profile = useApp((s) => s.data.usage[s.draft.groupId ?? 'global'])
  const usual = preferredDifficulty(profile)

  return (
    <Screen>
      <TopBar title="Difficulty" subtitle="How close the imposter’s word is to yours" />
      <Section>
        <div className="space-y-2.5" role="radiogroup" aria-label="Difficulty">
          {DIFFICULTIES.map((d, i) => {
            const on = d.id === difficulty
            const [a, b] = EXAMPLES[d.id]
            return (
              <button
                key={d.id}
                type="button"
                role="radio"
                aria-checked={on}
                onClick={() => {
                  feedback('tap')
                  setDraft({ difficulty: d.id })
                  setTimeout(navBack, 180)
                }}
                className={cx('pressable flex w-full items-center gap-4 rounded-[24px] p-4 text-left', on ? 'bg-ink text-bg' : 'card')}
              >
                <div className="flex flex-col items-center gap-1" aria-hidden>
                  {DIFFICULTIES.map((_, j) => (
                    <span key={j} className={cx('h-1.5 w-6 rounded-full', j <= i ? (on ? 'bg-marigold' : 'bg-ink/70') : on ? 'bg-bg/20' : 'bg-raised')} />
                  )).reverse()}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="text-[22px]">{d.emoji}</span>
                    <span className="t-title text-[20px]">{d.name}</span>
                    {usual === d.id && <span className={cx('t-label rounded-full px-2 py-0.5 text-[12px]', on ? 'bg-bg/15' : 'bg-raised text-muted')}>Your usual</span>}
                  </div>
                  <p className={cx('mt-0.5 text-[14.5px] leading-snug', on ? 'opacity-75' : 'text-muted')}>{d.blurb}</p>
                  <p className="t-label mt-2 text-[14px]">
                    <span className="role-teal text-role">{a}</span>
                    <span className="mx-2 opacity-50">vs</span>
                    <span className="role-pink text-role">{b}</span>
                  </p>
                </div>
              </button>
            )
          })}
        </div>
      </Section>
      <Section title="What the levels draw from" hint="Each pair in the library is tagged with how its two words relate.">
        <div className="card divide-y divide-line">
          {RELATIONS.map((r) => (
            <div key={r.id} className="flex items-center justify-between gap-3 px-4 py-3">
              <span>
                <span className="t-label block text-[15px]">{r.name}</span>
                <span className="text-[13px] text-muted">{r.hint}</span>
              </span>
              <span className="flex flex-wrap justify-end gap-1">
                {DIFFICULTIES.filter((d) => d.relations.includes(r.id)).map((d) => (
                  <span key={d.id} title={d.name} className="text-[16px]">
                    {d.emoji}
                  </span>
                ))}
              </span>
            </div>
          ))}
        </div>
      </Section>
      <div className="h-10" />
    </Screen>
  )
}
