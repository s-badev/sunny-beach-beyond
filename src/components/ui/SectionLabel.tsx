type SectionLabelProps = {
  children: string
  tone?: 'light' | 'dark'
}

export function SectionLabel({ children, tone = 'light' }: SectionLabelProps) {
  return (
    <p className={`mb-4 font-mono text-xs font-semibold uppercase tracking-[0.22em] ${tone === 'dark' ? 'text-[color:var(--accent-on-dark)]' : 'text-[color:var(--accent)]'}`}>
      {children}
    </p>
  )
}
