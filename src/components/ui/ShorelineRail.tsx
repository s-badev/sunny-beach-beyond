import { useEffect, useMemo, useState, useSyncExternalStore, type CSSProperties } from 'react'
import { useCopy } from '../../i18n/useCopy'
import type { CopyKey } from '../../i18n/copy'
import { onScrollFrame } from '../../motion/scrollFrame'
import { useMotionPreference } from './useMotionPreference'
import { shorelineDesktopQuery } from './discoverPresentation'

// The Beaches "shoreline rail": an original, gently irregular coastline with one dot per visible beach,
// in the rendered reading order. Positions are RELATIVE (equal steps along the drawn line), never
// coordinates, distances or a claim of exact location. Desktop: north to south down the sticky rail.
// Below 1024 px: a compact horizontal rail above south-to-north rows (south at the left).
export type RailEntry = { id: string; title: string }

function subscribe(update: () => void) {
  const media = matchMedia(shorelineDesktopQuery)
  media.addEventListener('change', update)
  return () => media.removeEventListener('change', update)
}
const useDesktop = () => useSyncExternalStore(subscribe, () => matchMedia(shorelineDesktopQuery).matches, () => true)

// The coastline is sampled in reading order: top-to-bottom on desktop, left-to-right on compact screens.
const VERTICAL = { width: 64, height: 600 }
const HORIZONTAL = { width: 600, height: 40 }
function coastline(vertical: boolean) {
  const points: [number, number][] = []
  for (let i = 0; i <= 80; i++) {
    const s = i / 80
    const wave = 11 * Math.sin(3.1 * s + .6) + 4.5 * Math.sin(7.3 * s + 1.1)
    points.push(vertical ? [30 + wave, VERTICAL.height * s] : [HORIZONTAL.width * s, 20 + wave * .75])
  }
  const lengths = [0]
  for (let i = 1; i < points.length; i++) lengths.push(lengths[i - 1] + Math.hypot(points[i][0] - points[i - 1][0], points[i][1] - points[i - 1][1]))
  const total = lengths.at(-1)!
  const at = (fraction: number): [number, number] => {
    const target = fraction * total
    const i = Math.max(1, lengths.findIndex(length => length >= target))
    const t = (target - lengths[i - 1]) / (lengths[i] - lengths[i - 1] || 1)
    return [points[i - 1][0] + (points[i][0] - points[i - 1][0]) * t, points[i - 1][1] + (points[i][1] - points[i - 1][1]) * t]
  }
  const d = points.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(2)} ${y.toFixed(2)}`).join(' ')
  return { d, at }
}

export function ShorelineRail({ entries }: { entries: RailEntry[] }) {
  const text = useCopy()
  const desktop = useDesktop()
  const reducedMotion = useMotionPreference()
  const [active, setActive] = useState(0)
  const geometry = useMemo(() => coastline(desktop), [desktop])
  const box = desktop ? VERTICAL : HORIZONTAL
  // Equal relative steps in the order actually rendered; a single beach sits mid-line.
  const fractions = entries.map((_, index) => entries.length === 1 ? .5 : index / (entries.length - 1))
  const positions = fractions.map(fraction => geometry.at(fraction))
  const current = Math.min(active, entries.length - 1)
  const ids = entries.map(entry => entry.id).join(',')

  // The active beach is the row nearest the upper third of the viewport. State changes only when the
  // index does, never on every scroll frame.
  useEffect(() => {
    const rows = ids.split(',').map(id => document.getElementById('guide-trigger-' + id)?.closest<HTMLElement>('.discover-result'))
    let last = -1
    return onScrollFrame(() => {
      const line = innerHeight / 3
      let best = 0, distance = Infinity
      rows.forEach((row, index) => {
        if (!row) return
        const r = row.getBoundingClientRect()
        const d = r.top > line ? r.top - line : r.bottom < line ? line - r.bottom : 0
        if (d < distance) { distance = d; best = index }
      })
      if (best !== last) { last = best; setActive(best) }
    })
  }, [ids, desktop])

  function goTo(id: string) {
    const trigger = document.getElementById('guide-trigger-' + id)
    const row = trigger?.closest<HTMLElement>('.discover-result') ?? trigger
    if (!row) return
    const header = document.querySelector('.coast-nav')?.getBoundingClientRect().bottom ?? 0
    const rail = desktop ? 0 : document.querySelector('.shoreline-rail')?.getBoundingClientRect().height ?? 0
    // Scroll only; focus stays on the dot that was activated.
    window.scrollTo({ top: row.getBoundingClientRect().top + scrollY - header - rail - 16, behavior: reducedMotion ? 'auto' : 'smooth' })
  }

  const place = ([x, y]: [number, number]) => ({ '--x': x / box.width, '--y': y / box.height }) as CSSProperties
  return <nav className="shoreline-rail" data-orientation={desktop ? 'vertical' : 'horizontal'} data-active-id={entries[current]?.id}
    aria-label={text('discover.railLabel')} data-no-translate>
    <span className="shoreline-rail__end" data-end={desktop ? 'north' : 'south'} aria-hidden="true">{text(desktop ? 'discover.railNorth' : 'discover.railSouth')}</span>
    <div className="shoreline-rail__track">
      <svg className="shoreline-rail__line" viewBox={`0 0 ${box.width} ${box.height}`} preserveAspectRatio="none" aria-hidden="true" focusable="false">
        <path className="shoreline-rail__path" d={geometry.d} pathLength={1} />
        <path className="shoreline-rail__progress" d={geometry.d} pathLength={1} style={{ strokeDasharray: `${fractions[current] ?? 0} 1` }} />
      </svg>
      {entries.length > 0 && <span className="shoreline-rail__marker" aria-hidden="true" style={place(positions[current])}><span /></span>}
      <ol className="shoreline-rail__dots" key={ids}>
        {entries.map((entry, index) => <li key={entry.id} style={place(positions[index])} data-reached={index <= current ? 'true' : undefined}>
          <button type="button" aria-label={entry.title} aria-current={index === current ? 'true' : undefined} onClick={() => goTo(entry.id)}>
            <span className="shoreline-rail__dot" aria-hidden="true" />
            <span className="shoreline-rail__label" aria-hidden="true">{text(`discover.railShort.${entry.id}` as CopyKey)}</span>
          </button>
        </li>)}
      </ol>
    </div>
    <span className="shoreline-rail__end" data-end={desktop ? 'south' : 'north'} aria-hidden="true">{text(desktop ? 'discover.railSouth' : 'discover.railNorth')}</span>
    {!desktop && entries[current] && <p className="shoreline-rail__current" aria-hidden="true">{text(`discover.railShort.${entries[current].id}` as CopyKey)}</p>}
  </nav>
}
