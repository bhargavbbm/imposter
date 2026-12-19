import { useState } from 'react'
import { ArrowDown, ArrowUp, Plus, Trash2, UserPlus } from 'lucide-react'
import { useApp } from '../../../state/store'
import { MAX_PLAYERS, MIN_PLAYERS, uid, type PlayerRef } from '../../../engine'
import { AVATARS, avatarFor, colorFor, PLAYER_COLORS } from '../../../lib/avatars'
import { Avatar, Button, Chip, IconButton, Notice, Screen, Section, Sheet, TopBar, cx } from '../../components/kit'
import { feedback } from '../../../lib/feedback'

export default function SetupPlayers() {
  const players = useApp((s) => s.draft.config.players)
  const saved = useApp((s) => s.data.players)
  const setPlayers = useApp((s) => s.setDraftPlayers)
  const [newName, setNewName] = useState('')
  const [editing, setEditing] = useState<string | null>(null)
  const [picking, setPicking] = useState(false)

  const used = new Set(players.map((p) => p.avatar))
  const nextAvatar = () => AVATARS.find((a) => !used.has(a)) ?? avatarFor(players.length)

  const add = (raw: string) => {
    const names = raw
      .split(/[,\n]/)
      .map((n) => n.trim())
      .filter(Boolean)
    if (!names.length) return
    const out = [...players]
    for (const name of names) {
      if (out.length >= MAX_PLAYERS) break
      const taken = new Set(out.map((p) => p.avatar))
      out.push({ id: uid(), name: name.slice(0, 24), avatar: AVATARS.find((a) => !taken.has(a)) ?? avatarFor(out.length), color: colorFor(out.length) })
    }
    feedback('tap')
    setPlayers(out)
    setNewName('')
  }
  const update = (id: string, patch: Partial<PlayerRef>) => setPlayers(players.map((p) => (p.id === id ? { ...p, ...patch } : p)))
  const remove = (id: string) => setPlayers(players.filter((p) => p.id !== id))
  const move = (i: number, d: number) => {
    const j = i + d
    if (j < 0 || j >= players.length) return
    const out = players.slice()
    ;[out[i], out[j]] = [out[j], out[i]]
    setPlayers(out)
  }
  const available = saved.filter((s) => !players.some((p) => p.id === s.id || p.name.toLowerCase() === s.name.toLowerCase()))
  const editingPlayer = players.find((p) => p.id === editing)
  const dupes = new Set(players.map((p) => p.name.trim().toLowerCase()).filter((n, i, a) => n && a.indexOf(n) !== i))

  return (
    <Screen>
      <TopBar title="Players" subtitle={`${players.length} of ${MAX_PLAYERS}. The phone is passed in this order.`} />
      <Section>
        <ol className="space-y-2">
          {players.map((p, i) => (
            <li key={p.id} className="card flex items-center gap-2 p-2 pr-1">
              <button type="button" aria-label={`Change ${p.name || 'player'}’s avatar`} className="pressable rounded-[38%]" onClick={() => setEditing(p.id)}>
                <Avatar emoji={p.avatar} color={p.color} size={46} />
              </button>
              <input
                value={p.name}
                maxLength={24}
                aria-label={`Player ${i + 1} name`}
                placeholder={`Player ${i + 1}`}
                onChange={(e) => update(p.id, { name: e.target.value })}
                className={cx('t-label h-12 min-w-0 flex-1 rounded-xl bg-transparent px-2 text-[17px] outline-none placeholder:text-faint focus:bg-raised', (dupes.has(p.name.trim().toLowerCase()) || !p.name.trim()) && 'text-danger')}
              />
              <div className="flex flex-col">
                <button type="button" aria-label="Move up" disabled={i === 0} onClick={() => move(i, -1)} className="pressable grid h-6 w-8 place-items-center text-faint disabled:opacity-30">
                  <ArrowUp size={15} />
                </button>
                <button type="button" aria-label="Move down" disabled={i === players.length - 1} onClick={() => move(i, 1)} className="pressable grid h-6 w-8 place-items-center text-faint disabled:opacity-30">
                  <ArrowDown size={15} />
                </button>
              </div>
              <IconButton label={`Remove ${p.name || 'player'}`} onClick={() => remove(p.id)} className="text-faint">
                <Trash2 size={19} />
              </IconButton>
            </li>
          ))}
        </ol>

        {players.length < MAX_PLAYERS && (
          <form
            className="mt-3 flex gap-2"
            onSubmit={(e) => {
              e.preventDefault()
              add(newName || `Player ${players.length + 1}`)
            }}
          >
            <input
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="Add a name"
              aria-label="New player name"
              className="h-14 min-w-0 flex-1 rounded-[18px] border border-dashed border-line bg-transparent px-4 text-[16px] outline-none placeholder:text-faint focus:border-marigold"
            />
            <Button type="submit" size="lg" aria-label="Add player" icon={<Plus size={20} />}>
              Add
            </Button>
          </form>
        )}
        {players.length < MIN_PLAYERS && (
          <div className="mt-3">
            <Notice tone="warn">Add at least {MIN_PLAYERS} players to start.</Notice>
          </div>
        )}
        {dupes.size > 0 && (
          <div className="mt-3">
            <Notice tone="error">Two players share a name. Give everyone a different name so the hand-off is clear.</Notice>
          </div>
        )}
      </Section>

      {available.length > 0 && (
        <Section title="Saved players" hint="Tap to add someone you have played with before.">
          <div className="flex flex-wrap gap-2">
            {available.slice(0, 24).map((s) => (
              <Chip key={s.id} onClick={() => players.length < MAX_PLAYERS && setPlayers([...players, { id: s.id, name: s.name, avatar: s.avatar, color: s.color }])}>
                <span>{s.avatar}</span>
                {s.name}
              </Chip>
            ))}
          </div>
        </Section>
      )}

      <Section>
        <div className="flex flex-wrap gap-2">
          <Button variant="secondary" size="sm" icon={<UserPlus size={16} />} onClick={() => setPicking(true)}>
            Quick fill
          </Button>
          {players.length > 0 && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                const out = players.slice()
                for (let i = out.length - 1; i > 0; i--) {
                  const j = Math.floor(Math.random() * (i + 1))
                  ;[out[i], out[j]] = [out[j], out[i]]
                }
                setPlayers(out)
              }}
            >
              Shuffle order
            </Button>
          )}
        </div>
      </Section>
      <div className="h-10" />

      <Sheet open={!!editingPlayer} onClose={() => setEditing(null)} title={editingPlayer?.name || 'Avatar'}>
        {editingPlayer && (
          <>
            <div className="mb-4 flex justify-center">
              <Avatar emoji={editingPlayer.avatar} color={editingPlayer.color} size={88} />
            </div>
            <p className="t-label mb-2 px-1 text-[14px] text-muted">Colour</p>
            <div className="mb-5 flex flex-wrap gap-2">
              {PLAYER_COLORS.map((c) => (
                <button key={c} type="button" aria-label={c} aria-pressed={editingPlayer.color === c} onClick={() => update(editingPlayer.id, { color: c })} className={cx(`role-${c}`, 'pressable bg-role h-10 w-10 rounded-full', editingPlayer.color === c && 'ring-[3px] ring-ink ring-offset-2 ring-offset-bg')} />
              ))}
            </div>
            <p className="t-label mb-2 px-1 text-[14px] text-muted">Avatar</p>
            <div className="grid grid-cols-6 gap-2">
              {AVATARS.map((a) => (
                <button key={a} type="button" aria-pressed={editingPlayer.avatar === a} onClick={() => update(editingPlayer.id, { avatar: a })} className={cx('pressable grid aspect-square place-items-center rounded-2xl text-[26px]', editingPlayer.avatar === a ? 'bg-ink' : 'bg-raised', used.has(a) && editingPlayer.avatar !== a && 'opacity-40')}>
                  {a}
                </button>
              ))}
            </div>
          </>
        )}
      </Sheet>

      <Sheet open={picking} onClose={() => setPicking(false)} title="Quick fill">
        <p className="mb-4 text-[15px] text-muted">Set the table size now and type names later, or play with numbers.</p>
        <div className="grid grid-cols-4 gap-2">
          {[4, 5, 6, 7, 8, 9, 10, 12].map((n) => (
            <Button
              key={n}
              variant={players.length === n ? 'primary' : 'secondary'}
              onClick={() => {
                const out = players.slice(0, n)
                while (out.length < n) {
                  const taken = new Set(out.map((p) => p.avatar))
                  out.push({ id: uid(), name: `Player ${out.length + 1}`, avatar: AVATARS.find((a) => !taken.has(a)) ?? nextAvatar(), color: colorFor(out.length) })
                }
                setPlayers(out)
                setPicking(false)
              }}
            >
              {n}
            </Button>
          ))}
        </div>
      </Sheet>
    </Screen>
  )
}
