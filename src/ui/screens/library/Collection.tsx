import { useState } from 'react'
import { ClipboardPaste, Download, FolderPlus, Pencil, Play, Plus, Star, Trash2, X } from 'lucide-react'
import { useApp, navBack } from '../../../state/store'
import type { Collection } from '../../../storage/models'
import { parseBulkWords } from '../../../storage/importExport'
import { normalizeWord } from '../../../engine'
import { extendsBuiltIn } from '../../../state/sources'
import { findSubcategory } from '../../../data/library'
import { dateStamp, describeSave, saveTextFile } from '../../../lib/files'
import { COLLECTION_EMOJIS } from '../../../lib/avatars'
import { Button, EmptyState, IconButton, List, Notice, Row, Screen, Section, Sheet, TextArea, TextField, TopBar, cx } from '../../components/kit'
import { NewCollectionSheet, relName } from './Library'
import { plural } from '../../format'

export default function CollectionScreen() {
  const id = useApp((s) => s.route.params?.id)
  const { collections, pairs } = useApp((s) => s.data)
  const upsert = useApp((s) => s.upsertCollection)
  const remove = useApp((s) => s.deleteCollection)
  const confirm = useApp((s) => s.confirm)
  const go = useApp((s) => s.go)
  const notify = useApp((s) => s.notify)
  const exportJson = useApp((s) => s.exportJson)
  const setDraft = useApp((s) => s.setDraft)
  const ids = useApp((s) => s.draft.config.categoryIds)
  const [word, setWord] = useState('')
  const [bulk, setBulk] = useState(false)
  const [bulkText, setBulkText] = useState('')
  const [renaming, setRenaming] = useState(false)
  const [newSub, setNewSub] = useState(false)

  const c = collections.find((x) => x.id === id)
  if (!c)
    return (
      <Screen>
        <TopBar title="Collection" />
        <EmptyState emoji="📭" title="Collection not found" body="It may have been deleted." />
      </Screen>
    )
  const parent = c.parentId ? collections.find((x) => x.id === c.parentId) : null
  // Adds to a built-in category (this collection or its parent does): then it is played as that category.
  const builtIn = extendsBuiltIn(collections, c.id)
  const builtInName = (builtIn && findSubcategory(builtIn)?.name) || (parent ?? c).name
  const subs = collections.filter((x) => x.parentId === c.id)
  const own = pairs.filter((p) => p.collectionId === c.id)
  const save = (patch: Partial<Collection>) => upsert({ ...c, ...patch, updatedAt: Date.now() })
  const addWords = (words: string[]) => {
    const have = new Set(c.words.map(normalizeWord))
    const fresh = words.filter((w) => !have.has(normalizeWord(w)))
    if (fresh.length) save({ words: [...c.words, ...fresh] })
    return fresh.length
  }
  const playIds = builtIn ? [builtIn] : [c.id, ...subs.map((s) => s.id)].map((x) => `c:${x}`)
  const inNext = playIds.some((x) => ids.includes(x))
  const playable = c.words.length + own.length * 2 >= 2

  return (
    <Screen>
      <TopBar
        title={`${c.emoji} ${c.name}`}
        subtitle={parent ? `Inside ${parent.emoji} ${parent.name}` : builtIn ? 'Your words in a built-in category' : `${plural(c.words.length, 'word')}, ${plural(own.length, 'pair')}`}
        right={
          <IconButton label="Rename" onClick={() => setRenaming(true)}>
            <Pencil size={20} />
          </IconButton>
        }
      />

      <Section>
        <div className="grid grid-cols-2 gap-2">
          <Button
            icon={<Play size={18} fill="currentColor" />}
            variant={inNext ? 'secondary' : 'primary'}
            disabled={!builtIn && !playable && !subs.length}
            onClick={() => {
              setDraft({ categoryIds: inNext ? ids.filter((x) => !playIds.includes(x)) : [...new Set([...ids, ...playIds])] })
              notify(inNext ? 'Removed from your next game' : 'Added to your next game')
            }}
          >
            {inNext ? 'In next game' : 'Use in next game'}
          </Button>
          <Button
            variant="secondary"
            icon={<Download size={18} />}
            onClick={async () => {
              const how = await saveTextFile(exportJson({ includeGroups: false, collectionIds: [c.id] }), `imposter-${c.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${dateStamp()}.json`)
              notify(describeSave(how, 'Collection'))
            }}
          >
            Share file
          </Button>
        </div>
        {builtIn ? (
          <div className="mt-3">
            <Notice>Words and pairs you add here join the built-in {builtInName} category on this device. They’re dealt whenever {builtInName} is in a game. Pairs you mark as extremely similar or closely related work best for Undercover.</Notice>
          </div>
        ) : (
          !playable &&
          !subs.length && (
            <div className="mt-3">
              <Notice tone="warn">Add at least two words or one pair to play this collection.</Notice>
            </div>
          )
        )}
      </Section>

      <Section title="Words" hint="Any two words here can be dealt as a pair. Group very different things into subcategories.">
        <form
          className="flex gap-2"
          onSubmit={(e) => {
            e.preventDefault()
            if (word.trim()) {
              const n = addWords(parseBulkWords(word))
              if (!n) notify('Already in this collection')
              setWord('')
            }
          }}
        >
          <input value={word} onChange={(e) => setWord(e.target.value)} placeholder="Add a word or name" aria-label="New word" maxLength={80} className="h-12 min-w-0 flex-1 rounded-[14px] border border-line bg-surface px-4 text-[16px] outline-none placeholder:text-faint focus:border-marigold" />
          <Button type="submit" aria-label="Add word" icon={<Plus size={20} />}>
            Add
          </Button>
        </form>
        <div className="mt-2">
          <Button variant="ghost" size="sm" icon={<ClipboardPaste size={16} />} onClick={() => (setBulkText(''), setBulk(true))}>
            Paste a list
          </Button>
        </div>
        {c.words.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-2">
            {c.words.map((w) => (
              <span key={w} className="t-label inline-flex h-10 items-center gap-1 rounded-full bg-surface pl-4 pr-1 text-[15px] shadow-sm">
                {w}
                <button type="button" aria-label={`Remove ${w}`} onClick={() => save({ words: c.words.filter((x) => x !== w) })} className="pressable grid h-8 w-8 place-items-center rounded-full text-faint hover:bg-raised">
                  <X size={16} />
                </button>
              </span>
            ))}
          </div>
        )}
      </Section>

      <Section title="Pairs" hint="Hand-picked pairs with a relationship strength. Great for inside jokes." action={<Button size="sm" variant="secondary" icon={<Plus size={16} />} onClick={() => go('pair', { collection: c.id })}>New pair</Button>}>
        {own.length ? (
          <List>
            {own.map((p) => (
              <Row key={p.id} icon="🧩" title={`${p.a} vs ${p.b}`} detail={`${relName(p.relation)}${p.c ? `, undercover: ${p.c}` : ''}${p.direction === 'fixed' ? ', fixed direction' : ''}`} onClick={() => go('pair', { id: p.id })} right={p.favourite ? <Star size={16} className="text-marigold" fill="currentColor" /> : undefined} />
            ))}
          </List>
        ) : (
          <p className="px-1 text-[14.5px] text-faint">No pairs yet.</p>
        )}
      </Section>

      {!c.parentId && (
        <Section title="Subcategories" action={<Button size="sm" variant="secondary" icon={<FolderPlus size={16} />} onClick={() => setNewSub(true)}>Add</Button>}>
          {subs.length ? (
            <List>
              {subs.map((s) => (
                <Row key={s.id} icon={s.emoji} title={s.name} detail={`${plural(s.words.length, 'word')}, ${plural(pairs.filter((p) => p.collectionId === s.id).length, 'pair')}`} onClick={() => go('collection', { id: s.id })} />
              ))}
            </List>
          ) : (
            <p className="px-1 text-[14.5px] text-faint">Split a big collection, like “Professors” into “First year” and “Final year”.</p>
          )}
        </Section>
      )}

      <Section>
        <Button
          variant="danger"
          block
          icon={<Trash2 size={18} />}
          onClick={async () => {
            const n = own.length + subs.length
            if (
              await confirm({
                title: `Delete “${c.name}”?`,
                body: n ? `This also deletes ${[subs.length && plural(subs.length, 'subcategory', 'subcategories'), own.length && plural(own.length, 'pair')].filter(Boolean).join(' and ')}. It can’t be undone.` : 'It can’t be undone.',
                confirm: 'Delete',
                tone: 'danger',
              })
            ) {
              remove(c.id)
              navBack()
            }
          }}
        >
          Delete {c.parentId ? 'subcategory' : 'collection'}
        </Button>
      </Section>
      <div className="h-10" />

      <Sheet
        open={bulk}
        onClose={() => setBulk(false)}
        title="Paste a list"
        footer={
          <Button
            block
            size="lg"
            disabled={!parseBulkWords(bulkText).length}
            onClick={() => {
              const n = addWords(parseBulkWords(bulkText))
              notify(n ? `Added ${plural(n, 'word')}` : 'Those words are already here')
              setBulk(false)
            }}
          >
            Add {plural(parseBulkWords(bulkText).length, 'word')}
          </Button>
        }
      >
        <TextArea label="One per line, or separated by commas" value={bulkText} onChange={setBulkText} rows={9} placeholder={'Sharma Sir\nGupta Madam\nThe canteen uncle'} />
      </Sheet>

      <RenameSheet open={renaming} c={c} onClose={() => setRenaming(false)} onSave={(name, emoji, description) => save({ name, emoji, description })} />
      <NewCollectionSheet open={newSub} parentId={c.id} onClose={() => setNewSub(false)} onCreated={(s) => go('collection', { id: s.id })} />
    </Screen>
  )
}

function RenameSheet({ open, c, onClose, onSave }: { open: boolean; c: Collection; onClose: () => void; onSave: (name: string, emoji: string, description: string) => void }) {
  const [name, setName] = useState(c.name)
  const [emoji, setEmoji] = useState(c.emoji)
  const [description, setDescription] = useState(c.description)
  return (
    <Sheet
      open={open}
      onClose={onClose}
      title="Edit collection"
      footer={
        <Button
          block
          size="lg"
          disabled={!name.trim()}
          onClick={() => {
            onSave(name.trim(), emoji, description.trim())
            onClose()
          }}
        >
          Save
        </Button>
      }
    >
      <TextField label="Name" value={name} onChange={setName} maxLength={40} />
      <TextField className="mt-4" label="Description (optional)" value={description} onChange={setDescription} maxLength={140} placeholder="What’s in here?" />
      <p className="t-label mb-2 mt-5 px-1 text-[14px] text-muted">Icon</p>
      <div className="grid grid-cols-6 gap-2">
        {[...new Set([emoji, ...COLLECTION_EMOJIS])].map((e) => (
          <button key={e} type="button" aria-pressed={e === emoji} onClick={() => setEmoji(e)} className={cx('pressable grid aspect-square place-items-center rounded-2xl text-[26px]', e === emoji ? 'bg-ink' : 'bg-raised')}>
            {e}
          </button>
        ))}
      </div>
    </Sheet>
  )
}
