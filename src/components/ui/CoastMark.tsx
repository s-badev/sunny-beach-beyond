import './CoastMark.css'

type Kind = 'compass' | 'areas' | 'beach' | 'beaches' | 'old-town' | 'places' | 'sunset' | 'night'

/** Original decorative navigation symbols, never a geographic map. */
export function CoastMark({ kind = 'compass', className = '' }: { kind?: Kind; className?: string }) {
  return (
    <svg className={`coast-mark ${className}`} viewBox="0 0 120 120" fill="none" stroke="currentColor" strokeWidth="1.25" aria-hidden="true" focusable="false">
      <circle cx="60" cy="60" r="53" opacity=".45" />
      {kind === 'compass' || kind === 'areas' ? <>
        <circle cx="60" cy="60" r="40" strokeDasharray="1 8" />
        <path d="M60 15 68 52 105 60 68 68 60 105 52 68 15 60 52 52Z" />
        <path d="m60 28 7 25-7 7-7-7Z" fill="currentColor" />
        <path d="m31 31 22 22m14 14 22 22M89 31 67 53M53 67 31 89" opacity=".5" />
        <circle cx="60" cy="60" r="3" fill="currentColor" />
      </> : kind === 'beach' || kind === 'beaches' || kind === 'sunset' ? <>
        <path d="M18 70h84M25 81h70M35 92h50" />
        <path d={kind === 'sunset' ? 'M39 70a21 21 0 0 1 42 0' : 'M43 47a17 17 0 1 0 34 0 17 17 0 1 0-34 0'} />
        <path d="M60 20v7m-30 8 6 4m48 0 6-4" />
      </> : kind === 'night' ? <>
        <path d="M76 27a31 31 0 1 0 17 48 31 31 0 0 1-17-48Z" />
        <path d="m87 28 2 8 8 2-8 2-2 8-2-8-8-2 8-2Z" />
        <path d="M34 94h52M45 101h30" />
      </> : <>
        <path d="M29 81V49l15-11 16 11v32M44 38V24l18 6-18 6m16 45V56l16-10 15 10v25M38 81V61h13v20m19-15h11m-57 22h72M33 96h54" />
        <path d="M18 104c7-5 14 5 21 0s14 5 21 0 14 5 21 0 14 5 21 0" />
      </>}
    </svg>
  )
}
