import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { Link, useSearchParams } from 'react-router-dom'
import { useCopy } from '../i18n/useCopy'
import { useLanguage } from '../i18n/useLanguage'
import { areaIds, localize, planForRhythm, planRhythms, planStops, readPlanRhythm } from '../lib/guideContent'
import type { CopyKey } from '../i18n/copy'
import type { SavedStop } from '../types'
import { rhythmMedia } from './guideMedia'
import './GuidePages.css'

type Props = {
  selectedStops: SavedStop[]
  onRemoveStop: (id: string) => void
}

export function PlanPage({ selectedStops, onRemoveStop }: Props) {
  const [searchParams] = useSearchParams()
  const { language, t } = useLanguage()
  const text = useCopy()
  const reducedMotion = useReducedMotion()
  const rhythm = readPlanRhythm(searchParams.get('rhythm'))
  const plan = planForRhythm(rhythm)
  const image = rhythmMedia[rhythm]

  return (
    <div className="guide-page guide-page--plan" data-page-path="/plan" data-no-translate>
      <header className="guide-page__intro">
        <div className="coast-container guide-page__intro-layout">
          <div>
            <p className="guide-page__eyebrow">{text('plan.eyebrow')}</p>
            <h1>{text('plan.title')}</h1>
            <p>{text('plan.intro')}</p>
          </div>
        </div>
      </header>
      <div className="coast-container guide-page__body">
        <p className="guide-page__label">{text('plan.rhythmLabel')}</p>
        <nav id="rhythm" tabIndex={-1} className="guide-page__tabs guide-page__tabs--rhythm" aria-label={text('plan.rhythmLabel')}>
          {planRhythms.map((choice, index) => (
            <Link key={choice} className="guide-page__tab" to={`/plan?rhythm=${choice}`} aria-current={choice === rhythm ? 'page' : undefined}>
              <span className="guide-page__tab-index" aria-hidden="true">{String(index + 1).padStart(2, '0')}</span>
              {text(`plan.${choice}` as CopyKey)}
            </Link>
          ))}
        </nav>
        <section id="routes" tabIndex={-1} className="guide-itinerary" aria-labelledby="plan-example-title">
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
            <p className="guide-page__label">{text('plan.example')}</p>
            <h2 id="plan-example-title">{language === 'bg' ? plan.bgTitle : plan.route.title}</h2>
            <p className="guide-itinerary__summary">{localize(plan.summary, language)}</p>
            <h3>{text('plan.exampleStops')}</h3>
            <motion.ol
              key={rhythm}
              className="guide-route-list"
              initial={reducedMotion ? false : 'hidden'}
              animate="visible"
              variants={{ visible: { transition: { staggerChildren: reducedMotion ? 0 : 0.04 } } }}
            >
              {planStops(plan, language).map((stop, index) => (
                <motion.li key={`${plan.route.id}-${index}`} variants={{
                  hidden: { opacity: reducedMotion ? 1 : 0, y: reducedMotion ? 0 : 8 },
                  visible: { opacity: 1, y: 0, transition: { duration: reducedMotion ? 0 : 0.28 } },
                }}>
                  <span>{String(index + 1).padStart(2, '0')}</span>{stop}
                </motion.li>
              ))}
            </motion.ol>
            <p className="guide-itinerary__return"><strong>{text('plan.return')}:</strong> {localize(plan.returnNote, language)}</p>
          </div>
        </section>

        <section className="guide-page__section guide-saved" aria-labelledby="plan-saved-title">
          <div className="guide-saved__heading">
            <h2 id="plan-saved-title">{text('plan.savedTitle')}</h2>
            <p className="guide-saved__count"><span className="sr-only">{text('discover.savedCount')}: {selectedStops.length} {text('plan.ofFour')}</span><span aria-hidden="true">{selectedStops.length}<small>/4</small></span></p>
          </div>
          <p className="guide-page__section-intro">{text('plan.savedIntro')}</p>
          {selectedStops.length === 4 && <p className="guide-page__notice">{text('plan.limit')}</p>}
          {selectedStops.length ? (
            <ol className="guide-saved-list">
              {selectedStops.map((stop) => {
                const name = language === 'bg' ? stop.bgName ?? t(stop.name) : stop.name
                return <li key={stop.id}><span>{name}</span><button type="button" className="guide-page__button guide-page__button--quiet" onClick={() => onRemoveStop(stop.id)} aria-label={`${text('plan.remove')} ${name}`}>{text('plan.remove')}</button></li>
              })}
            </ol>
          ) : <p className="guide-saved__empty">{text('plan.empty')}</p>}
          <Link className="guide-page__link" to="/discover?view=places">{text('plan.findPlaces')}</Link>
        </section>

        <section id="map" tabIndex={-1} className="guide-page__section guide-map-note" aria-labelledby="plan-diagram-title">
          <div>
            <h2 id="plan-diagram-title">{text('plan.diagramTitle')}</h2>
            <p>{text('plan.diagramNote')}</p>
          </div>
          <ul className="guide-map-note__areas">{areaIds.map((id) => <li key={id}><Link to={`/discover?view=areas&area=${id}`}>{text(`area.${id}` as CopyKey)}</Link></li>)}</ul>
          <p className="guide-map-note__caution">{text('plan.mapsUnavailable')}</p>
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
