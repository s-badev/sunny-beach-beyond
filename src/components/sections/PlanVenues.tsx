import { ArrowRight, Martini } from 'lucide-react'
import type { PlaceType } from '../../data/placeTypes'
import type { PlanCard } from '../../data/planVenues'
import { placeSummaryKey } from '../../data/planPlaceDetails'
import { useCopy } from '../../i18n/useCopy'
import type { PlanRhythm } from '../../lib/guideContent'
import { PlanPlacePhoto } from './PlanPlacePhoto'
import './PlanVenues.css'

type Props = {
  rhythm: PlanRhythm
  venues: readonly PlanCard[]
  activePlace: PlaceType | null
  onOpen: (place: PlaceType, button: HTMLButtonElement) => void
}

export function PlanVenues({ rhythm, venues, activePlace, onOpen }: Props) {
  const text = useCopy()
  if (venues.length === 0) return null

  return (
    <section className="guide-page__section guide-venues" data-rhythm={rhythm} aria-labelledby="plan-venues-title" data-no-translate>
      <p className="guide-venues__eyebrow"><Martini size={18} aria-hidden="true" />{text('plan.venuesEyebrow')}</p>
      <h2 id="plan-venues-title" tabIndex={-1}>{text('plan.venuesTitle')}</h2>
      <p className="guide-venues__note">{text('plan.placeCaption')}</p>
      <ul key={rhythm} className="guide-venues__list" data-count={venues.length}>
        {venues.map((venue, index) => {
          const title = text(`plan.place.${venue.place}.title`)
          const summaryId = `plan-place-summary-${venue.place}`
          return (
            <li className="guide-venues__item" key={venue.place} style={{ animationDelay: `${320 + index * 45}ms` }}>
              <article className="venue-card venue-card--place" data-has-image="true" data-place-type={venue.place}>
                <div className="venue-card__media">
                  <PlanPlacePhoto place={venue.place} sizes="(min-width: 1024px) 30vw, (min-width: 768px) 44vw, calc(100vw - 40px)" />
                </div>
                <div className="venue-card__body">
                  <h3><button type="button" className="venue-card__trigger" id={`plan-place-${venue.place}`}
                    aria-label={`${text('discover.details')}: ${title}`} aria-describedby={summaryId}
                    aria-haspopup="dialog" aria-expanded={activePlace === venue.place}
                    onClick={event => onOpen(venue.place, event.currentTarget)}>
                    {title}<ArrowRight className="venue-card__open" size={18} aria-hidden="true" />
                  </button></h3>
                  <p className="venue-card__summary" id={summaryId}>{text(placeSummaryKey(venue.place))}</p>
                </div>
              </article>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
