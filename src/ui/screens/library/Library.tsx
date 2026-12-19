import { useEffect, useMemo, useState } from 'react'
import { ChevronDown, Copy, Download, FolderPlus, Play, Plus, Search, Star, Upload } from 'lucide-react'
import { useApp } from '../../../state/store'
import { loadAllCategories, type LibraryCategory, type LibrarySubcategory } from '../../../data/library'
import { countPairs, pairKey, RELATIONS, sourceWords, uid } from '../../../engine'
import { FAVOURITES_ID, extendsBuiltIn } from '../../../state/sources'
import { parseBulkPairs } from '../../../storage/importExport'
import { copyText, dateStamp, describePickError, describeSave, pickTextFile, saveTextFile } from '../../../lib/files'
import { COLLECTION_EMOJIS } from '../../../lib/avatars'
import { Badge, Button, Card, Chip, EmptyState, IconButton, List, Notice, Row, Screen, Section, Segmented, Sheet, TextArea, TextField, cx } from '../../components/kit'
import { plural } from '../../format'
import { feedback } from '../../../lib/feedback'
import type { Collection } from '../../../storage/models'

type Tab = 'mine' | 'favs' | 'builtin'

export const REL_COLOR: Record<string, string> = { extreme: 'pink', close: 'coral', moderate: 'amber', loose: 'lime', tricky: 'violet', funny: 'sky', challenging: 'chalk', chaotic: 'teal' }
export const relName = (id: string) => RELATIONS.find((r) => r.id === id)?.name ?? id

export default function Library() {
  const [tab, setTab] = useState<Tab>('mine')
  return (
    <Screen>
      <header className="safe-top px-5 pb-1 pt-8">
        <h1 className="t-display text-[40px]">Words</h1>
        <p className="text-[15px] text-muted">Your own collections, favourite pairs and the built-in library</p>
      </header>
      <div className="px-4 pt-3">
        <Segmented<Tab>
          value={tab}
          onChange={setTab}
          options={[
            { value: 'mine', label: 'My words' },
            { value: 'favs', label: 'Favourites' },
            { value: 'builtin', label: 'Built-in' },
          ]}
        />
      </div>
      {tab === 'mine' && <MyWords />}
      {tab === 'favs' && <Favourites />}
      {tab === 'builtin' && <BuiltIn />}
      <div className="h-8" />
    </Screen>
  )
}

function MyWords() {
  const { collections, pairs } = useApp((s) => s.data)
  const go = useApp((s) => s.go)
  const exportJson = useApp((s) => s.exportJson)
  const notify = useApp((s) => s.notify)
  const [creating, setCreating] = useState(false)
  const [importing, setImporting] = useState(false)
  const sorted = collections.filter((c) => !c.parentId).sort((a, b) => b.updatedAt - a.updatedAt)
  const tops = sorted.filter((c) => !extendsBuiltIn(collections, c.id))
  const additions = sorted.filter((c) => extendsBuiltIn(collections, c.id))
  const unsorted = pairs.filter((p) => !p.collectionId || !collections.some((c) => c.id === p.collectionId))

  const stats = (c: Collection) => {
    const subs = collections.filter((x) => x.parentId === c.id)
    const words = c.words.length + subs.reduce((a, s) => a + s.words.length, 0)
    const pp = pairs.filter((p) => p.collectionId === c.id || subs.some((s) => s.id === p.collectionId)).length
    return [plural(words, 'word'), plural(pp, 'pair'), subs.length ? plural(subs.length, 'subcategory', 'subcategories') : null].filter(Boolean).join(', ')
  }

  return (
    <>
      <Section>
        <div className="grid grid-cols-2 gap-2">
          <Button variant="primary" icon={<FolderPlus size={18} />} onClick={() => setCreating(true)}>
            New collection
          </Button>
          <Button variant="secondary" icon={<Plus size={18} />} onClick={() => go('pair')}>
            New pair
          </Button>
          <Button variant="secondary" icon={<Upload size={18} />} onClick={() => setImporting(true)}>
            Import
          </Button>
          <Button
            variant="secondary"
            icon={<Download size={18} />}
            disabled={!collections.length && !pairs.length}
            onClick={async () => {
              const how = await saveTextFile(exportJson({ includeGroups: false }), `imposter-words-${dateStamp()}.json`)
              notify(describeSave(how, 'Words'))
            }}
          >
            Export
          </Button>
        </div>
      </Section>

      {tops.length === 0 && unsorted.length === 0 && additions.length === 0 ? (
        <EmptyState
          emoji="🤫"
          title="Make it yours"
          body="Create collections of inside jokes, professors, hometowns or favourite films. They play just like built-in categories."
          action={
            <Button icon={<FolderPlus size={18} />} onClick={() => setCreating(true)}>
              Create a collection
            </Button>
          }
        />
      ) : (
        <>
          {tops.length > 0 && (
            <Section title="Collections">
              <List>
                {tops.map((c) => (
                  <Row key={c.id} icon={c.emoji} title={c.name} detail={stats(c)} onClick={() => go('collection', { id: c.id })} />
                ))}
              </List>
            </Section>
          )}
          {additions.length > 0 && (
            <Section title="Added to built-in categories" hint="Your words here are dealt as part of that built-in category.">
              <List>
                {additions.map((c) => (
                  <Row key={c.id} icon={c.emoji} title={c.name} detail={stats(c)} onClick={() => go('collection', { id: c.id })} />
                ))}
              </List>
            </Section>
          )}
          {unsorted.length > 0 && (
            <Section title="Pairs without a collection">
              <List>
                {unsorted.map((p) => (
                  <Row key={p.id} icon="🧩" title={`${p.a} vs ${p.b}`} detail={relName(p.relation)} onClick={() => go('pair', { id: p.id })} right={p.favourite ? <Star size={16} className="text-marigold" fill="currentColor" /> : undefined} />
                ))}
              </List>
            </Section>
          )}
        </>
      )}

      <NewCollectionSheet open={creating} onClose={() => setCreating(false)} onCreated={(c) => go('collection', { id: c.id })} />
      <ImportSheet open={importing} onClose={() => setImporting(false)} />
    </>
  )
}

export function NewCollectionSheet({ open, onClose, parentId = null, onCreated }: { open: boolean; onClose: () => void; parentId?: string | null; onCreated?: (c: Collection) => void }) {
  const upsert = useApp((s) => s.upsertCollection)
  const [name, setName] = useState('')
  const [emoji, setEmoji] = useState(COLLECTION_EMOJIS[0])
  useEffect(() => {
    if (open) {
      setName('')
      setEmoji(parentId ? '📂' : COLLECTION_EMOJIS[0])
    }
  }, [open, parentId])
  const create = () => {
    if (!name.trim()) return
    const now = Date.now()
    const c: Collection = { id: uid(), name: name.trim(), emoji, parentId, words: [], description: '', createdAt: now, updatedAt: now }
    upsert(c)
    onClose()
    onCreated?.(c)
  }
  return (
    <Sheet
      open={open}
      onClose={onClose}
      title={parentId ? 'New subcategory' : 'New collection'}
      footer={
        <Button block size="lg" disabled={!name.trim()} onClick={create}>
          Create
        </Button>
      }
    >
      <TextField label="Name" value={name} onChange={setName} placeholder={parentId ? 'First-year profs, Canteen menu…' : 'Our college, Inside jokes, Hometowns…'} autoFocus maxLength={40} onEnter={create} />
      <p className="t-label mb-2 mt-5 px-1 text-[14px] text-muted">Icon</p>
      <div className="grid grid-cols-6 gap-2">
        {COLLECTION_EMOJIS.map((e) => (
          <button key={e} type="button" aria-pressed={e === emoji} onClick={() => setEmoji(e)} className={cx('pressable grid aspect-square place-items-center rounded-2xl text-[26px]', e === emoji ? 'bg-ink' : 'bg-raised')}>
            {e}
          </button>
        ))}
      </div>
    </Sheet>
  )
}

function ImportSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const collections = useApp((s) => s.data.collections)
  const upsertPair = useApp((s) => s.upsertPair)
  const importJson = useApp((s) => s.importJson)
  const notify = useApp((s) => s.notify)
  const [mode, setMode] = useState<'paste' | 'file'>('paste')
  const [text, setText] = useState('')
  const [target, setTarget] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [json, setJson] = useState('')
  const parsed = useMemo(() => parseBulkPairs(text), [text])
  const importRaw = (raw: string) => {
    setError(null)
    try {
      notify(importJson(raw))
      onClose()
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e))
    }
  }

  useEffect(() => {
    if (open) {
      setText('')
      setJson('')
      setError(null)
    }
  }, [open])

  return (
    <Sheet
      open={open}
      onClose={onClose}
      title="Import"
      footer={
        mode === 'paste' ? (
          <Button
            block
            size="lg"
            disabled={!parsed.pairs.length}
            onClick={() => {
              const now = Date.now()
              parsed.pairs.forEach((p, i) => upsertPair({ id: uid(), a: p.a, b: p.b, c: p.c, relation: p.relation, collectionId: target, direction: 'random', favourite: false, createdAt: now + i, updatedAt: now + i }))
              notify(`Added ${plural(parsed.pairs.length, 'pair')}`)
              onClose()
            }}
          >
            {parsed.pairs.length ? `Add ${plural(parsed.pairs.length, 'pair')}` : 'Add pairs'}
          </Button>
        ) : json.trim() ? (
          <Button block size="lg" icon={<Upload size={18} />} onClick={() => importRaw(json)}>
            Import pasted text
          </Button>
        ) : (
          <Button
            block
            size="lg"
            icon={<Upload size={18} />}
            onClick={async () => {
              const picked = await pickTextFile()
              if (picked.ok) importRaw(picked.text)
              else {
                const msg = describePickError(picked.reason)
                if (msg) setError(msg)
              }
            }}
          >
            Choose a file
          </Button>
        )
      }
    >
      <Segmented
        value={mode}
        onChange={setMode}
        options={[
          { value: 'paste', label: 'Paste pairs' },
          { value: 'file', label: 'Imposter file' },
        ]}
      />
      {mode === 'paste' ? (
        <div className="mt-4 space-y-4">
          <TextArea
            label="One pair per line"
            value={text}
            onChange={setText}
            rows={7}
            placeholder={'Tea, Coffee\nShah Rukh Khan vs Salman Khan\nPizza | Burger | funny\nDiwali = Holi = Tihar'}
          />
          <p className="px-1 text-[13.5px] leading-snug text-muted">Separate words with a comma, |, = or “vs”. Add a third word for Undercover, and optionally end with a strength: close, tricky, funny, chaotic…</p>
          {text.trim() && (
            <Notice tone={parsed.skipped.length ? 'warn' : 'info'}>
              {plural(parsed.pairs.length, 'pair')} ready{parsed.skipped.length ? `. Skipping ${parsed.skipped.length} line${parsed.skipped.length === 1 ? '' : 's'} without two different words.` : '.'}
            </Notice>
          )}
          <div>
            <p className="t-label mb-2 px-1 text-[14px] text-muted">Add to</p>
            <div className="flex flex-wrap gap-2">
              <Chip selected={target === null} onClick={() => setTarget(null)}>
                No collection
              </Chip>
              {collections.map((c) => (
                <Chip key={c.id} selected={target === c.id} onClick={() => setTarget(c.id)}>
                  {c.emoji} {c.name}
                </Chip>
              ))}
            </div>
          </div>
        </div>
      ) : (
        <div className="mt-4 space-y-3">
          <p className="text-[15px] text-muted">Import a .json file exported from Imposter on another device, or paste its text below. Nothing is overwritten unless the file has a newer edit of the same item.</p>
          <TextArea label="Or paste exported text" value={json} onChange={setJson} rows={5} placeholder='{"app": "imposter", ...}' />
          {error && <Notice tone="error">{error}</Notice>}
        </div>
      )}
    </Sheet>
  )
}

function Favourites() {
  const { favourites, pairs } = useApp((s) => s.data)
  const toggleFavourite = useApp((s) => s.toggleFavourite)
  const upsertPair = useApp((s) => s.upsertPair)
  const setDraft = useApp((s) => s.setDraft)
  const go = useApp((s) => s.go)
  const favPairs = pairs.filter((p) => p.favourite)
  const total = favourites.length + favPairs.length
  if (!total)
    return <EmptyState emoji="⭐" title="No favourites yet" body="Tap the star on a pair after a game, on today’s pair, or in the built-in library to keep it here." />
  return (
    <>
      <Section>
        <Button
          block
          size="lg"
          icon={<Play size={18} fill="currentColor" />}
          onClick={() => {
            setDraft({ categoryIds: [FAVOURITES_ID] })
            go('setup')
          }}
        >
          Play only favourites ({total})
        </Button>
      </Section>
      <Section title="Saved pairs">
        <List>
          {favourites.map((f) => (
            <Row
              key={f.key}
              icon="⭐"
              title={`${f.a} vs ${f.b}`}
              detail={f.label}
              right={
                <IconButton label="Remove from favourites" onClick={() => toggleFavourite(f)} className="text-marigold">
                  <Star size={20} fill="currentColor" />
                </IconButton>
              }
            />
          ))}
          {favPairs.map((p) => (
            <Row
              key={p.id}
              icon="🧩"
              title={`${p.a} vs ${p.b}`}
              detail="Your pair"
              right={
                <IconButton label="Remove from favourites" onClick={() => upsertPair({ ...p, favourite: false, updatedAt: Date.now() })} className="text-marigold">
                  <Star size={20} fill="currentColor" />
                </IconButton>
              }
            />
          ))}
        </List>
      </Section>
    </>
  )
}

function BuiltIn() {
  const [cats, setCats] = useState<LibraryCategory[] | null>(null)
  const [open, setOpen] = useState<string | null>(null)
  const [sub, setSub] = useState<LibrarySubcategory | null>(null)
  const [q, setQ] = useState('')
  const family = useApp((s) => s.data.settings.familyFriendly)
  useEffect(() => {
    void loadAllCategories().then(setCats)
  }, [])
  const totals = useMemo(() => {
    if (!cats) return null
    const subs = cats.flatMap((c) => c.subcategories)
    const words = new Set(subs.flatMap((s) => sourceWords(s.source).map((w) => w.toLowerCase())))
    return { subs: subs.length, words: words.size, pairs: subs.reduce((a, s) => a + countPairs(s.source), 0) }
  }, [cats])

  const query = q.trim().toLowerCase()
  const hits = useMemo(() => {
    if (!cats || query.length < 2) return []
    const out: { sub: LibrarySubcategory; word: string }[] = []
    for (const c of cats)
      for (const s of c.subcategories)
        for (const w of sourceWords(s.source))
          if (w.toLowerCase().includes(query)) {
            out.push({ sub: s, word: w })
            if (out.length > 60) return out
          }
    return out
  }, [cats, query])

  if (!cats)
    return (
      <Section>
        <div className="space-y-2">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="card h-[72px] animate-pulse" />
          ))}
        </div>
      </Section>
    )

  return (
    <>
      {totals && (
        <Section>
          <Card className="grid grid-cols-3 gap-2 p-4 text-center">
            <Stat n={totals.subs} label="categories" />
            <Stat n={totals.words} label="words" />
            <Stat n={totals.pairs} label="playable pairs" />
          </Card>
        </Section>
      )}
      <div className="px-4 pt-4">
        <label className="flex h-12 items-center gap-2 rounded-[14px] bg-raised px-4">
          <Search size={18} className="text-faint" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Find a word in the library" aria-label="Find a word" className="h-full min-w-0 flex-1 bg-transparent text-[16px] outline-none placeholder:text-faint" />
        </label>
      </div>
      {query.length >= 2 ? (
        <Section title={hits.length ? `${hits.length > 60 ? '60+' : hits.length} matches` : 'No matches'}>
          <div className="flex flex-wrap gap-2">
            {hits.map((h) => (
              <Chip key={`${h.sub.id}-${h.word}`} onClick={() => setSub(h.sub)}>
                {h.word} <span className="text-[12.5px] opacity-60">{h.sub.name}</span>
              </Chip>
            ))}
          </div>
        </Section>
      ) : (
        <Section>
          <div className="space-y-2">
            {cats.map((cat) => {
              const expanded = open === cat.id
              return (
                <div key={cat.id} className="card overflow-hidden">
                  <button type="button" aria-expanded={expanded} onClick={() => (feedback('tap'), setOpen(expanded ? null : cat.id))} className="flex w-full items-center gap-3 p-4 text-left">
                    <span className="text-[30px] leading-none">{cat.emoji}</span>
                    <span className="min-w-0 flex-1">
                      <span className="t-label block text-[17px]">{cat.name}</span>
                      <span className="block text-[13.5px] text-muted">{plural(cat.subcategories.length, 'subcategory', 'subcategories')}</span>
                    </span>
                    <ChevronDown size={20} className={cx('text-faint transition-transform', expanded && 'rotate-180')} />
                  </button>
                  {expanded && (
                    <div className="anim-fade divide-y divide-line border-t border-line">
                      {cat.subcategories
                        .filter((s) => !(family && s.tags.includes('adult')))
                        .map((s) => (
                          <Row key={s.id} icon={s.emoji} title={s.name} detail={`${plural(sourceWords(s.source).length, 'word')}, ${plural(s.source.pairs.length, 'curated pair')}`} onClick={() => setSub(s)} />
                        ))}
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        </Section>
      )}
      <SubcategorySheet sub={sub} onClose={() => setSub(null)} />
    </>
  )
}

function Stat({ n, label }: { n: number; label: string }) {
  return (
    <div>
      <div className="t-display tabular text-[26px]">{n >= 10000 ? `${Math.round(n / 1000)}k` : n.toLocaleString()}</div>
      <div className="text-[12.5px] text-muted">{label}</div>
    </div>
  )
}

function SubcategorySheet({ sub, onClose }: { sub: LibrarySubcategory | null; onClose: () => void }) {
  const favourites = useApp((s) => s.data.favourites)
  const { collections, pairs } = useApp((s) => s.data)
  const toggleFavourite = useApp((s) => s.toggleFavourite)
  const upsertCollection = useApp((s) => s.upsertCollection)
  const setDraft = useApp((s) => s.setDraft)
  const go = useApp((s) => s.go)
  const ids = useApp((s) => s.draft.config.categoryIds)
  const notify = useApp((s) => s.notify)
  if (!sub) return null
  const selected = ids.includes(sub.id)
  const mine = collections.find((c) => !c.parentId && c.builtInId === sub.id)
  const mineIds = mine ? [mine.id, ...collections.filter((c) => c.parentId === mine.id).map((c) => c.id)] : []
  const myWords = collections.filter((c) => mineIds.includes(c.id)).reduce((n, c) => n + c.words.length, 0)
  const myPairs = pairs.filter((p) => p.collectionId && mineIds.includes(p.collectionId)).length
  const openMine = () => {
    let target = mine
    if (!target) {
      const now = Date.now()
      target = { id: uid(), name: sub.name, emoji: sub.emoji, parentId: null, words: [], description: '', createdAt: now, updatedAt: now, builtInId: sub.id }
      upsertCollection(target)
    }
    onClose()
    go('collection', { id: target.id })
  }
  return (
    <Sheet
      open={!!sub}
      onClose={onClose}
      title={`${sub.emoji} ${sub.name}`}
      footer={
        <div className="flex gap-2">
          <Button
            block
            variant={selected ? 'secondary' : 'primary'}
            onClick={() => {
              setDraft({ categoryIds: selected ? ids.filter((x) => x !== sub.id) : [...ids, sub.id] })
              notify(selected ? `Removed ${sub.name} from your next game` : `Added ${sub.name} to your next game`)
            }}
          >
            {selected ? 'Remove from next game' : 'Add to next game'}
          </Button>
          <IconButton
            label="Copy words"
            onClick={async () => notify((await copyText(sourceWords(sub.source).join(', '))) ? 'Copied the words' : 'Copying isn’t available here')}
            className="bg-raised"
          >
            <Copy size={18} />
          </IconButton>
        </div>
      }
    >
      <div className="card mb-5 flex items-center gap-3 p-4">
        <div className="min-w-0 flex-1">
          <p className="t-label text-[15.5px]">Your words</p>
          <p className="text-[13.5px] leading-snug text-muted">
            {mine && (myWords || myPairs) ? `${plural(myWords, 'word')} and ${plural(myPairs, 'pair')} added on this device` : `Add your own words and pairs to ${sub.name}. They stay on this device.`}
          </p>
        </div>
        <Button size="sm" variant="secondary" icon={mine ? undefined : <Plus size={16} />} onClick={openMine}>
          {mine ? 'Edit' : 'Add'}
        </Button>
      </div>
      {sub.source.pairs.length > 0 && (
        <>
          <p className="t-label mb-2 px-1 text-[14px] text-muted">Curated pairs</p>
          <div className="card mb-5 divide-y divide-line overflow-hidden">
            {sub.source.pairs.map((p) => {
              const key = pairKey(p.a, p.b)
              const fav = favourites.some((f) => f.key === key)
              return (
                <div key={key} className="flex items-center gap-2 py-1.5 pl-4 pr-1">
                  <span className="t-label min-w-0 flex-1 text-[15px]">
                    {p.a} <span className="text-faint">vs</span> {p.b}
                  </span>
                  <Badge color={REL_COLOR[p.rel]}>{relName(p.rel)}</Badge>
                  <IconButton label={fav ? 'Remove from favourites' : 'Save to favourites'} onClick={() => toggleFavourite({ key, a: p.a, b: p.b, sourceId: sub.id, label: sub.name })} className="text-marigold">
                    <Star size={18} fill={fav ? 'currentColor' : 'none'} />
                  </IconButton>
                </div>
              )
            })}
          </div>
        </>
      )}
      <p className="t-label mb-2 px-1 text-[14px] text-muted">Word families. Words in a family pair as closely related, across families as moderately related.</p>
      <div className="space-y-2">
        {sub.source.clusters.map((c, i) => (
          <div key={i} className="rounded-2xl bg-raised p-3">
            {c.rel === 'extreme' && <p className="t-label mb-1.5 text-[12.5px] text-danger">Extremely similar</p>}
            <div className="flex flex-wrap gap-1.5">
              {c.words.map((w) => (
                <span key={w} className="rounded-full bg-surface px-3 py-1 text-[14px]">
                  {w}
                </span>
              ))}
            </div>
          </div>
        ))}
      </div>
    </Sheet>
  )
}
