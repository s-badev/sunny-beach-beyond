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

type Light = 'day' | 'afternoon' | 'sunset' | 'dusk'

// Established chapter order. The light follows each photograph (E04, scene only).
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
  discover: string
  map: Pick<BayMapPoint, 'x' | 'y' | 'side'>
}[] = [
  { id: 'sunny-beach', light: 'day', image: dayImage, smallImage: daySmall, width: 1200, height: 900, discover: '/discover?view=areas&area=sunny-beach', map: { x: 203, y: 285, side: 'right' } },
  { id: 'nessebar', light: 'afternoon', image: nessebarImage, smallImage: nessebarSmall, width: 1500, height: 643, discover: '/discover?view=areas&area=nessebar', map: { x: 328, y: 512, side: 'below' } },
  { id: 'sveti-vlas', light: 'sunset', image: marinaImage, smallImage: marinaSmall, width: 1300, height: 732, discover: '/discover?view=areas&area=sveti-vlas', map: { x: 455, y: 124, side: 'above' } },
  { id: 'elenite', light: 'dusk', image: eleniteDesktop, mobileImage: eleniteMobile, width: 1200, height: 607, mobileWidth: 640, mobileHeight: 480, discover: '/discover?view=areas&area=elenite', map: { x: 742, y: 168, side: 'above' } },
]

const sizes = '(min-width: 1024px) 58vw, (min-width: 768px) 50vw, calc(100vw - 40px)'

export function CoastRoute() {
  const text = useCopy()
  const { language } = useLanguage()
  const [active, setActive] = useState(0)
  const root = useRef<HTMLElement>(null)
  const track = useRef<HTMLDivElement>(null)
  const stage = useRef<HTMLDivElement>(null)
  const map = useRef<HTMLDivElement>(null)
  const refs = useMemo(() => ({ root, track, stage, map }), [])
  const { mode, select } = useCoastRoute(refs, chapters.length, setActive)
  const pinned = mode === 'pinned'

  const points = chapters.map(chapter => ({ id: chapter.id, label: text(`area.${chapter.id}` as CopyKey), ...chapter.map }))

  return (
    <section ref={root} className="coast-route" aria-labelledby="coast-route-title" data-mode={mode} data-light={chapters[active].light} data-no-translate>
      <div ref={track} className="coast-route__track">
        <div ref={stage} className="coast-route__stage">
          <div className="coast-route__sun" aria-hidden="true" />
          <div className="coast-container coast-route__inner">
            <header className="coast-route__intro">
              <p className="home-eyebrow">{text('journey.coast')}</p>
              <h2 id="coast-route-title"><AccentText value={text('chapters.title')} word={text('chapters.accentWord')} /></h2>
              <p>{text('chapters.intro')}</p>
            </header>
            <div className="coast-route__map">
              <BayMap points={points} active={active} selectOnArrow={pinned} onSelect={select} mapRef={map} />
            </div>
            <div className="coast-route__panels">
              {chapters.map((chapter, index) => {
                const story = areaStories[chapter.id]
                const current = index === active
                const facts = story.facts.slice(0, 3)
                const alt = chapter.id === 'elenite' ? text('chapters.elenite.imageAlt') : ''
                return (
                  <article
                    key={chapter.id}
                    className="coast-route__panel"
                    data-area-panel
                    data-light={chapter.light}
                    data-active={current}
                    inert={pinned && !current}
                    aria-labelledby={`coast-route-${chapter.id}`}
                  >
                    <div className="coast-route__photo">
                      <picture>
                        {chapter.mobileImage && <source media="(max-width: 767px)" srcSet={chapter.mobileImage} width={chapter.mobileWidth} height={chapter.mobileHeight} />}
                        <img
                          src={chapter.image}
                          srcSet={chapter.smallImage ? `${chapter.smallImage} 700w, ${chapter.image} ${chapter.width}w` : undefined}
                          sizes={chapter.smallImage ? sizes : undefined}
                          width={chapter.width}
                          height={chapter.height}
                          alt={alt}
                          loading="lazy"
                          decoding="async"
                          className={chapter.id === 'elenite' ? 'coast-route__elenite-image' : undefined}
                        />
                      </picture>
                      <h3 id={`coast-route-${chapter.id}`} tabIndex={-1} data-panel-heading>{text(`area.${chapter.id}` as CopyKey)}</h3>
                    </div>
                    <div className="coast-route__body">
                      <p>{localize(story.chapter, language)}</p>
                      <div className="coast-route__meta">
                        {facts.length > 0 && (
                          <dl className="coast-route__facts" aria-label={text('discover.areaFacts')}>
                            {facts.map(fact => (
                              <div key={fact.id}>
                                <dt>{localize(fact.label, language)}</dt>
                                <dd>{localize(fact.value, language)}</dd>
                              </div>
                            ))}
                          </dl>
                        )}
                        <Link className="coast-focus coast-route__action" to={chapter.discover}>
                          {text(`chapters.${chapter.id}.action` as CopyKey)} <ArrowUpRight size={20} aria-hidden="true" />
                        </Link>
                      </div>
                    </div>
                  </article>
                )
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
