import type { ReactNode } from 'react'

type FieldGuideLabelProps = {
  children: ReactNode
  number?: string
  tone?: 'light' | 'dark'
  className?: string
}

export function FieldGuideLabel({ children, number, tone = 'light', className = '' }: FieldGuideLabelProps) {
  const toneClass =
    tone === 'dark'
      ? 'border-white/14 bg-white/8 text-[color:var(--sand)]'
      : 'border-[color:var(--sea-deep)]/16 bg-[color:var(--paper-soft)]/78 text-[color:var(--sea-deep)]'

  return (
    <span className={`inline-flex w-fit items-center gap-2 rounded-[0.35rem] border px-3 py-1.5 font-mono text-[0.66rem] font-bold uppercase tracking-[0.16em] ${toneClass} ${className}`}>
      {number && <span className={tone === 'dark' ? 'text-white/62' : 'text-[color:var(--sand-deep)]'}>{number}</span>}
      {children}
    </span>
  )
}

export function EditorialDivider({ tone = 'light' }: { tone?: 'light' | 'dark' }) {
  return (
    <span
      className={`block h-px w-full ${tone === 'dark' ? 'bg-white/12' : 'bg-[color:var(--sea-deep)]/14'}`}
      aria-hidden="true"
    />
  )
}

export function FieldNote({ label, children, tone = 'light' }: { label: string; children: ReactNode; tone?: 'light' | 'dark' }) {
  const toneClass =
    tone === 'dark'
      ? 'border-white/12 bg-white/[0.045] text-white'
      : 'border-[color:var(--sea-deep)]/14 bg-[color:var(--paper-soft)]/76 text-[color:var(--ink)]'

  return (
    <div className={`rounded-[0.5rem] border px-4 py-3 ${toneClass}`}>
      <p className={`font-mono text-[0.62rem] font-bold uppercase tracking-[0.14em] ${tone === 'dark' ? 'text-[color:var(--sand)]' : 'text-[color:var(--sand-deep)]'}`}>
        {label}
      </p>
      <div className={`mt-2 text-sm font-semibold leading-6 ${tone === 'dark' ? 'text-white/78' : 'text-[color:var(--muted-foreground)]'}`}>{children}</div>
    </div>
  )
}

export function ImageCaption({ children, tone = 'light' }: { children: ReactNode; tone?: 'light' | 'dark' }) {
  return (
    <p className={`mt-2 font-mono text-[0.62rem] font-semibold uppercase tracking-[0.13em] ${tone === 'dark' ? 'text-white/52' : 'text-[color:var(--muted-foreground)]'}`}>
      {children}
    </p>
  )
}
