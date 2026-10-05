import { ArrowUpRight } from 'lucide-react'
import { useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import dayImage from '../../assets/optimized/coast-day-1200.webp'
import daySmall from '../../assets/optimized/coast-day-700.webp'
import eleniteDesktop from '../../assets/optimized/coast-elenite-1200.webp'
import eleniteMobile from '../../assets/optimized/coast-elenite-640.webp'
import marinaImage from '../../assets/optimized/coast-marina-1300.webp'
import marinaSmall from '../../assets/optimized/coast-marina-700.webp'
import nessebarImage from '../../assets/optimized/coast-nessebar-1500.webp'
import nessebarSmall from '../../assets/optimized/coast-nessebar-700.webp'
import { areaStories } from '../../data/areaStories'
import { useCopy } from '../../i18n/useCopy'
import { useLanguage } from '../../i18n/useLanguage'
import type { CopyKey } from '../../i18n/copy'
import { localize, type AreaId } from '../../lib/guideContent'
import { useCoastRoute } from '../../motion/useCoastRoute'
import { AccentText } from '../ui/AccentText'
import { BayMap, type BayMapPoint } from './BayMap'
import './CoastRoute.css'

type Light = 'noon' | 'afternoon' | 'sunset' | 'dusk'

// Established chapter order; the light warms with each area and falls to dusk at Elenite.
const chapters: {
  id: AreaId
  light: Light
  image: string
  smallImage?: string
  mobileImage?: string
  width: number
  height: number
  mobileWidth?: number
  mobileHeight?: number
  position: string
  discover: string
  map: Pick<BayMapPoint, 'x' | 'y' | 'side'>
}[] = [
  { id: 'sunny-beach', light: 'noon', image: dayImage, smallImage: daySmall, width: 1200, height: 900, position: '50% 60%', discover: '/discover?view=areas&area=sunny-beach', map: { x: 203, y: 285, side: 'right' } },
  { id: 'nessebar', light: 'afternoon', image: nessebarImage, smallImage: nessebarSmall, width: 1500, height: 643, position: '52% 50%', discover: '/discover?view=areas&area=nessebar', map: { x: 328, y: 512, side: 'below' } },
  { id: 'sveti-vlas', light: 'sunset', image: marinaImage, smallImage: marinaSmall, width: 1300, height: 732, position: '50% 55%', discover: '/discover?view=areas&area=sveti-vlas', map: { x: 455, y: 124, side: 'above' } },
  { id: 'elenite', light: 'dusk', image: eleniteDesktop, mobileImage: eleniteMobile, width: 1200, height: 607, mobileWidth: 640, mobileHeight: 480, position: '42% 50%', discover: '/discover?view=areas&area=elenite', map: { x: 742, y: 168, side: 'above' } },
]

// The scene legend's compass (decorative): it turns −30° → +30° with the scene's progress.
function LegendCompass() {
  return (
    <svg className="coast-route__compass" viewBox="0 0 52 52" aria-hidden="true" focusable="false">
      <circle cx="26" cy="26" r="25" />
      <path className="coast-route__compass-rose" d="M26 6L32 26L26 46L20 26Z" />
      <path className="coast-route__compass-needle" d="M26 6L32 26H20Z" />
    </svg>
  )
}
// A stop on the dashed route (mobile chapters), instead of numbers or mini-maps.
const glyph = <svg className="coast-route__glyph" viewBox="0 0 30 14" aria-hidden="true" focusable="false"><path d="M2 7H16" /><circle cx="23" cy="7" r="5" /></svg>

export function CoastRoute() {
  const text = useCopy()
  const { language } = useLanguage()
  const [active, setActive] = useState(0)
  const root = useRef<HTMLElement>(null)
  const track = useRef<HTMLDivElement>(null)
  const stage = useRef<HTMLDivElement>(null)
  const map = useRef<HTMLDivElement>(null)
  const refs = useMemo(() => ({ root, track, stage, map }), [])
  const { mode, select } = useCoastRoute(refs, chapters.length, setActive, language)
  const pinned = mode === 'pinned'

  const points = chapters.map(chapter => ({ id: chapter.id, label: text(`area.${chapter.id}` as CopyKey), ...chapter.map }))
  const bayMap = <BayMap points={points} active={active} selectOnArrow={pinned} onSelect={select} mapRef={map} variant="field" />
  const title = <h2 id="coast-route-title"><AccentText value={text('chapters.title')} word={text('chapters.accentWord')} /></h2>
  const facts = (id: AreaId) => {
    const list = areaStories[id].facts.slice(0, 3)
    return list.length > 0 && (
      <dl className="coast-route__facts" aria-label={text('discover.areaFacts')}>
        {list.map(fact => <div key={fact.id}><dt>{localize(fact.label, language)}</dt><dd>{localize(fact.value, language)}</dd></div>)}
      </dl>
    )
  }
  const action = (chapter: typeof chapters[number]) => (
    <Link className="coast-focus coast-route__action" to={chapter.discover}>
      {text(`chapters.${chapter.id}.action` as CopyKey)} <ArrowUpRight size={20} aria-hidden="true" />
    </Link>
  )
  const photo = (chapter: typeof chapters[number], sizes: string) => (
    <picture>
      {chapter.mobileImage && <source media="(max-width: 767px)" srcSet={chapter.mobileImage} width={chapter.mobileWidth} height={chapter.mobileHeight} />}
      <img
        src={chapter.image}
        srcSet={chapter.smallImage ? `${chapter.smallImage} 700w, ${chapter.image} ${chapter.width}w` : undefined}
        sizes={chapter.smallImage ? sizes : undefined}
        width={chapter.width}
        height={chapter.height}
        alt={chapter.id === 'elenite' ? text('chapters.elenite.imageAlt') : ''}
        loading="lazy"
        decoding="async"
        style={{ objectPosition: chapter.position }}
      />
    </picture>
  )

  return (
    <section ref={root} className="coast-route" aria-labelledby="coast-route-title" data-mode={mode} data-light={chapters[active].light} data-no-translate>
      {pinned ? (
        // Desktop: the map is the ground of the stage; one photograph silhouette; the area name
        // crosses its dissolving edge; text, facts and action hang from the name as one group.
        <div ref={track} className="coast-route__track">
          <div ref={stage} className="coast-route__stage">
            <div className="coast-route__map">{bayMap}</div>
            <header className="coast-route__title">
              <p className="home-eyebrow">{text('journey.coast')}</p>
              {title}
            </header>
            <div className="coast-route__legend">
              <LegendCompass />
              <p>{text('chapters.intro')}</p>
            </div>
            <div className="coast-route__photo" aria-hidden={chapters[active].id !== 'elenite' ? true : undefined}>
              <div className="coast-route__photos">
                {chapters.map((chapter, index) => <div key={chapter.id} className="coast-route__frame" data-i={index}>{photo(chapter, '(min-width: 1024px) 50vw, 100vw')}</div>)}
              </div>
            </div>
            <div className="coast-route__story">
              <div className="coast-route__names">
                {chapters.map((chapter, index) => (
                  <div key={chapter.id} className="coast-route__name" data-i={index} inert={index !== active}>
                    <h3 id={`coast-route-${chapter.id}`}>{text(`area.${chapter.id}` as CopyKey)}</h3>
                  </div>
                ))}
              </div>
              <div className="coast-route__groups">
                {chapters.map((chapter, index) => (
                  <div key={chapter.id} className="coast-route__group" data-i={index} inert={index !== active} aria-labelledby={`coast-route-${chapter.id}`} role="group">
                    <p>{localize(areaStories[chapter.id].chapter, language)}</p>
                    {facts(chapter.id)}
                    {action(chapter)}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      ) : (
        // Mobile, tablet and the static fallback: one overview map, then four chapters that each
        // start with their photograph. No mini-maps, numerals or repeated map headers.
        <div className="coast-route__flow">
          <div className="coast-container coast-route__overview">
            <p className="home-eyebrow">{text('journey.coast')}</p>
            {title}
            <div className="coast-route__map">{bayMap}</div>
            <div className="coast-route__legend">
              <LegendCompass />
              <p>{text('chapters.intro')}</p>
            </div>
          </div>
          {chapters.map(chapter => (
            <article key={chapter.id} className="coast-route__chapter" data-chapter data-light={chapter.light} aria-labelledby={`coast-route-${chapter.id}`}>
              <div className="coast-route__chapter-photo">{photo(chapter, '(min-width: 768px) 92vw, 100vw')}</div>
              <div className="coast-container coast-route__chapter-text">
                <div className="coast-route__chapter-head">
                  {glyph}
                  <div className="coast-route__chapter-name"><h3 id={`coast-route-${chapter.id}`} tabIndex={-1} data-chapter-heading>{text(`area.${chapter.id}` as CopyKey)}</h3></div>
                </div>
                <div className="coast-route__chapter-body">
                  <p>{localize(areaStories[chapter.id].chapter, language)}</p>
                  {facts(chapter.id)}
                  {action(chapter)}
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  )
}
