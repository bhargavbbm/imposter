import { useApp } from '../../state/store'
import { Button, Screen } from '../components/kit'

const STEPS = [
  { title: 'Everyone gets a secret word', body: 'Pass one phone around. Most of you share a word. The imposter gets a similar one, and Mr. White gets nothing.' },
  { title: 'Take turns giving clues', body: 'Say one thing about your word. Vague enough to fool the imposter, clear enough to prove you know it.' },
  { title: 'Vote out the liar', body: 'Discuss, accuse, defend. Catch every imposter before they outnumber you.' },
]

export default function Welcome() {
  const update = useApp((s) => s.updateSettings)
  const tab = useApp((s) => s.tab)
  const go = useApp((s) => s.go)
  const finish = (next?: 'setup') => {
    update({ onboarded: true })
    tab('home')
    if (next) go(next)
  }
  return (
    <Screen className="safe-top min-h-screen px-6 pb-10">
      <div className="relative mx-auto mt-10 h-[230px] w-full max-w-[340px]" aria-hidden>
        <FanCard className="role-teal left-0 top-7 -rotate-[11deg]" label="Civilian" word="Tea" />
        <FanCard className="role-pink right-0 top-9 rotate-[12deg] items-end text-right" label="Imposter" word="Coffee" />
        <FanCard className="role-chalk left-[50%] top-0 z-10 -translate-x-1/2 rotate-[1deg]" label="Mr. White" word="?" />
      </div>
      <h1 className="t-wordmark mt-6 text-[clamp(56px,17vw,84px)]">Imposter</h1>
      <p className="mt-3 max-w-[30ch] text-[18px] leading-snug text-muted">The secret-word party game. One phone, a room full of friends, and someone who is lying.</p>

      <ol className="mt-8 space-y-5">
        {STEPS.map((s, i) => (
          <li key={s.title} className="flex gap-4">
            <span className="t-title grid h-9 w-9 shrink-0 place-items-center rounded-full bg-raised text-[17px] tabular">{i + 1}</span>
            <div>
              <h2 className="t-label text-[17px]">{s.title}</h2>
              <p className="mt-0.5 text-[15px] leading-snug text-muted">{s.body}</p>
            </div>
          </li>
        ))}
      </ol>

      <div className="mt-auto flex flex-col gap-2 pt-10">
        <Button size="xl" block onClick={() => finish('setup')}>
          Set up a game
        </Button>
        <Button variant="ghost" size="lg" block onClick={() => finish()}>
          Look around first
        </Button>
        <p className="mt-2 text-center text-[13px] text-faint">No account needed. Everything stays on this device.</p>
      </div>
    </Screen>
  )
}

function FanCard({ className, label, word }: { className: string; label: string; word: string }) {
  return (
    <div className={`bg-role absolute flex h-[190px] w-[124px] flex-col justify-between rounded-[26px] p-4 shadow-2xl ${className}`}>
      <span className="t-label text-[13px] opacity-75">{label}</span>
      <span className="t-display text-[30px] leading-none">{word}</span>
    </div>
  )
}
