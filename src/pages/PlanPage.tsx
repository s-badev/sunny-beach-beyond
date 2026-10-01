import { AnimatePresence, motion, useAnimate, useReducedMotion } from 'framer-motion'
import { useEffect, useRef } from 'react'
import { Link, useLocation, useSearchParams } from 'react-router-dom'
import { BackLink } from '../components/navigation/BackLink'
import { AccentText } from '../components/ui/AccentText'
import { areaStories } from '../data/areaStories'
import { planVenues } from '../data/planVenues'
import { useCopy } from '../i18n/useCopy'
import { useLanguage } from '../i18n/useLanguage'
import { areaIds, localize, planForRhythm, planRhythms, planStops, readPlanRhythm } from '../lib/guideContent'
import type { CopyKey } from '../i18n/copy'
import { areaMedia, rhythmMedia } from './guideMedia'
import './GuidePages.css'

export function PlanPage() {
  const [searchParams] = useSearchParams()
  const location = useLocation()
  const { language } = useLanguage()
  const text = useCopy()
  const reducedMotion = useReducedMotion()
  const rhythm = readPlanRhythm(searchParams.get('rhythm'))
  const plan = planForRhythm(rhythm)
  const image = rhythmMedia[rhythm]
  const venues = planVenues[rhythm]
  const [scope, animate] = useAnimate()
  const shownRhythm = useRef(rhythm)

  // RouteTransition's AnimatePresence blocks `initial` for remounted descendants, so rhythm changes are
  // animated from keyframes here. Content never drops below 0.72 opacity; the venues follow the itinerary.
  useEffect(() => {
    if (shownRhythm.current === rhythm) return
    shownRhythm.current = rhythm
    if (reducedMotion) return
    const enter = { opacity: [0.72, 1], y: [8, 0] }
    const itinerary = animate('.guide-itinerary__content > div', enter, { duration: 0.4, ease: 'easeOut' })
    const venueList = animate('.guide-venues__list', enter, { duration: 0.4, delay: 0.08, ease: 'easeOut' })
    // A newer rhythm (or a switch to reduced motion) jumps these to their final state first.
    return () => { itinerary.complete(); venueList.complete() }
  }, [rhythm, reducedMotion, animate])

  return (
    <div ref={scope} className="guide-page guide-page--plan" data-page-path="/plan" data-no-translate>
      <BackLink />
      <header className="guide-page__intro">
        <div className="coast-container guide-page__intro-layout">
          <div>
            <p className="guide-page__eyebrow">{text('plan.eyebrow')}</p>
            <h1 key={text('plan.title')} className="motion-rise" style={{ animationDelay: '70ms' }}><AccentText value={text('plan.title')} word={text('plan.accentWord')} /></h1>
            <p>{text('plan.intro')}</p>
          </div>
        </div>
      </header>
      <div className="coast-container guide-page__body">
        <p className="guide-page__label">{text('plan.rhythmLabel')}</p>
        <nav id="rhythm" tabIndex={-1} role="tablist" className="guide-page__tabs guide-page__tabs--rhythm" aria-label={text('plan.rhythmLabel')}>
          {planRhythms.map((choice, index) => (
            <Link key={choice} id={`plan-rhythm-${choice}`} role="tab" aria-selected={choice === rhythm} aria-controls="routes"
              tabIndex={choice === rhythm ? 0 : -1} className="guide-page__tab" to={`/plan?rhythm=${choice}`} replace state={location.state} aria-current={choice === rhythm ? 'page' : undefined}
              onKeyDown={event => {
                const step = event.key === 'ArrowRight' || event.key === 'ArrowDown' ? 1 : event.key === 'ArrowLeft' || event.key === 'ArrowUp' ? -1 : 0
                const next = event.key === 'Home' ? 0 : event.key === 'End' ? planRhythms.length - 1 : step ? (index + step + planRhythms.length) % planRhythms.length : null
                if (next === null) return
                event.preventDefault()
                const tab = document.getElementById(`plan-rhythm-${planRhythms[next]}`)
                tab?.focus(); tab?.click()
              }}>
              {text(`plan.${choice}` as CopyKey)}
            </Link>
          ))}
        </nav>
        <section id="routes" tabIndex={-1} role="tabpanel" className="guide-itinerary" aria-labelledby={`plan-rhythm-${rhythm}`}>
          <div className="guide-itinerary__photo" aria-hidden="true">
            <AnimatePresence initial={false}>
              <motion.img
                key={rhythm}
                src={image.large}
                srcSet={`${image.small} ${image.smallWidth}w, ${image.large} ${image.width}w`}
                sizes="(min-width: 900px) 48vw, calc(100vw - 40px)"
                width={image.width}
                height={image.height}
                loading="eager"
                alt=""
                initial={reducedMotion ? false : { opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: reducedMotion ? 0 : 0.4, ease: 'easeOut' }}
              />
            </AnimatePresence>
          </div>
          <div className="guide-itinerary__content">
            <div>
              <p className="guide-page__label">{text('plan.example')}</p>
              <h2 id="plan-example-title">{language === 'bg' ? plan.bgTitle : plan.route.title}</h2>
              <p className="guide-itinerary__summary">{localize(plan.summary, language)}</p>
              <h3>{text('plan.exampleStops')}</h3>
              <ol className="guide-route-list">
                {planStops(plan, language).map((stop, index) => (
                  <li key={`${plan.route.id}-${index}`}>
                    <span>{String(index + 1).padStart(2, '0')}</span>{stop}
                  </li>
                ))}
              </ol>
              <p className="guide-itinerary__return"><strong>{text('plan.return')}:</strong> {localize(plan.returnNote, language)}</p>
            </div>
          </div>
        </section>

        {venues.length > 0 && (
          <section className="guide-page__section guide-venues" aria-labelledby="plan-venues-title" data-no-translate>
            <h2 id="plan-venues-title">{text('plan.venuesTitle')}</h2>
            <ul className="guide-venues__list" data-rhythm={rhythm} data-count={venues.length}>
              {venues.map(venue => {
                const area = localize(venue.area, language)
                return (
                  <li className="guide-venues__item" key={venue.name}>
                    <div className="guide-venues__identity">
                      <h3>{venue.name}</h3>
                      <p className="guide-venues__area" lang={venue.address && language !== 'bg' ? 'bg' : undefined}>{venue.address ?? area}</p>
                    </div>
                    <p className="guide-venues__description">{localize(venue.description, language)}</p>
                    <a className="guide-venues__maps" href={venue.mapsUrl} data-maps-kind={venue.mapsKind}
                      aria-label={`${text('plan.openMaps')} — ${text('plan.mapsSearch')}: ${venue.name}, ${area}`}>
                      {text('plan.openMaps')} <span aria-hidden="true">{'↗'}</span>
                    </a>
                  </li>
                )
              })}
            </ul>
            <p className="guide-venues__note">{text('plan.venuesNote')}</p>
          </section>
        )}

        <section id="map" tabIndex={-1} className="guide-page__section guide-coast-links" aria-labelledby="plan-coast-title">
          <div className="guide-coast-links__heading">
            <h2 id="plan-coast-title">{text('plan.coastTitle')}</h2>
            <p>{text('plan.coastIntro')}</p>
          </div>
          <ul className="guide-coast-links__grid">
            {areaIds.map((id) => {
              const media = areaMedia[id]
              return <li key={id}>
                <Link className="guide-coast-links__link" to={`/discover?view=areas&area=${id}`}>
                  <img src={media.small} srcSet={`${media.small} ${media.smallWidth}w, ${media.large} ${media.width}w`}
                    sizes="(min-width: 900px) 180px, (min-width: 768px) 28vw, 100px"
                    width={media.width} height={media.height} loading="lazy" alt="" />
                  <span className="guide-coast-links__text">
                    <strong><span className="sr-only">{text('plan.openArea')}: </span>{text(`area.${id}` as CopyKey)}</strong>
                    <span>{localize(areaStories[id].summary, language)}</span>
                  </span>
                  <span className="guide-coast-links__arrow" aria-hidden="true">{'\u2197'}</span>
                </Link>
              </li>
            })}
          </ul>
        </section>
        <section id="tips" tabIndex={-1} className="guide-page__section guide-practical" aria-labelledby="plan-tips-title">
          <h2 id="plan-tips-title">{text('plan.tipsTitle')}</h2>
          <ul className="guide-tips">
            <li>{text('plan.tipReturn')}</li>
            <li>{text('plan.tipBeach')}</li>
            <li>{text('plan.tipPrices')}</li>
          </ul>
        </section>
      </div>
    </div>
  )
}
