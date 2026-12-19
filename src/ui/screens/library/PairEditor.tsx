import { useState } from 'react'
import { ArrowLeftRight, Trash2 } from 'lucide-react'
import { useApp, navBack } from '../../../state/store'
import { normalizeWord, RELATIONS, uid, type Relation } from '../../../engine'
import type { CustomPair } from '../../../storage/models'
import { Button, Chip, IconButton, List, Notice, Screen, Section, Segmented, TextField, Toggle, TopBar, cx } from '../../components/kit'
import { REL_COLOR } from './Library'

export default function PairEditor() {
  const params = useApp((s) => s.route.params)
  const { pairs, collections } = useApp((s) => s.data)
  const upsert = useApp((s) => s.upsertPair)
  const remove = useApp((s) => s.deletePair)
  const confirm = useApp((s) => s.confirm)
  const notify = useApp((s) => s.notify)
  const existing = pairs.find((p) => p.id === params?.id)
  const [p, setP] = useState<CustomPair>(
    () =>
      existing ?? {
        id: uid(),
        a: '',
        b: '',
        collectionId: params?.collection ?? null,
        relation: 'close',
        direction: 'random',
        favourite: false,
        createdAt: Date.now(),
        updatedAt: Date.now(),
      },
  )
  const set = (patch: Partial<CustomPair>) => setP({ ...p, ...patch })
  const same = p.a.trim() && p.b.trim() && normalizeWord(p.a) === normalizeWord(p.b)
  const dupe = pairs.some((x) => x.id !== p.id && normalizeWord(x.a + '|' + x.b) === normalizeWord(p.a + '|' + p.b))
  const valid = p.a.trim() && p.b.trim() && !same

  const save = () => {
    if (!valid) return
    upsert({ ...p, a: p.a.trim(), b: p.b.trim(), c: p.c?.trim() || undefined, updatedAt: Date.now() })
    notify(existing ? 'Pair updated' : 'Pair saved')
    navBack()
  }

  return (
    <Screen>
      <TopBar
        title={existing ? 'Edit pair' : 'New pair'}
        right={
          existing && (
            <IconButton
              label="Delete pair"
              className="text-danger"
              onClick={async () => {
                if (await confirm({ title: 'Delete this pair?', body: `${p.a} vs ${p.b}`, confirm: 'Delete', tone: 'danger' })) {
                  remove(p.id)
                  navBack()
                }
              }}
            >
              <Trash2 size={20} />
            </IconButton>
          )
        }
      />
      <Section>
        <div className="card relative grid gap-3 p-4">
          <div className="role-teal">
            <TextField label="Word A" value={p.a} onChange={(a) => set({ a })} placeholder="Tea" autoFocus={!existing} />
          </div>
          <button type="button" aria-label="Swap words" onClick={() => set({ a: p.b, b: p.a })} className="pressable mx-auto grid h-10 w-10 place-items-center rounded-full bg-raised">
            <ArrowLeftRight size={18} />
          </button>
          <TextField label="Word B" value={p.b} onChange={(b) => set({ b })} placeholder="Coffee" />
          <TextField label="Word C for Undercover (optional)" value={p.c ?? ''} onChange={(c) => set({ c })} placeholder="Chai" />
        </div>
        {same && (
          <div className="mt-3">
            <Notice tone="error">The two words are the same. Make them different.</Notice>
          </div>
        )}
        {dupe && !same && (
          <div className="mt-3">
            <Notice tone="warn">You already have this pair.</Notice>
          </div>
        )}
      </Section>

      <Section title="How related are they?" hint="Difficulty picks pairs by this">
        <div className="flex flex-wrap gap-2">
          {RELATIONS.map((r) => (
            <Chip key={r.id} selected={p.relation === r.id} onClick={() => set({ relation: r.id as Relation })}>
              <span className={cx(`role-${REL_COLOR[r.id]}`, 'bg-role h-2.5 w-2.5 rounded-full')} />
              {r.name}
            </Chip>
          ))}
        </div>
      </Section>

      <Section title="Direction">
        <Segmented
          value={p.direction}
          onChange={(direction) => set({ direction })}
          options={[
            { value: 'random', label: 'Either way' },
            { value: 'fixed', label: 'Civilians always get A' },
          ]}
        />
        <p className="mt-2 px-1 text-[14px] text-muted">{p.direction === 'random' ? 'Each game randomly decides which word the civilians get.' : `Civilians always get “${p.a || 'Word A'}”, imposters “${p.b || 'Word B'}”.`}</p>
      </Section>

      <Section title="Collection">
        <div className="flex flex-wrap gap-2">
          <Chip selected={!p.collectionId} onClick={() => set({ collectionId: null })}>
            None
          </Chip>
          {collections.map((c) => (
            <Chip key={c.id} selected={p.collectionId === c.id} onClick={() => set({ collectionId: c.id })}>
              {c.emoji} {c.name}
            </Chip>
          ))}
        </div>
      </Section>

      <Section>
        <List>
          <Toggle checked={p.favourite} onChange={(favourite) => set({ favourite })} label="Favourite" detail="Also plays when you choose Favourites" />
        </List>
      </Section>

      <div className="h-28" />
      <div className="safe-bottom fixed inset-x-0 bottom-0 z-20 bg-gradient-to-t from-bg via-bg to-transparent pt-6">
        <div className="mx-auto max-w-[560px] px-4 pb-4">
          <Button size="xl" block disabled={!valid} onClick={save}>
            {existing ? 'Save changes' : 'Save pair'}
          </Button>
        </div>
      </div>
    </Screen>
  )
}
