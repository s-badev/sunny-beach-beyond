import { AnimatePresence, motion } from 'framer-motion'
import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { ChevronRight } from 'lucide-react'
import { DiscoverDetailDialog } from '../components/ui/DiscoverDetailDialog'
import { isSessionDialogEntry, markDialogEntry } from '../lib/navigationContext'
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import { BackLink } from '../components/navigation/BackLink'
import { PlanPlaceDetailDialog } from '../components/sections/PlanPlaceDetailDialog'
import { isPlaceType } from '../data/planPlaceDetails'
import type { PlaceType } from '../data/placeTypes'
import { PlanVenues } from '../components/sections/PlanVenues'
import { AccentText } from '../components/ui/AccentText'
import { useMotionPreference } from '../components/ui/useMotionPreference'
import { areaStories } from '../data/areaStories'
import { planVenues } from '../data/planVenues'
import { useCopy } from '../i18n/useCopy'
import { useLanguage } from '../i18n/useLanguage'
import { areaIds, localize, planForRhythm, planRhythms, planStopEntries, discoverEntries, readPlanRhythm } from '../lib/guideContent'
import type { PlanRhythm } from '../lib/guideContent'
import type { CopyKey } from '../i18n/copy'
import { areaMedia, planHero, rhythmMedia } from './guideMedia'
import './GuidePages.css'

const photoSizes = '(min-width: 1024px) max(48vw, 990px), max(100vw, 460px)'

export function PlanPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const navigate = useNavigate()
  const trigger = useRef<HTMLElement | null>(null)
  const photoOriginRef = useRef(null)
  const location = useLocation()
  const { language } = useLanguage()
  const text = useCopy()
  const reducedMotion = useMotionPreference()
  const rhythm = readPlanRhythm(searchParams.get('rhythm'))
  const plan = planForRhythm(rhythm)
  const stopId = searchParams.get('stop')
  const activeEntry = plan.stops.some(stop => stop.entryId === stopId)
    ? [...planStopEntries, ...discoverEntries].find(entry => entry.id === stopId) ?? null
    : null
  const placeId = searchParams.get('place')
  const activePlace = !activeEntry && isPlaceType(placeId) ? placeId : null
  const placeTrigger = useRef<HTMLElement | null>(null)
  const base = '/plan?rhythm=' + rhythm
  function openPlace(place: PlaceType, button: HTMLButtonElement) {
    placeTrigger.current = button
    setSearchParams({ rhythm, place }, {
      state: { ...location.state, ...markDialogEntry(base, 'place:' + place) },
    })
  }
  function closePlace() {
    if (isSessionDialogEntry(location.state, base, placeId ? 'place:' + placeId : null)) {
      navigate(-1)
      return
    }
    const next = new URLSearchParams(searchParams)
    next.delete('place')
    setSearchParams(next, { replace: true, state: location.state })
  }
  function openStop(entryId: string, button: HTMLButtonElement) {
    trigger.current = button
    setSearchParams({ rhythm, stop: entryId }, {
      state: { ...location.state, ...markDialogEntry(base, entryId) },
    })
  }
  function closeStop() {
    if (isSessionDialogEntry(location.state, base, stopId)) {
      navigate(-1)
      return
    }
    const next = new URLSearchParams(searchParams)
    next.delete('stop')
    setSearchParams(next, { replace: true, state: location.state })
  }

  const image = rhythmMedia[rhythm]
  const venues = planVenues[rhythm]
  const rootRef = useRef<HTMLDivElement>(null)
  const routeFrameRef = useRef<HTMLDivElement>(null)
  const previousSelection = useRef({ rhythm, language })
  const [photoRhythm, setPhotoRhythm] = useState<PlanRhythm | null>(rhythm)
  const [photoEpoch, setPhotoEpoch] = useState(0)
  const shownPhoto = photoRhythm === null ? null : rhythmMedia[photoRhythm]

  // The URL and all text update at once. Only the decorative image waits for decoding.
  useEffect(() => {
    let active = true
    let request = 0
    const load = () => {
      const ticket = ++request
      const candidate = new Image()
      candidate.sizes = photoSizes
      candidate.srcset = `${image.small} ${image.smallWidth}w, ${image.large} ${image.width}w`
      const ready = () => { if (active && ticket === request) setPhotoRhythm(rhythm) }
      const failed = () => { if (active && ticket === request) setPhotoRhythm(null) }
      if (typeof candidate.decode !== 'function') {
        candidate.onload = ready
        candidate.onerror = failed
      }
      candidate.src = image.large
      if (typeof candidate.decode === 'function') candidate.decode().then(ready, failed)
    }
    load()
    return () => { active = false; request += 1 }
  }, [rhythm, image, language, reducedMotion, photoEpoch])

  // A rhythm change starts one scoped entrance. Language, preference and resize
  // changes remove it, leaving the current text and list at their resting styles.
  useLayoutEffect(() => {
    const root = rootRef.current
    root?.removeAttribute('data-plan-animating')
    const changed = previousSelection.current.rhythm !== rhythm
    previousSelection.current = { rhythm, language }
    if (!changed || reducedMotion || !root) return
    root.setAttribute('data-plan-animating', '')
    const timeout = window.setTimeout(() => root.removeAttribute('data-plan-animating'), 780)
    return () => {
      window.clearTimeout(timeout)
      root.removeAttribute('data-plan-animating')
    }
  }, [rhythm, language, reducedMotion])

  // The connector's endpoints follow the actual first and last markers, even
  // when translated stop text wraps or the available width changes.
  useLayoutEffect(() => {
    const frame = routeFrameRef.current
    if (!frame) return
    const markers = frame.querySelectorAll<HTMLElement>('.guide-route-list__index')
    const measure = () => {
      if (markers.length < 2) return
      // offset geometry excludes the stop's temporary translateY entrance.
      const center = (marker: HTMLElement) => {
        let left = marker.offsetWidth / 2
        let top = marker.offsetHeight / 2
        let node: HTMLElement | null = marker
        while (node && node !== frame) {
          left += node.offsetLeft
          top += node.offsetTop
          node = node.offsetParent as HTMLElement | null
        }
        return { left, top }
      }
      const first = center(markers[0])
      const last = center(markers[markers.length - 1])
      frame.style.setProperty('--route-line-left', `${first.left}px`)
      frame.style.setProperty('--route-line-top', `${first.top}px`)
      frame.style.setProperty('--route-line-height', `${Math.max(0, last.top - first.top)}px`)
      frame.setAttribute('data-line-ready', 'true')
    }
    measure()
    const observer = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(measure)
    observer?.observe(frame)
    markers.forEach(marker => observer?.observe(marker))
    window.addEventListener('resize', measure)
    return () => { observer?.disconnect(); window.removeEventListener('resize', measure) }
  }, [rhythm, language])

  // Crossing the mobile/desktop or short-window boundary cancels an in-flight
  // visual and restarts responsive image selection at the new size.
  useEffect(() => {
    const mobile = window.matchMedia('(max-width: 1023px)')
    const short = window.matchMedia('(max-height: 680px)')
    const cancel = () => {
      rootRef.current?.removeAttribute('data-plan-animating')
      setPhotoEpoch(epoch => epoch + 1)
    }
    mobile.addEventListener('change', cancel)
    short.addEventListener('change', cancel)
    return () => {
      mobile.removeEventListener('change', cancel)
      short.removeEventListener('change', cancel)
    }
  }, [])

  return (
    <div ref={rootRef} className="guide-page guide-page--plan" data-page-path="/plan" data-no-translate>
      <header className="page-hero page-hero--plan">
        <div className="page-hero__media">
          <img
            src={planHero.small}
            srcSet={planHero.srcSet}
            sizes="(max-width: 767px) 150vw, 104vw"
            width={planHero.width}
            height={planHero.height}
            alt={planHero.alt[language]}
            loading="eager"
            fetchPriority="high"
          />
        </div>
        <div className="page-hero__shade" aria-hidden="true" />
        <div className="coast-container page-hero__grid">
          <BackLink variant="hero" />
          <div className="page-hero__text">
            <p className="page-hero__eyebrow">{text('plan.eyebrow')}</p>
            <h1 key={text('plan.title')} className="motion-rise" style={{ animationDelay: '70ms' }}><AccentText value={text('plan.title')} word={text('plan.accentWord')} tone="dark" /></h1>
            <p className="page-hero__lead">{text('plan.intro')}</p>
          </div>
        </div>
      </header>
      <div className="coast-container guide-page__body">
        <section className="guide-itinerary" data-rhythm={rhythm} aria-labelledby="plan-example-title">
          <div className="guide-itinerary__photo">
            <AnimatePresence key={`${language}-${reducedMotion}-${photoEpoch}`} initial={false} mode="sync">
              {shownPhoto && <motion.img
                key={photoRhythm}
                src={shownPhoto.large}
                srcSet={`${shownPhoto.small} ${shownPhoto.smallWidth}w, ${shownPhoto.large} ${shownPhoto.width}w`}
                sizes={photoSizes}
                width={shownPhoto.width}
                height={shownPhoto.height}
                loading="eager"
                alt=""
                onError={() => { if (photoRhythm === rhythm) setPhotoRhythm(null) }}
                initial={reducedMotion ? false : { opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: reducedMotion ? 0 : 0.42, ease: 'easeOut' }}
              />}
            </AnimatePresence>
            <div key={rhythm} className="guide-itinerary__caption">
              <p className="guide-page__label">{text('plan.example')}</p>
              <h2 id="plan-example-title">{language === 'bg' ? plan.bgTitle : plan.route.title}</h2>
            </div>
          </div>
          <div className="guide-itinerary__content">
            <p className="guide-page__label">{text('plan.rhythmLabel')}</p>
            <nav id="rhythm" tabIndex={-1} role="tablist" className="guide-page__tabs guide-page__tabs--rhythm" aria-label={text('plan.rhythmLabel')}>
              {planRhythms.map((choice, index) => (
                <Link key={choice} id={`plan-rhythm-${choice}`} role="tab" aria-selected={choice === rhythm} aria-controls="routes"
                  tabIndex={choice === rhythm ? 0 : -1} className="choice-chip choice-chip--dark" to={`/plan?rhythm=${choice}`} replace state={location.state} aria-current={choice === rhythm ? 'page' : undefined}
                  onKeyDown={event => {
                    const step = event.key === 'ArrowRight' || event.key === 'ArrowDown' ? 1 : event.key === 'ArrowLeft' || event.key === 'ArrowUp' ? -1 : 0
                    const next = event.key === 'Home' ? 0 : event.key === 'End' ? planRhythms.length - 1 : step ? (index + step + planRhythms.length) % planRhythms.length : null
                    if (next === null) return
                    event.preventDefault()
                    const tab = document.getElementById(`plan-rhythm-${planRhythms[next]}`)
                    tab?.focus(); tab?.click()
                  }}>
                  {text(`plan.${choice}` as CopyKey)}
                  {choice === rhythm && <motion.span className="guide-page__tab-indicator" layoutId="plan-rhythm-indicator"
                    aria-hidden="true" initial={false}
                    transition={{ duration: reducedMotion ? 0 : 0.22, ease: 'easeOut' }} />}
                </Link>
              ))}
            </nav>
            <section id="routes" tabIndex={-1} role="tabpanel" className="guide-itinerary__panel" aria-labelledby={`plan-rhythm-${rhythm}`}>
              <div key={rhythm} className="guide-itinerary__route-content">
                <p className="guide-itinerary__summary">{localize(plan.summary, language)}</p>
                <h3>{text('plan.exampleStops')}</h3>
                <div ref={routeFrameRef} className="guide-route-list__frame">
                  <span className="guide-route-list__line" aria-hidden="true" />
                  <ol className="guide-route-list">
                    {plan.stops.map((stop, index) => (
                      <li key={stop.id} style={{ animationDelay: `${120 + index * 70}ms` }}>
                        <button type="button" className="guide-route-list__stop" id={`guide-trigger-${stop.entryId}`}
                          aria-haspopup="dialog" aria-label={`${text('discover.details')}: ${stop.label[language]}`}
                          onClick={event => openStop(stop.entryId, event.currentTarget)}>
                          <span className="guide-route-list__index">{String(index + 1).padStart(2, '0')}</span>
                          {stop.label[language]}
                          <ChevronRight size={18} aria-hidden="true" />
                        </button>
                      </li>
                    ))}
                  </ol>
                </div>
              </div>
              {/* Legacy /notes and direct #tips links land on this existing return guidance. */}
              <p id="tips" tabIndex={-1} className="guide-itinerary__return"><strong>{text('plan.return')}:</strong> {localize(plan.returnNote, language)}</p>
            </section>
          </div>
        </section>

        <PlanVenues rhythm={rhythm} venues={venues} activePlace={activePlace} onOpen={openPlace} />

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
      </div>
      {activePlace && <PlanPlaceDetailDialog key={activePlace} place={activePlace} onClose={closePlace} trigger={placeTrigger} />}
      <DiscoverDetailDialog entry={activeEntry} view="plan" onClose={closeStop} trigger={trigger} photoOriginRef={photoOriginRef} />
    </div>
  )
}
