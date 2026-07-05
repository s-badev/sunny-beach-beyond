import type { ReactNode } from 'react'
import { ArrowRight } from 'lucide-react'
import { Link } from 'react-router-dom'

type EditorialLabelProps = {
  children: ReactNode
  tone?: 'light' | 'dark'
}

export function EditorialLabel({ children, tone = 'light' }: EditorialLabelProps) {
  return (
    <p
      className={`font-mono text-[0.68rem] font-bold uppercase tracking-[0.18em] ${
        tone === 'dark' ? 'text-[color:var(--coral-soft)]' : 'text-[color:var(--coral)]'
      }`}
    >
      {children}
    </p>
  )
}

type EditorialDividerProps = {
  tone?: 'light' | 'dark'
}

export function EditorialDivider({ tone = 'light' }: EditorialDividerProps) {
  return (
    <div
      className={`h-px w-full ${
        tone === 'dark'
          ? 'bg-[linear-gradient(90deg,transparent,rgba(255,255,255,0.28),transparent)]'
          : 'bg-[linear-gradient(90deg,transparent,rgba(114,88,61,0.3),transparent)]'
      }`}
      aria-hidden="true"
    />
  )
}

type FieldNoteCardProps = {
  label: ReactNode
  children: ReactNode
  tone?: 'light' | 'dark'
  className?: string
}

export function FieldNoteCard({ label, children, tone = 'light', className = '' }: FieldNoteCardProps) {
  return (
    <div
      className={`field-note-card border p-4 ${
        tone === 'dark'
          ? 'border-white/14 bg-[#071a2d]/72 text-white'
          : 'border-[color:var(--sand-deep)]/22 bg-[color:var(--paper-soft)] text-[color:var(--ink)]'
      } ${className}`}
    >
      <EditorialLabel tone={tone}>{label}</EditorialLabel>
      <div className={tone === 'dark' ? 'mt-2 text-white/78' : 'mt-2 text-[color:var(--muted-foreground)]'}>{children}</div>
    </div>
  )
}

type ImageCaptionProps = {
  label: ReactNode
  caption: ReactNode
  tone?: 'light' | 'dark'
  className?: string
}

export function ImageCaption({ label, caption, tone = 'dark', className = '' }: ImageCaptionProps) {
  return (
    <div
      className={`border px-3 py-2 ${
        tone === 'dark'
          ? 'border-white/18 bg-[color:var(--night)]/68 text-white'
          : 'border-[color:var(--sand-deep)]/22 bg-[color:var(--paper-soft)]/94 text-[color:var(--ink)]'
      } ${className}`}
    >
      <p className="font-mono text-[0.62rem] font-bold uppercase tracking-[0.14em] opacity-70">{label}</p>
      <p className="mt-1 text-sm font-semibold leading-5">{caption}</p>
    </div>
  )
}

type TableOfContentsLinkProps = {
  to: string
  index: string
  title: ReactNode
  description: ReactNode
}

export function TableOfContentsLink({ to, index, title, description }: TableOfContentsLinkProps) {
  return (
    <Link
      to={to}
      className="interactive-control group grid min-w-0 grid-cols-[2.5rem_1fr_auto] items-center gap-3 border-b border-[color:var(--sand-deep)]/20 py-3.5 text-[color:var(--ink)] last:border-b-0 hover:bg-[color:var(--paper)]/62"
    >
      <span className="font-mono text-[0.72rem] font-bold text-[color:var(--sand-deep)]">{index}</span>
      <span className="min-w-0">
        <span className="block font-serif text-xl leading-tight">{title}</span>
        <span className="mt-0.5 block text-sm font-medium leading-5 text-[color:var(--muted-foreground)]">{description}</span>
      </span>
      <ArrowRight size={16} className="text-[color:var(--sea-deep)] transition group-hover:translate-x-1" aria-hidden="true" />
    </Link>
  )
}

type RouteRibbonProps = {
  steps: string[]
  tone?: 'light' | 'dark'
}

export function RouteRibbon({ steps, tone = 'dark' }: RouteRibbonProps) {
  return (
    <ol className="route-ribbon grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
      {steps.map((step, index) => (
        <li
          key={`${step}-${index}`}
          className={`relative min-w-0 border px-3 py-3 ${
            tone === 'dark'
              ? 'border-white/14 bg-white/10 text-white'
              : 'border-[color:var(--sand-deep)]/20 bg-[color:var(--paper-soft)]/94 text-[color:var(--ink)]'
          }`}
        >
          <span className={`font-mono text-[0.62rem] font-bold uppercase tracking-[0.14em] ${tone === 'dark' ? 'text-white/52' : 'text-[color:var(--sand-deep)]'}`}>
            {String(index + 1).padStart(2, '0')}
          </span>
          <span className="mt-1 block text-sm font-bold leading-5">{step}</span>
        </li>
      ))}
    </ol>
  )
}
