import { useId, useRef, type KeyboardEvent, type Ref } from 'react'
import { useCopy } from '../../i18n/useCopy'
import type { AreaId } from '../../lib/guideContent'
import './BayMap.css'

export type BayMapPoint = {
  id: AreaId
  label: string
  // Schematic position in the 720 × 600 drawing frame, north up. Relative geography
  // only: not coordinates, distances or a navigable map.
  x: number
  y: number
  side: 'left' | 'right' | 'above' | 'below'
}

type BayMapProps = {
  points: readonly BayMapPoint[]
  active: number
  selectOnArrow: boolean
  onSelect: (index: number) => void
  mapRef?: Ref<HTMLDivElement>
}

const width = 720
const height = 680
// The drawing is composed in a 720 × 600 frame, shifted down to leave room
// for the mountain edge; point coordinates use the same frame.
const offset = 50

const coast = 'C690 142 650 150 620 160C605 165 598 170 590 176C560 186 520 184 480 178C440 172 400 158 372 150C356 146 346 150 336 156C300 176 240 200 190 228C160 246 136 266 128 292C122 320 124 360 138 400C150 432 172 460 198 472C208 478 216 486 224 488C238 484 250 468 280 466C312 464 336 484 334 506C332 528 300 542 268 538C248 536 234 516 224 504C214 508 200 518 188 532C174 552 166 578 160 600C156 612 154 622 152 630'
const land = `M0 -50H720V138${coast}H0Z`
const coastline = `M720 138${coast}`
const sand = 'M190 228C160 246 136 266 128 292C122 320 124 360 138 400'
const ridges = [
  'M262 122C340 92 420 74 520 70S668 68 720 58',
  'M300 94C380 62 470 46 560 44S690 40 720 34',
  'M360 62C430 38 520 26 620 24S700 20 720 18',
  'M430 30C490 8 570 -6 650 -10S706 -14 720 -16',
]
const depths = [
  'M720 214C620 236 500 236 420 228C320 236 252 286 228 352C210 410 262 456 360 474C430 490 470 560 478 630',
  'M720 304C630 304 556 306 494 336C414 376 396 470 450 522C486 556 520 600 532 630',
]
// Narrative order, independent of geography: Sunny Beach → Nessebar → Sveti Vlas → Elenite.
const segments = [
  'M128 292C200 322 214 440 280 502',
  'M280 502C400 470 430 280 361 150',
  'M361 150C420 205 530 215 596 171',
]

export function BayMap({ points, active, selectOnArrow, onSelect, mapRef }: BayMapProps) {
  const text = useCopy()
  const id = useId()
  const buttons = useRef<(HTMLButtonElement | null)[]>([])
  const maskId = `${id}-route`
  const descriptionId = `${id}-description`

  // Arrow keys move between locations; Tab still visits each one normally.
  const onKeyDown = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    const last = points.length - 1
    const next = { ArrowRight: index + 1, ArrowDown: index + 1, ArrowLeft: index - 1, ArrowUp: index - 1, Home: 0, End: last }[event.key]
    if (next === undefined) return
    event.preventDefault()
    const target = Math.max(0, Math.min(last, next))
    buttons.current[target]?.focus()
    if (selectOnArrow) onSelect(target)
  }

  return (
    <div ref={mapRef} className="bay-map" role="group" aria-label={text('chapters.mapLabel')} aria-describedby={descriptionId} data-bay-map data-no-translate>
      <p id={descriptionId} className="bay-map__description">{text('chapters.mapDescription')}</p>
      <svg className="bay-map__drawing" viewBox={`0 0 ${width} ${height}`} aria-hidden="true" focusable="false">
        <rect className="bay-map__sea" width={width} height={height} />
        <g transform={`translate(0 ${offset})`}>
          <defs>
            <mask id={maskId} maskUnits="userSpaceOnUse" x="0" y={-offset} width={width} height={height}>
              {segments.map(d => <path key={d} d={d} pathLength={1} data-route-segment />)}
            </mask>
          </defs>
          {depths.map(d => <path key={d} className="bay-map__depth" d={d} />)}
          <path className="bay-map__land" d={land} />
          {ridges.map(d => <path key={d} className="bay-map__ridge" d={d} />)}
          <path className="bay-map__coast" d={coastline} />
          <path className="bay-map__sand" d={sand} />
          <g className="bay-map__compass" transform="translate(640 566)">
            <circle r="26" />
            <path d="M0 -20L6 0L0 20L-6 0Z" />
            <path className="bay-map__needle" d="M0 -20L6 0H-6Z" />
          </g>
          {segments.map(d => <path key={d} className="bay-map__route-ghost" d={d} />)}
          <g mask={`url(#${maskId})`}>
            {segments.map(d => <path key={d} className="bay-map__route" d={d} />)}
          </g>
        </g>
      </svg>
      <span className="bay-map__region bay-map__region--mountains" aria-hidden="true">{text('chapters.mountains')}</span>
      <span className="bay-map__region bay-map__region--sea" aria-hidden="true">{text('chapters.sea')}</span>
      {points.map((point, index) => (
        <button
          key={point.id}
          ref={node => { buttons.current[index] = node }}
          type="button"
          className="bay-map__point"
          data-side={point.side}
          data-active={index === active}
          aria-current={index === active ? 'true' : undefined}
          aria-label={text('chapters.showArea').replace('{area}', point.label)}
          style={{ left: `${point.x / width * 100}%`, top: `${(point.y + offset) / height * 100}%` }}
          onClick={() => onSelect(index)}
          onKeyDown={event => onKeyDown(event, index)}
        >
          <span className="bay-map__dot" aria-hidden="true" />
          <span className="bay-map__label">{point.label}</span>
        </button>
      ))}
    </div>
  )
}
