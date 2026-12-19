import { useEffect, useRef } from 'react'
import { BarChart3, Home, Library, Settings, Users } from 'lucide-react'
import { useApp, TAB_ROUTES, type RouteName } from '../../state/store'
import { feedback } from '../../lib/feedback'
import { Button, cx } from './kit'

const TABS: { name: RouteName; label: string; icon: typeof Home }[] = [
  { name: 'home', label: 'Play', icon: Home },
  { name: 'library', label: 'Words', icon: Library },
  { name: 'groups', label: 'Groups', icon: Users },
  { name: 'stats', label: 'Stats', icon: BarChart3 },
  { name: 'settings', label: 'Settings', icon: Settings },
]

export function TabBar() {
  const route = useApp((s) => s.route.name)
  const tab = useApp((s) => s.tab)
  const root = useApp((s) => s.stack[0]?.name)
  const visible = TAB_ROUTES.includes(route)
  const ref = useRef<HTMLElement>(null)
  useEffect(() => {
    const el = ref.current
    const rootStyle = document.documentElement.style
    if (!visible || !el) {
      rootStyle.removeProperty('--nav-h')
      return
    }
    const publish = () => rootStyle.setProperty('--nav-h', `${Math.ceil(el.getBoundingClientRect().height)}px`)
    publish()
    const ro = new ResizeObserver(publish)
    ro.observe(el)
    return () => {
      ro.disconnect()
      rootStyle.removeProperty('--nav-h')
    }
  }, [visible])
  if (!visible) return null
  return (
    <nav ref={ref} className="safe-bottom fixed inset-x-0 bottom-0 z-30 border-t border-line bg-bg/90 backdrop-blur-md" aria-label="Main">
      <div className="mx-auto flex max-w-[560px] px-2">
        {TABS.map(({ name, label, icon: Icon }) => {
          const active = root === name
          return (
            <button
              key={name}
              type="button"
              aria-current={active ? 'page' : undefined}
              onClick={() => (feedback('tap'), tab(name))}
              className={cx('pressable flex h-[62px] flex-1 flex-col items-center justify-center gap-0.5 text-[12px]', active ? 'text-ink' : 'text-faint')}
            >
              <span className={cx('grid h-8 w-12 place-items-center rounded-full transition-colors', active && 'bg-marigold text-marigold-ink')}>
                <Icon size={20} strokeWidth={active ? 2.4 : 2} />
              </span>
              <span className="t-label">{label}</span>
            </button>
          )
        })}
      </div>
    </nav>
  )
}

export function Overlays() {
  const dialog = useApp((s) => s.dialog)
  const close = useApp((s) => s.closeDialog)
  const toast = useApp((s) => s.toast)

  useEffect(() => {
    if (!dialog) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && close(false)
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [dialog, close])

  return (
    <>
      {dialog && (
        <div className="fixed inset-0 z-[60] grid place-items-center p-5" role="alertdialog" aria-modal="true" aria-labelledby="dlg-title">
          <div className="anim-fade absolute inset-0 bg-black/55" onClick={() => close(false)} />
          <div className="anim-pop relative w-full max-w-[380px] rounded-[28px] bg-bg p-6 shadow-2xl">
            <h2 id="dlg-title" className="t-title text-[22px]">
              {dialog.title}
            </h2>
            {dialog.body && <p className="mt-2 text-[15.5px] leading-snug text-muted">{dialog.body}</p>}
            <div className="mt-6 flex flex-col gap-2">
              <Button variant={dialog.tone === 'danger' ? 'danger' : 'primary'} block autoFocus onClick={() => close(true)}>
                {dialog.confirm}
              </Button>
              <Button variant="ghost" block onClick={() => close(false)}>
                {dialog.cancel ?? 'Cancel'}
              </Button>
            </div>
          </div>
        </div>
      )}
      {toast && (
        <div className="pointer-events-none fixed inset-x-0 bottom-24 z-[70] flex justify-center px-4" role="status" aria-live="polite">
          <div key={toast.id} className="anim-pop t-label rounded-full bg-ink px-5 py-3 text-[15px] text-bg shadow-xl">
            {toast.text}
          </div>
        </div>
      )}
    </>
  )
}
