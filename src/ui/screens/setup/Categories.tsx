import { useEffect, useMemo, useState } from 'react'
import { Check, ChevronDown, Search, Sparkles, X } from 'lucide-react'
import { useApp, navBack } from '../../../state/store'
import { CATEGORY_META, loadAllCategories, type LibraryCategory } from '../../../data/library'
import { FAVOURITES_ID, customSources, UNSORTED_ID } from '../../../state/sources'
import { sourceSize } from '../../../engine'
import { topSources } from '../../../personalization/engine'
import { Button, Chip, Screen, Section, TopBar, cx } from '../../components/kit'
import { plural } from '../../format'
import { feedback } from '../../../lib/feedback'

export default function SetupCategories() {
  const ids = useApp((s) => s.draft.config.categoryIds)
  const groupId = useApp((s) => s.draft.groupId)
  const data = useApp((s) => s.data)
  const setDraft = useApp((s) => s.setDraft)
  const go = useApp((s) => s.go)
  const [cats, setCats] = useState<LibraryCategory[] | null>(null)
  const [open, setOpen] = useState<string | null>(null)
  const [q, setQ] = useState('')

  useEffect(() => {
    void loadAllCategories().then(setCats)
  }, [])

  const selected = new Set(ids)
  const set = (next: Set<string>) => setDraft({ categoryIds: [...next] })
  const toggle = (id: string) => {
    const next = new Set(selected)
    if (next.has(id)) next.delete(id)
    else next.add(id)
    set(next)
  }
  const visible = (cat: LibraryCategory) => cat.subcategories.filter((s) => !(data.settings.familyFriendly && s.tags.includes('adult')))

  const custom = useMemo(() => customSources(data.collections, data.pairs), [data.collections, data.pairs])
  const favCount = data.favourites.length + data.pairs.filter((p) => p.favourite).length
  const profile = data.usage[groupId ?? 'global']
  const suggestions = useMemo(() => {
    const group = data.groups.find((g) => g.id === groupId)
    const fromUse = topSources(profile, 6)
    const list = [...new Set([...(group?.favouriteCategories ?? []), ...fromUse])].filter((id) => !id.startsWith('c:') || custom.some((c) => c.id === id))
    return list.slice(0, 8)
  }, [profile, data.groups, groupId, custom])

  const subName = (id: string) => {
    if (id === FAVOURITES_ID) return '⭐ Favourites'
    const c = custom.find((x) => x.id === id)
    if (c) return c.name
    for (const cat of cats ?? []) {
      const s = cat.subcategories.find((x) => x.id === id)
      if (s) return `${s.emoji} ${s.name}`
    }
    return null
  }

  const query = q.trim().toLowerCase()
  const matches = query && cats ? cats.flatMap((c) => visible(c).filter((s) => s.name.toLowerCase().includes(query) || c.name.toLowerCase().includes(query))) : []

  return (
    <Screen>
      <TopBar
        title="Categories"
        subtitle={plural(ids.length, 'category selected', 'categories selected')}
        right={
          ids.length > 0 && (
            <Button variant="ghost" size="sm" onClick={() => set(new Set())}>
              Clear
            </Button>
          )
        }
      />
      <div className="px-4 pt-1">
        <label className="flex h-12 items-center gap-2 rounded-[14px] bg-raised px-4">
          <Search size={18} className="text-faint" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search 90+ categories" aria-label="Search categories" className="h-full min-w-0 flex-1 bg-transparent text-[16px] outline-none placeholder:text-faint" />
          {q && (
            <button type="button" aria-label="Clear search" onClick={() => setQ('')}>
              <X size={18} />
            </button>
          )}
        </label>
      </div>

      {query ? (
        <Section title={matches.length ? 'Matches' : 'No matches'} hint={matches.length ? undefined : 'Try a broader word, like food or films.'}>
          <div className="flex flex-wrap gap-2">
            {matches.map((s) => (
              <Chip key={s.id} selected={selected.has(s.id)} onClick={() => toggle(s.id)}>
                {s.emoji} {s.name}
              </Chip>
            ))}
          </div>
        </Section>
      ) : (
        <>
          {suggestions.length > 0 && cats && (
            <Section title="Suggested for you" hint="Based on what this group plays most">
              <div className="flex flex-wrap gap-2">
                {suggestions.map((id) => {
                  const name = subName(id)
                  return name ? (
                    <Chip key={id} selected={selected.has(id)} onClick={() => toggle(id)}>
                      <Sparkles size={14} />
                      {name}
                    </Chip>
                  ) : null
                })}
              </div>
            </Section>
          )}

          <Section title="Your words" action={<button className="t-label text-[14px] text-muted" onClick={() => go('library')}>Manage</button>}>
            {custom.length === 0 && favCount === 0 ? (
              <button type="button" onClick={() => go('library')} className="card pressable w-full p-4 text-left">
                <span className="t-label block text-[16px]">Add your own inside jokes</span>
                <span className="block text-[14px] text-muted">Create collections like “Our professors” or “Hostel slang”.</span>
              </button>
            ) : (
              <div className="flex flex-wrap gap-2">
                {favCount > 0 && (
                  <Chip selected={selected.has(FAVOURITES_ID)} onClick={() => toggle(FAVOURITES_ID)}>
                    ⭐ Favourites <span className="opacity-60">{favCount}</span>
                  </Chip>
                )}
                {custom.map((c) => {
                  const size = sourceSize(c)
                  const playable = size >= 2
                  return (
                    <Chip key={c.id} selected={selected.has(c.id)} onClick={() => (playable ? toggle(c.id) : go('library'))} className={cx(!playable && 'opacity-50')}>
                      {c.id === UNSORTED_ID ? '🧩' : data.collections.find((x) => `c:${x.id}` === c.id)?.emoji} {c.name} <span className="opacity-60">{size}</span>
                    </Chip>
                  )
                })}
              </div>
            )}
          </Section>

          <Section title="Built-in library">
            {!cats ? (
              <div className="space-y-2">
                {CATEGORY_META.map((m) => (
                  <div key={m.id} className="card h-[76px] animate-pulse" />
                ))}
              </div>
            ) : (
              <div className="space-y-2">
                {cats.map((cat) => {
                  const subs = visible(cat)
                  const on = subs.filter((s) => selected.has(s.id)).length
                  const all = on === subs.length
                  const expanded = open === cat.id
                  return (
                    <div key={cat.id} className="card overflow-hidden">
                      <div className="flex items-center gap-3 p-3 pl-4">
                        <button type="button" className="flex min-w-0 flex-1 items-center gap-3 text-left" aria-expanded={expanded} onClick={() => (feedback('tap'), setOpen(expanded ? null : cat.id))}>
                          <span className="text-[30px] leading-none">{cat.emoji}</span>
                          <span className="min-w-0 flex-1">
                            <span className="t-label block text-[17px]">{cat.name}</span>
                            <span className="block truncate text-[13.5px] text-muted">{on ? `${on} of ${subs.length} selected` : cat.description}</span>
                          </span>
                          <ChevronDown size={20} className={cx('shrink-0 text-faint transition-transform', expanded && 'rotate-180')} />
                        </button>
                        <button
                          type="button"
                          aria-label={all ? `Deselect all ${cat.name}` : `Select all ${cat.name}`}
                          onClick={() => {
                            feedback('tap')
                            const next = new Set(selected)
                            subs.forEach((s) => (all ? next.delete(s.id) : next.add(s.id)))
                            set(next)
                          }}
                          className={cx('pressable grid h-10 w-10 shrink-0 place-items-center rounded-xl', all ? 'bg-ink text-bg' : on ? 'bg-marigold text-marigold-ink' : 'bg-raised text-faint')}
                        >
                          <Check size={20} strokeWidth={3} />
                        </button>
                      </div>
                      {expanded && (
                        <div className="anim-fade flex flex-wrap gap-2 border-t border-line p-3">
                          {subs.map((s) => (
                            <Chip key={s.id} selected={selected.has(s.id)} onClick={() => toggle(s.id)}>
                              {s.emoji} {s.name}
                            </Chip>
                          ))}
                        </div>
                      )}
                    </div>
                  )
                })}
              </div>
            )}
          </Section>
        </>
      )}
      <div className="h-28" />
      <div className="safe-bottom fixed inset-x-0 bottom-0 z-20 bg-gradient-to-t from-bg via-bg to-transparent pt-6">
        <div className="mx-auto max-w-[560px] px-4 pb-4">
          <Button size="lg" block disabled={!ids.length} onClick={navBack}>
            {ids.length ? `Use ${plural(ids.length, 'category', 'categories')}` : 'Choose at least one'}
          </Button>
        </div>
      </div>
    </Screen>
  )
}
