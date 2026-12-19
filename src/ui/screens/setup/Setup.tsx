import { useEffect, useState } from 'react'
import { Gauge, Layers, ListChecks, Play, Save, SlidersHorizontal, Users } from 'lucide-react'
import { useApp } from '../../../state/store'
import { GAME_MODES, getMode, validateConfig } from '../../../engine'
import { Avatar, Button, Card, List, Notice, Row, Screen, Section, Sheet, TextField, TopBar, cx } from '../../components/kit'
import { difficultyLabel, plural, roleSummary, rulesSummary } from '../../format'
import { GROUP_EMOJIS } from '../../../lib/avatars'
import { loadAllCategories, findSubcategory } from '../../../data/library'
import { feedback } from '../../../lib/feedback'

export default function Setup() {
  const { draft, data, starting, startError } = useApp()
  const go = useApp((s) => s.go)
  const setMode = useApp((s) => s.setMode)
  const startSession = useApp((s) => s.startSession)
  const saveGroup = useApp((s) => s.saveDraftAsGroup)
  const notify = useApp((s) => s.notify)
  const [saving, setSaving] = useState(false)
  const [libReady, setLibReady] = useState(false)
  const config = draft.config
  const group = data.groups.find((g) => g.id === draft.groupId)
  const v = validateConfig(config)
  const mode = getMode(config.modeId)

  useEffect(() => {
    void loadAllCategories().then(() => setLibReady(true))
  }, [])

  const catNames = config.categoryIds
    .map((id) => (id === 'fav' ? 'Favourites' : id.startsWith('c:') ? data.collections.find((c) => `c:${c.id}` === id)?.name : findSubcategory(id)?.name))
    .filter(Boolean) as string[]

  return (
    <Screen>
      <TopBar title="New game" subtitle={group ? `${group.emoji} ${group.name}` : undefined} />

      <div className="no-scrollbar flex gap-2.5 overflow-x-auto px-4 pb-1 pt-2" role="radiogroup" aria-label="Game mode">
        {GAME_MODES.map((m) => {
          const on = m.id === config.modeId
          return (
            <button
              key={m.id}
              type="button"
              role="radio"
              aria-checked={on}
              onClick={() => (feedback('tap'), setMode(m.id))}
              className={cx('pressable flex w-[118px] shrink-0 flex-col items-start rounded-[22px] p-3.5 text-left', on ? 'bg-ink text-bg' : 'card')}
            >
              <span className="text-[26px] leading-none">{m.emoji}</span>
              <span className="t-label mt-2 text-[15px] leading-tight">{m.name}</span>
            </button>
          )
        })}
      </div>
      <p className="px-5 pt-3 text-[14.5px] leading-snug text-muted">{mode.description}</p>
      {config.players.length < mode.minPlayers && (
        <div className="px-4 pt-3">
          <Notice tone="warn">{mode.name} works best with {mode.minPlayers} or more players.</Notice>
        </div>
      )}

      <Section>
        <List>
          <Row
            icon={<Users size={20} />}
            title="Players"
            detail={config.players.map((p) => p.name).join(', ') || 'No players yet'}
            right={
              <span className="flex -space-x-2">
                {config.players.slice(0, 4).map((p) => (
                  <Avatar key={p.id} emoji={p.avatar} color={p.color} size={28} />
                ))}
              </span>
            }
            onClick={() => go('setup-players')}
          />
          <Row icon={<Layers size={20} />} title="Roles" detail={config.rules.hideRoleCounts ? `${roleSummary(config)} (hidden from players)` : roleSummary(config)} onClick={() => go('setup-roles')} />
          <Row
            icon={<ListChecks size={20} />}
            title="Categories"
            detail={catNames.length ? `${plural(catNames.length, 'category', 'categories')}: ${catNames.slice(0, 3).join(', ')}${catNames.length > 3 ? '…' : ''}` : libReady ? 'None selected' : 'Loading…'}
            onClick={() => go('setup-categories')}
          />
          <Row icon={<Gauge size={20} />} title="Difficulty" detail={difficultyLabel(config.difficulty)} onClick={() => go('setup-difficulty')} />
          <Row icon={<SlidersHorizontal size={20} />} title="Rules and timers" detail={rulesSummary(config)} onClick={() => go('setup-rules')} />
        </List>
      </Section>

      {(v.errors.length > 0 || v.warnings.length > 0 || startError) && (
        <Section className="space-y-2">
          {v.errors.map((e) => (
            <Notice key={e} tone="error">
              {e}
            </Notice>
          ))}
          {v.warnings.map((w) => (
            <Notice key={w} tone="warn">
              {w}
            </Notice>
          ))}
          {startError && <Notice tone="error">{startError}</Notice>}
        </Section>
      )}

      <Section>
        <Card className="flex items-center gap-3 p-4" onClick={() => setSaving(true)}>
          <span className="grid h-10 w-10 place-items-center rounded-xl bg-raised">
            <Save size={19} />
          </span>
          <span className="min-w-0 flex-1">
            <span className="t-label block text-[16px]">{group ? `Update “${group.name}”` : 'Save as a group'}</span>
            <span className="block text-[13.5px] text-muted">Keeps players, categories, roles and rules for next time</span>
          </span>
        </Card>
      </Section>

      <div className="h-28" />
      <div className="safe-bottom fixed inset-x-0 bottom-0 z-20 bg-gradient-to-t from-bg via-bg to-transparent pt-6">
        <div className="mx-auto max-w-[560px] px-4 pb-4">
          <Button size="xl" block icon={<Play size={22} fill="currentColor" />} disabled={!v.ok || starting} onClick={() => void startSession()}>
            {starting ? 'Dealing roles…' : `Start with ${plural(config.players.length, 'player')}`}
          </Button>
        </div>
      </div>

      <SaveGroupSheet
        open={saving}
        initialName={group?.name ?? ''}
        initialEmoji={group?.emoji ?? GROUP_EMOJIS[0]}
        onClose={() => setSaving(false)}
        onSave={(name, emoji) => {
          const g = saveGroup(name, emoji)
          setSaving(false)
          notify(`Saved “${g.name}”`)
        }}
      />
    </Screen>
  )
}

export function SaveGroupSheet({ open, onClose, onSave, initialName, initialEmoji }: { open: boolean; onClose: () => void; onSave: (name: string, emoji: string) => void; initialName: string; initialEmoji: string }) {
  const [name, setName] = useState(initialName)
  const [emoji, setEmoji] = useState(initialEmoji)
  useEffect(() => {
    if (open) {
      setName(initialName)
      setEmoji(initialEmoji)
    }
  }, [open, initialName, initialEmoji])
  return (
    <Sheet
      open={open}
      onClose={onClose}
      title="Save group"
      footer={
        <Button block size="lg" disabled={!name.trim()} onClick={() => onSave(name, emoji)}>
          Save group
        </Button>
      }
    >
      <TextField label="Group name" value={name} onChange={setName} placeholder="College gang, Family, Office…" autoFocus maxLength={40} onEnter={() => name.trim() && onSave(name, emoji)} />
      <p className="t-label mb-2 mt-5 px-1 text-[14px] text-muted">Icon</p>
      <div className="grid grid-cols-6 gap-2">
        {GROUP_EMOJIS.map((e) => (
          <button key={e} type="button" aria-pressed={e === emoji} onClick={() => setEmoji(e)} className={cx('pressable grid aspect-square place-items-center rounded-2xl text-[26px]', e === emoji ? 'bg-ink' : 'bg-raised')}>
            {e}
          </button>
        ))}
      </div>
    </Sheet>
  )
}
