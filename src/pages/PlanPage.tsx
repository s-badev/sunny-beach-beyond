import { Link, useSearchParams } from 'react-router-dom'
import { CoastMark } from '../components/ui/CoastMark'
import { useCopy } from '../i18n/useCopy'
import { useLanguage } from '../i18n/useLanguage'
import { areaIds, localize, planForRhythm, planRhythms, planStops, readPlanRhythm } from '../lib/guideContent'
import type { CopyKey } from '../i18n/copy'
import type { SavedStop } from '../types'
import './GuidePages.css'

type Props = {
  selectedStops: SavedStop[]
  onRemoveStop: (id: string) => void
}

export function PlanPage({ selectedStops, onRemoveStop }: Props) {
  const [searchParams] = useSearchParams()
  const { language, t } = useLanguage()
  const text = useCopy()
  const rhythm = readPlanRhythm(searchParams.get('rhythm'))
  const plan = planForRhythm(rhythm)

  return (
    <div className="guide-page guide-page--plan" data-page-path="/plan" data-no-translate>
      <header className="guide-page__intro">
        <div className="coast-container guide-page__intro-layout">
          <div><p className="guide-page__eyebrow">{text('plan.eyebrow')}</p>
          <h1>{text('plan.title')}</h1>
          <p>{text('plan.intro')}</p></div>
          <CoastMark kind={rhythm} className="guide-page__compass" />
        </div>
      </header>
      <div className="coast-container guide-page__body">
        <p className="guide-page__label">{text('plan.rhythmLabel')}</p>
        <nav id="rhythm" tabIndex={-1} className="guide-page__tabs" aria-label={text('plan.rhythmLabel')}>
          {planRhythms.map((choice) => (
            <Link key={choice} className="guide-page__tab" to={`/plan?rhythm=${choice}`} aria-current={choice === rhythm ? 'page' : undefined}>
              <CoastMark kind={choice} />{text(`plan.${choice}` as CopyKey)}
            </Link>
          ))}
        </nav>
        <section id="routes" tabIndex={-1} className="guide-panel guide-page__example" aria-labelledby="plan-example-title">
          <div className="guide-example__summary"><p className="guide-page__label">{text('plan.example')}</p>
          <h2 id="plan-example-title">{language === 'bg' ? plan.bgTitle : plan.route.title}</h2>
          <p>{localize(plan.summary, language)}</p></div>
          <div className="guide-example__stops"><h3>{text('plan.exampleStops')}</h3>
          <ol className="guide-route-list">
            {planStops(plan, language).map((stop, index) => <li key={`${plan.route.id}-${index}`}><span>{String(index + 1).padStart(2, '0')}</span>{stop}</li>)}
          </ol></div>
          <div className="guide-page__notice"><strong>{text('plan.return')}:</strong> {localize(plan.returnNote, language)}</div>
        </section>

        <section className="guide-page__section guide-saved" aria-labelledby="plan-saved-title">
          <div className="guide-saved__heading"><h2 id="plan-saved-title">{text('plan.savedTitle')}</h2><p className="guide-saved__count"><span className="sr-only">{text('discover.savedCount')}: {selectedStops.length} {text('plan.ofFour')}</span><span aria-hidden="true">{selectedStops.length}<small>/4</small></span></p></div>
          <p className="guide-page__section-intro">{text('plan.savedIntro')}</p>
          {selectedStops.length === 4 && <p className="guide-page__notice">{text('plan.limit')}</p>}
          {selectedStops.length ? (
            <ol className="guide-saved-list">
              {selectedStops.map((stop) => {
                const name = language === 'bg' ? stop.bgName ?? t(stop.name) : stop.name
                return <li key={stop.id}><span>{name}</span><button type="button" className="guide-page__button guide-page__button--quiet" onClick={() => onRemoveStop(stop.id)} aria-label={`${text('plan.remove')} ${name}`}>{text('plan.remove')}</button></li>
              })}
            </ol>
          ) : <p className="guide-page__notice">{text('plan.empty')}</p>}
          <div className="guide-card__actions"><Link className="guide-page__link" to="/discover?view=places">{text('plan.findPlaces')}</Link></div>
        </section>

        <section id="map" tabIndex={-1} className="guide-page__section guide-map-note" aria-labelledby="plan-diagram-title">
          <h2 id="plan-diagram-title">{text('plan.diagramTitle')}</h2>
          <p>{text('plan.diagramNote')}</p>
          <ul className="guide-map-note__areas">{areaIds.map((id) => <li key={id}><Link to={`/discover?view=areas&area=${id}`}>{text(`area.${id}` as CopyKey)}</Link></li>)}</ul>
          <p>{text('plan.mapsUnavailable')}</p>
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
