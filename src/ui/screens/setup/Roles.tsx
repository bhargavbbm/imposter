import { useEffect, useState } from 'react'
import { Pencil, Plus, Trash2 } from 'lucide-react'
import { useApp } from '../../../state/store'
import {
  BUILT_IN_ROLES,
  CIVILIAN,
  IMPOSTER,
  MR_WHITE,
  UNDERCOVER,
  ROLE_COLORS,
  effectiveRoles,
  fullRoleCounts,
  maxThreats,
  teamCounts,
  uid,
  validateConfig,
  type RoleDef,
  type Team,
  type WordSlot,
} from '../../../engine'
import { Avatar, Button, Chip, IconButton, List, Notice, Screen, Section, Segmented, Sheet, Stepper, TextField, Toggle, TopBar, cx } from '../../components/kit'
import { roleName } from '../../format'

const SLOT_LABEL: Record<WordSlot, string> = { primary: 'Main word', secondary: 'Decoy word', tertiary: 'Close word', none: 'No word' }
const ROLE_EMOJIS = ['⭐', '🃏', '🔎', '🧙', '🤡', '🦹', '👮', '🧛', '🥷', '🤖', '👽', '🐍', '🦊', '🎩', '💣', '🧿']

export default function SetupRoles() {
  const config = useApp((s) => s.draft.config)
  const customRoles = useApp((s) => s.data.customRoles)
  const setRoleCount = useApp((s) => s.setRoleCount)
  const setAutoRoles = useApp((s) => s.setAutoRoles)
  const setDraft = useApp((s) => s.setDraft)
  const setRules = useApp((s) => s.setRules)
  const [editing, setEditing] = useState<RoleDef | null>(null)

  const n = config.players.length
  const roles = effectiveRoles(customRoles, config.rules)
  const counts = fullRoleCounts(n, config.roleCounts)
  const teams = teamCounts(n, config.roleCounts, roles)
  const v = validateConfig({ ...config, customRoles })
  const cap = maxThreats(n)
  const specialIds = [IMPOSTER, MR_WHITE, UNDERCOVER, ...customRoles.map((r) => r.id)]

  const presetList: { label: string; counts: Record<string, number> }[] = [
    { label: '1 imposter', counts: { [IMPOSTER]: 1 } },
    { label: '2 imposters', counts: { [IMPOSTER]: 2 } },
    { label: 'Imposter + Mr. White', counts: { [IMPOSTER]: 1, [MR_WHITE]: 1 } },
    { label: 'Undercover + Mr. White', counts: { [UNDERCOVER]: 1, [MR_WHITE]: 1 } },
    { label: '2 imposters, Mr. White, undercover', counts: { [IMPOSTER]: 2, [MR_WHITE]: 1, [UNDERCOVER]: 1 } },
    { label: '3 imposters + 2 Mr. Whites', counts: { [IMPOSTER]: 3, [MR_WHITE]: 2 } },
  ]
  const presets = presetList.filter((p) => Object.values(p.counts).reduce((a, b) => a + b, 0) <= cap)

  return (
    <Screen>
      <TopBar title="Roles" subtitle={`${n} players: ${teams.civilians} on the civilians’ side, ${teams.imposters} against them`} />

      <Section>
        <List>
          <Toggle checked={config.autoRoles} onChange={setAutoRoles} label="Balance automatically" detail="Picks a fair line-up for the mode and table size" />
          <Toggle
            checked={config.rules.hideRoleCounts}
            onChange={(on) => setRules({ hideRoleCounts: on })}
            label="Keep the line-up secret"
            detail="Players won’t see how many imposters there are"
          />
        </List>
      </Section>

      <Section title="Line-up">
        <List>
          <div className="role-teal flex min-h-[64px] items-center gap-3 px-4 py-2">
            <Avatar emoji={roles[CIVILIAN].emoji} color="teal" size={40} />
            <div className="min-w-0 flex-1">
              <div className="t-label text-[16px]">Civilians</div>
              <div className="text-[13.5px] text-muted">Everyone else. Gets the main word.</div>
            </div>
            <span className="t-title tabular mr-4 text-[22px]">{counts[CIVILIAN]}</span>
          </div>
          {specialIds.map((id) => {
            const r = roles[id]
            if (!r) return null
            return (
              <div key={id} className="flex items-center">
                <div className="min-w-0 flex-1">
                  <Stepper
                    icon={<Avatar emoji={r.emoji} color={r.color} size={40} />}
                    label={roleName(r, 2)}
                    detail={r.description || `${SLOT_LABEL[r.word]}, ${r.team}`}
                    value={config.roleCounts[id] ?? 0}
                    max={Math.max(0, n - 1)}
                    onChange={(x) => setRoleCount(id, x)}
                  />
                </div>
                {!r.builtIn && (
                  <IconButton label={`Edit ${r.name}`} onClick={() => setEditing(r)} className="mr-2 text-faint">
                    <Pencil size={18} />
                  </IconButton>
                )}
              </div>
            )
          })}
        </List>
        <div className="mt-3">
          <Button variant="secondary" size="sm" icon={<Plus size={16} />} onClick={() => setEditing(blankRole())}>
            Create a custom role
          </Button>
        </div>
      </Section>

      {presets.length > 0 && (
        <Section title="Presets" hint={`Up to ${cap} special roles keeps civilians in the majority with ${n} players.`}>
          <div className="flex flex-wrap gap-2">
            {presets.map((p) => (
              <Chip key={p.label} selected={JSON.stringify(p.counts) === JSON.stringify(config.roleCounts)} onClick={() => setDraft({ roleCounts: p.counts, autoRoles: false })}>
                {p.label}
              </Chip>
            ))}
          </div>
        </Section>
      )}

      {(v.errors.length > 0 || v.warnings.length > 0) && (
        <Section className="space-y-2">
          {v.errors.filter((e) => !/category/.test(e)).map((e) => (
            <Notice key={e} tone="error">
              {e}
            </Notice>
          ))}
          {v.warnings.map((w) => (
            <Notice key={w} tone="warn">
              {w}
            </Notice>
          ))}
        </Section>
      )}

      <Section title="How the roles work">
        <div className="space-y-2">
          {BUILT_IN_ROLES.map((r) => (
            <div key={r.id} className="card flex gap-3 p-4">
              <Avatar emoji={r.emoji} color={r.color} size={36} />
              <div>
                <div className="t-label text-[15.5px]">{r.name}</div>
                <div className="text-[14px] leading-snug text-muted">{roles[r.id].description}</div>
              </div>
            </div>
          ))}
        </div>
      </Section>
      <div className="h-10" />

      <RoleEditor role={editing} onClose={() => setEditing(null)} />
    </Screen>
  )
}

function blankRole(): RoleDef {
  return { id: uid(), name: '', emoji: '🃏', color: 'lime', team: 'solo', word: 'secondary', knowsRole: true, canGuessWord: false, winsWhenVotedOut: true, description: '' }
}

function RoleEditor({ role, onClose }: { role: RoleDef | null; onClose: () => void }) {
  const upsert = useApp((s) => s.upsertRole)
  const remove = useApp((s) => s.deleteRole)
  const confirm = useApp((s) => s.confirm)
  const exists = useApp((s) => !!role && s.data.customRoles.some((r) => r.id === role.id))
  const [r, setR] = useState<RoleDef | null>(role)
  useEffect(() => setR(role), [role])
  if (!r) return null
  const set = (patch: Partial<RoleDef>) => setR({ ...r, ...patch })
  return (
    <Sheet
      open={!!role}
      onClose={onClose}
      title={exists ? 'Edit role' : 'New role'}
      footer={
        <div className="flex gap-2">
          {exists && (
            <IconButton
              label="Delete role"
              className="text-danger"
              onClick={async () => {
                if (await confirm({ title: `Delete ${r.name || 'this role'}?`, body: 'It will be removed from every line-up.', confirm: 'Delete role', tone: 'danger' })) {
                  remove(r.id)
                  onClose()
                }
              }}
            >
              <Trash2 size={20} />
            </IconButton>
          )}
          <Button
            block
            size="lg"
            disabled={!r.name.trim()}
            onClick={() => {
              upsert({ ...r, name: r.name.trim(), description: r.description.trim() })
              onClose()
            }}
          >
            Save role
          </Button>
        </div>
      }
    >
      <div className="space-y-5">
        <TextField label="Name" value={r.name} onChange={(name) => set({ name })} placeholder="Jester, Detective, Double agent…" maxLength={24} autoFocus={!exists} />
        <TextField label="What they should know" value={r.description} onChange={(description) => set({ description })} placeholder="Shown to the player on their secret card" maxLength={140} />
        <div>
          <p className="t-label mb-2 px-1 text-[14px] text-muted">Icon and colour</p>
          <div className="grid grid-cols-8 gap-1.5">
            {ROLE_EMOJIS.map((e) => (
              <button key={e} type="button" aria-pressed={r.emoji === e} onClick={() => set({ emoji: e })} className={cx('pressable grid aspect-square place-items-center rounded-xl text-[22px]', r.emoji === e ? 'bg-ink' : 'bg-raised')}>
                {e}
              </button>
            ))}
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            {ROLE_COLORS.map((c) => (
              <button key={c} type="button" aria-label={c} aria-pressed={r.color === c} onClick={() => set({ color: c })} className={cx(`role-${c}`, 'pressable bg-role h-9 w-9 rounded-full', r.color === c && 'ring-[3px] ring-ink ring-offset-2 ring-offset-bg')} />
            ))}
          </div>
        </div>
        <div>
          <p className="t-label mb-2 px-1 text-[14px] text-muted">Plays for</p>
          <Segmented<Team>
            value={r.team}
            onChange={(team) => set({ team })}
            options={[
              { value: 'civilians', label: 'Civilians' },
              { value: 'imposters', label: 'Imposters' },
              { value: 'solo', label: 'Themselves' },
            ]}
          />
        </div>
        <div>
          <p className="t-label mb-2 px-1 text-[14px] text-muted">Their word</p>
          <Segmented<WordSlot>
            value={r.word}
            onChange={(word) => set({ word })}
            options={(['primary', 'secondary', 'tertiary', 'none'] as WordSlot[]).map((w) => ({ value: w, label: SLOT_LABEL[w].replace(' word', '') }))}
          />
          <p className="mt-1.5 px-1 text-[13px] text-muted">Main is the civilians’ word, decoy is the imposters’, close is the undercover word.</p>
        </div>
        <List>
          <Toggle checked={r.knowsRole} onChange={(knowsRole) => set({ knowsRole })} label="Knows their role" detail="Otherwise they only see a word, like Undercover" />
          <Toggle checked={r.canGuessWord} onChange={(canGuessWord) => set({ canGuessWord })} label="Can guess the word when caught" detail="A correct guess wins it for their side" />
          <Toggle checked={r.winsWhenVotedOut} onChange={(winsWhenVotedOut) => set({ winsWhenVotedOut })} label="Wins if voted out" detail="Jester-style: getting caught is the goal" />
        </List>
      </div>
    </Sheet>
  )
}
