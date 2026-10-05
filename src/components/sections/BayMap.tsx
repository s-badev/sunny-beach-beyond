import { useId, useRef, type KeyboardEvent, type Ref } from 'react'
import { useCopy } from '../../i18n/useCopy'
import type { AreaId } from '../../lib/guideContent'
import './BayMap.css'

export type BayMapPoint = {
  id: AreaId
  label: string
  // Anchor in the drawing's local frame (see `frame`), north up. Relative
  // geography only: not coordinates, distances or a navigable map.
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
  // 'field': the homepage scene's light-field presentation (line art on the shared light;
  // the compass moves to the scene legend). Geometry and interaction are identical.
  variant?: 'panel' | 'field'
}

// One local frame for coastline, relief, connection and location anchors,
// drawn at a single uniform scale with north up. The shore is a simplified
// original line; the bay is taller than wide on its western side.
const frame = { x: 60, y: 0, width: 792, height: 640 }

// East → west along the northern shore (Elenite, Sveti Vlas), the north-west
// bend, the long north–south western shore (Sunny Beach), Nessebar's mainland,
// the narrow causeway, the east-pointing Old Nessebar peninsula, then the
// southern shore back to the west edge.
const coast = [
  'C820 172 790 180 765 176C745 173 725 166 700 162',
  'C670 157 640 146 610 136C585 128 560 126 535 132',
  'C510 135 485 126 455 122C420 118 380 108 345 102',
  'C318 98 296 104 276 118C250 136 228 168 216 205',
  'C206 238 202 270 201 300C200 340 199 380 202 420',
  'C205 450 214 470 230 486C242 498 256 504 270 506',
  'L296 506C300 498 312 494 328 494C344 494 357 499 360 507',
  'C362 516 352 524 334 526C316 528 302 523 296 515L272 516',
  'C258 520 246 530 236 542C222 560 204 578 182 592C162 604 140 612 120 618C100 624 80 632 60 638',
].join('')
const land = `M60 0H852V166${coast}Z`
const coastline = `M852 166${coast}`
const sand = 'M276 118C250 136 228 168 216 205C206 238 202 270 201 300C200 340 199 380 202 420C205 450 214 470 230 486'
const marina = 'M510 133L518 147L536 145'
// Relief stays inland, north of Sveti Vlas and Elenite.
const ridges = [
  'M300 78C380 64 460 70 540 84S700 112 852 120',
  'M330 52C410 38 500 44 580 58S730 84 852 92',
  'M370 28C450 16 540 20 620 32S760 56 852 62',
  'M430 8C510 -2 600 2 680 12S800 28 852 32',
]
const depths = [
  'M852 232C700 238 580 202 480 198C380 194 300 202 262 252C232 292 234 400 250 452',
  'M852 332C740 332 640 302 560 302C460 302 400 362 400 442C400 502 440 562 470 640',
]
// Narrative order, independent of geography: Sunny Beach → Nessebar → across
// the bay → Sveti Vlas → Elenite. Every segment stays offshore; it is an
// editorial link, not a route. Each path starts and ends on its anchors.
const segments = [
  'M203 285C225 345 262 440 328 512',
  'M328 512C470 470 520 260 455 124',
  'M455 124C520 175 640 195 742 168',
]
const width = frame.width
const height = frame.height
// HTML overlays use the same frame as the drawing, so anchors stay on their shapes.
const place = (x: number, y: number) => ({ left: `${(x - frame.x) / width * 100}%`, top: `${(y - frame.y) / height * 100}%` })

export function BayMap({ points, active, selectOnArrow, onSelect, mapRef, variant = 'panel' }: BayMapProps) {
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
    <div ref={mapRef} className={variant === 'field' ? 'bay-map bay-map--field' : 'bay-map'} role="group" aria-label={text('chapters.mapLabel')} aria-describedby={descriptionId} data-bay-map data-no-translate>
      <p id={descriptionId} className="bay-map__description">{text('chapters.mapDescription')}</p>
      <svg className="bay-map__drawing" viewBox={`${frame.x} ${frame.y} ${width} ${height}`} aria-hidden="true" focusable="false">
        <defs>
          <mask id={maskId} maskUnits="userSpaceOnUse" x={frame.x} y={frame.y} width={width} height={height}>
            {segments.map(d => <path key={d} d={d} pathLength={1} data-route-segment />)}
          </mask>
        </defs>
        <rect className="bay-map__sea" x={frame.x} y={frame.y} width={width} height={height} />
        {depths.map(d => <path key={d} className="bay-map__depth" d={d} />)}
        <path className="bay-map__land" d={land} />
        {ridges.map(d => <path key={d} className="bay-map__ridge" d={d} />)}
        <path className="bay-map__coast" d={coastline} />
        <path className="bay-map__sand" d={sand} />
        <path className="bay-map__marina" d={marina} />
        <g className="bay-map__compass" transform="translate(800 580)">
          <circle r="26" />
          <path d="M0 -20L6 0L0 20L-6 0Z" />
          <path className="bay-map__needle" d="M0 -20L6 0H-6Z" />
        </g>
        {segments.map(d => <path key={d} className="bay-map__route-ghost" d={d} />)}
        <g mask={`url(#${maskId})`}>
          {segments.map(d => <path key={d} className="bay-map__route" d={d} />)}
        </g>
      </svg>
      <span className="bay-map__region" style={place(700, 40)} aria-hidden="true">{text('chapters.mountains')}</span>
      <span className="bay-map__region" style={place(640, 420)} aria-hidden="true">{text('chapters.sea')}</span>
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
          style={place(point.x, point.y)}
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
