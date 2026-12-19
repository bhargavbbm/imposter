import { useId, useLayoutEffect, useRef, type ButtonHTMLAttributes, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { ChevronLeft, ChevronRight, Minus, Plus, X } from 'lucide-react'
import { useApp, navBack } from '../../state/store'
import { feedback } from '../../lib/feedback'

export function cx(...c: (string | false | null | undefined)[]) {
  return c.filter(Boolean).join(' ')
}

/* ---------- Buttons ---------- */

type Variant = 'primary' | 'secondary' | 'ghost' | 'danger' | 'ink'

const VARIANTS: Record<Variant, string> = {
  primary: 'bg-marigold text-marigold-ink',
  secondary: 'bg-raised text-ink',
  ghost: 'bg-transparent text-ink hover:bg-raised',
  danger: 'bg-pink/15 text-danger',
  ink: 'bg-ink text-bg',
}

interface BtnProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant
  size?: 'sm' | 'md' | 'lg' | 'xl'
  icon?: ReactNode
  block?: boolean
  silent?: boolean
}

export function Button({ variant = 'primary', size = 'md', icon, block, className, children, onClick, silent, ...rest }: BtnProps) {
  const sizes = {
    sm: 'h-9 px-3.5 text-[14px] rounded-xl gap-1.5',
    md: 'h-12 px-5 text-[16px] rounded-2xl gap-2',
    lg: 'h-14 px-6 text-[17px] rounded-[18px] gap-2.5',
    xl: 'h-16 px-7 text-[19px] rounded-[20px] gap-3',
  }
  return (
    <button
      type="button"
      className={cx('pressable t-label inline-flex items-center justify-center whitespace-nowrap', VARIANTS[variant], sizes[size], block && 'w-full', className)}
      onClick={(e) => {
        if (!silent) feedback('tap')
        onClick?.(e)
      }}
      {...rest}
    >
      {icon}
      {children}
    </button>
  )
}

export function IconButton({ label, children, className, onClick, ...rest }: ButtonHTMLAttributes<HTMLButtonElement> & { label: string }) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      className={cx('pressable grid h-11 w-11 shrink-0 place-items-center rounded-2xl text-ink hover:bg-raised', className)}
      onClick={(e) => {
        feedback('tap')
        onClick?.(e)
      }}
      {...rest}
    >
      {children}
    </button>
  )
}

/* ---------- Layout ---------- */

export function Screen({ children, className, wide }: { children: ReactNode; className?: string; wide?: boolean }) {
  const reduce = useApp((s) => s.data.settings.reducedMotion)
  return (
    <div className={cx('mx-auto flex min-h-full w-full flex-col', wide ? 'max-w-[960px]' : 'max-w-[560px]', !reduce && 'anim-screen', className)}>
      {children}
    </div>
  )
}

export function TopBar({ title, onBack, right, subtitle }: { title?: ReactNode; subtitle?: ReactNode; onBack?: () => void; right?: ReactNode }) {
  return (
    <header className="safe-top sticky top-0 z-20 bg-bg/85 backdrop-blur-md">
      <div className="flex h-16 items-center gap-1 px-2">
        <IconButton label="Back" onClick={onBack ?? navBack}>
          <ChevronLeft size={24} />
        </IconButton>
        <div className="min-w-0 flex-1 px-1">
          {title && <h1 className="t-title truncate text-[20px]">{title}</h1>}
          {subtitle && <p className="truncate text-[13px] text-muted">{subtitle}</p>}
        </div>
        {right}
      </div>
    </header>
  )
}

export function Section({ title, hint, children, action, className }: { title?: ReactNode; hint?: ReactNode; children: ReactNode; action?: ReactNode; className?: string }) {
  return (
    <section className={cx('px-4 pt-6', className)}>
      {(title || action) && (
        <div className="mb-2.5 flex items-end justify-between gap-3 px-1">
          <div className="min-w-0">
            {title && <h2 className="t-title text-[17px]">{title}</h2>}
            {hint && <p className="mt-0.5 text-[13.5px] text-muted">{hint}</p>}
          </div>
          {action}
        </div>
      )}
      {children}
    </section>
  )
}

export function Card({ children, className, onClick }: { children: ReactNode; className?: string; onClick?: () => void }) {
  if (onClick)
    return (
      <button type="button" onClick={() => (feedback('tap'), onClick())} className={cx('card pressable block w-full text-left', className)}>
        {children}
      </button>
    )
  return <div className={cx('card', className)}>{children}</div>
}

export function Row({ icon, title, detail, onClick, right, danger }: { icon?: ReactNode; title: ReactNode; detail?: ReactNode; onClick?: () => void; right?: ReactNode; danger?: boolean }) {
  const inner = (
    <>
      {icon && <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-raised text-[20px]">{icon}</span>}
      <span className="min-w-0 flex-1">
        <span className={cx('t-label block truncate text-[16px]', danger && 'text-danger')}>{title}</span>
        {detail && <span className="block truncate text-[13.5px] text-muted">{detail}</span>}
      </span>
      {right ?? (onClick && <ChevronRight size={18} className="shrink-0 text-faint" />)}
    </>
  )
  const cls = 'flex w-full min-h-[60px] items-center gap-3 px-4 py-2.5 text-left'
  return onClick ? (
    <button type="button" className={cx(cls, 'pressable hover:bg-raised/60')} onClick={() => (feedback('tap'), onClick())}>
      {inner}
    </button>
  ) : (
    <div className={cls}>{inner}</div>
  )
}

export function List({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cx('card divide-y divide-line overflow-hidden', className)}>{children}</div>
}

/* ---------- Inputs ---------- */

export function Toggle({ checked, onChange, label, detail, disabled }: { checked: boolean; onChange: (v: boolean) => void; label: ReactNode; detail?: ReactNode; disabled?: boolean }) {
  const id = useId()
  return (
    <label htmlFor={id} className={cx('flex min-h-[60px] cursor-pointer items-center gap-3 px-4 py-2.5', disabled && 'opacity-50')}>
      <span className="min-w-0 flex-1">
        <span className="t-label block text-[16px]">{label}</span>
        {detail && <span className="block text-[13.5px] leading-snug text-muted">{detail}</span>}
      </span>
      <span className="relative inline-flex shrink-0">
        <input
          id={id}
          type="checkbox"
          role="switch"
          className="peer sr-only"
          checked={checked}
          disabled={disabled}
          onChange={(e) => {
            feedback('tap')
            onChange(e.target.checked)
          }}
        />
        <span className="h-[30px] w-[50px] rounded-full bg-raised transition-colors peer-checked:bg-teal peer-focus-visible:outline-2 peer-focus-visible:outline-marigold" />
        <span className="absolute left-[3px] top-[3px] h-6 w-6 rounded-full bg-white shadow transition-transform duration-200 peer-checked:translate-x-5" />
      </span>
    </label>
  )
}

export function Stepper({ value, onChange, min = 0, max = 99, label, detail, icon }: { value: number; onChange: (n: number) => void; min?: number; max?: number; label?: ReactNode; detail?: ReactNode; icon?: ReactNode }) {
  return (
    <div className="flex min-h-[64px] items-center gap-3 px-4 py-2">
      {icon}
      <div className="min-w-0 flex-1">
        {label && <div className="t-label text-[16px]">{label}</div>}
        {detail && <div className="text-[13.5px] leading-snug text-muted">{detail}</div>}
      </div>
      <div className="flex items-center gap-1 rounded-2xl bg-raised p-1">
        <button type="button" aria-label="Decrease" disabled={value <= min} onClick={() => (feedback('tap'), onChange(value - 1))} className="pressable grid h-10 w-10 place-items-center rounded-xl hover:bg-surface">
          <Minus size={18} />
        </button>
        <span className="t-title tabular w-8 text-center text-[20px]" aria-live="polite">
          {value}
        </span>
        <button type="button" aria-label="Increase" disabled={value >= max} onClick={() => (feedback('tap'), onChange(value + 1))} className="pressable grid h-10 w-10 place-items-center rounded-xl hover:bg-surface">
          <Plus size={18} />
        </button>
      </div>
    </div>
  )
}

export function Segmented<T extends string>({ value, options, onChange, className }: { value: T; options: { value: T; label: ReactNode }[]; onChange: (v: T) => void; className?: string }) {
  return (
    <div role="radiogroup" className={cx('flex gap-1 rounded-2xl bg-raised p-1', className)}>
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          role="radio"
          aria-checked={value === o.value}
          onClick={() => (feedback('tap'), onChange(o.value))}
          className={cx('pressable t-label h-10 flex-1 rounded-xl px-2 text-[14.5px]', value === o.value ? 'bg-surface shadow-sm' : 'text-muted')}
        >
          {o.label}
        </button>
      ))}
    </div>
  )
}

export function Chip({ selected, onClick, children, className }: { selected?: boolean; onClick?: () => void; children: ReactNode; className?: string }) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={() => (feedback('tap'), onClick?.())}
      className={cx(
        'pressable t-label inline-flex h-10 items-center gap-1.5 rounded-full px-3.5 text-[14.5px]',
        selected ? 'bg-ink text-bg' : 'bg-raised text-ink',
        className,
      )}
    >
      {children}
    </button>
  )
}

export function TextField({ label, value, onChange, placeholder, autoFocus, maxLength = 60, onEnter, className }: { label?: string; value: string; onChange: (v: string) => void; placeholder?: string; autoFocus?: boolean; maxLength?: number; onEnter?: () => void; className?: string }) {
  const id = useId()
  return (
    <div className={className}>
      {label && (
        <label htmlFor={id} className="t-label mb-1.5 block px-1 text-[14px] text-muted">
          {label}
        </label>
      )}
      <input
        id={id}
        value={value}
        maxLength={maxLength}
        autoFocus={autoFocus}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={(e) => e.key === 'Enter' && onEnter?.()}
        className="h-12 w-full rounded-[14px] border border-line bg-surface px-4 text-[16px] outline-none placeholder:text-faint focus:border-marigold"
      />
    </div>
  )
}

export function TextArea({ label, value, onChange, placeholder, rows = 6 }: { label?: string; value: string; onChange: (v: string) => void; placeholder?: string; rows?: number }) {
  const id = useId()
  return (
    <div>
      {label && (
        <label htmlFor={id} className="t-label mb-1.5 block px-1 text-[14px] text-muted">
          {label}
        </label>
      )}
      <textarea
        id={id}
        rows={rows}
        value={value}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
        className="w-full rounded-[14px] border border-line bg-surface px-4 py-3 text-[15.5px] leading-relaxed outline-none placeholder:text-faint focus:border-marigold"
      />
    </div>
  )
}

/* ---------- Overlays ---------- */

/** Close functions of the open sheets, newest last, so Back can close the top one first. */
const openSheets: (() => void)[] = []

/** Close the topmost open sheet. Returns false when no sheet is open. */
export function closeTopSheet(): boolean {
  const close = openSheets[openSheets.length - 1]
  if (!close) return false
  close()
  return true
}

export function Sheet({ open, onClose, title, children, footer }: { open: boolean; onClose: () => void; title?: ReactNode; children: ReactNode; footer?: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null)
  // Callers often pass a new arrow function on every render; keep the latest one without re-running the
  // effect, which would otherwise pull focus out of a text field inside the sheet on every keystroke.
  const onCloseRef = useRef(onClose)
  onCloseRef.current = onClose
  // A layout effect, so the sheet leaves the Back stack in the same commit that hides it: a Back press right after
  // closing must go back a screen, not "close" a sheet that is already gone.
  useLayoutEffect(() => {
    if (!open) return
    const close = () => onCloseRef.current()
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && openSheets[openSheets.length - 1] === close && close()
    window.addEventListener('keydown', onKey)
    openSheets.push(close)
    if (!ref.current?.contains(document.activeElement)) ref.current?.focus({ preventScroll: true })
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      window.removeEventListener('keydown', onKey)
      const i = openSheets.lastIndexOf(close)
      if (i >= 0) openSheets.splice(i, 1)
      document.body.style.overflow = prev
    }
  }, [open])
  if (!open) return null
  // Portalled to <body> so no ancestor (an animated screen, a transformed card) can become its containing block.
  return createPortal(
    <div className="sheet-layer z-50 flex items-end justify-center sm:items-center" role="dialog" aria-modal="true" aria-label={typeof title === 'string' ? title : undefined}>
      <div className="anim-fade absolute inset-0 bg-black/50" onClick={onClose} />
      <div ref={ref} tabIndex={-1} className="sheet-panel anim-sheet relative flex w-full max-w-[560px] flex-col overflow-hidden rounded-t-[28px] bg-bg outline-none sm:rounded-[28px]">
        <div className="flex shrink-0 items-center gap-2 px-5 pb-2 pt-4">
          <h2 className="t-title min-w-0 flex-1 truncate text-[20px]">{title}</h2>
          <IconButton label="Close" onClick={onClose}>
            <X size={22} />
          </IconButton>
        </div>
        <div className="scroll-area min-h-0 flex-1 overscroll-contain px-5 pb-4">{children}</div>
        {footer && <div className="shrink-0 border-t border-line px-5 py-3">{footer}</div>}
      </div>
    </div>,
    document.body,
  )
}

export function EmptyState({ emoji, title, body, action }: { emoji: string; title: ReactNode; body?: ReactNode; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-center px-8 py-14 text-center">
      <div className="anim-pop mb-4 grid h-20 w-20 place-items-center rounded-[26px] bg-raised text-[40px]">{emoji}</div>
      <h3 className="t-title text-[20px]">{title}</h3>
      {body && <p className="mt-1.5 max-w-[34ch] text-[15px] text-muted">{body}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  )
}

export function Avatar({ emoji, color = 'teal', size = 44, dim }: { emoji: string; color?: string; size?: number; dim?: boolean }) {
  return (
    <span
      className={cx(`role-${color}`, 'grid shrink-0 place-items-center rounded-[38%] bg-role', dim && 'opacity-40 grayscale')}
      style={{ width: size, height: size, fontSize: size * 0.52 }}
      aria-hidden
    >
      {emoji}
    </span>
  )
}

export function Badge({ children, color }: { children: ReactNode; color?: string }) {
  return <span className={cx('t-label inline-flex h-6 items-center rounded-full px-2.5 text-[12.5px]', color ? `role-${color} bg-role` : 'bg-raised text-muted')}>{children}</span>
}

export function Notice({ tone = 'info', children }: { tone?: 'info' | 'error' | 'warn'; children: ReactNode }) {
  const cls = tone === 'error' ? 'bg-pink/12 text-danger' : tone === 'warn' ? 'bg-marigold/15 text-ink' : 'bg-raised text-muted'
  return <div className={cx('rounded-2xl px-4 py-3 text-[14.5px] leading-snug', cls)}>{children}</div>
}
