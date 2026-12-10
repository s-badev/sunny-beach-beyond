import { Image as ImageIcon, Martini } from 'lucide-react'
import { placeTypeImages, type PlaceType } from '../../data/placeTypes'
import type { PlanCard } from '../../data/planVenues'
import type { CopyKey } from '../../i18n/copy'
import { useCopy } from '../../i18n/useCopy'
import type { PlanRhythm } from '../../lib/guideContent'
import './PlanVenues.css'

const placeSummaryKey: Partial<Record<PlaceType, CopyKey>> = {
  'beach-club-pool': 'plan.place.beach-club-pool.summary',
  'nessebar-courtyard': 'plan.place.nessebar-courtyard.summary',
  'fish-harbor': 'plan.place.fish-harbor.summary',
  'night-beach-bar': 'plan.place.night-beach-bar.summary',
}

export function PlanVenues({ rhythm, venues }: { rhythm: PlanRhythm; venues: readonly PlanCard[] }) {
  const text = useCopy()
  if (venues.length === 0) return null

  return (
    <section className="guide-page__section guide-venues" data-rhythm={rhythm} aria-labelledby="plan-venues-title" data-no-translate>
      <p className="guide-venues__eyebrow"><Martini size={18} aria-hidden="true" />{text('plan.venuesEyebrow')}</p>
      <h2 id="plan-venues-title">{text('plan.venuesTitle')}</h2>
      {/* Keyed by rhythm so only the latest selection's cards exist. */}
      <ul key={rhythm} className="guide-venues__list" data-count={venues.length}>
        {venues.map((venue, index) => {
          const delay = { animationDelay: `${320 + index * 45}ms` }
          const summaryKey = placeSummaryKey[venue.place]
          return (
            <li className="guide-venues__item" key={venue.place} style={delay}>
              <article className="venue-card venue-card--place" data-has-image="true">
                <div className="venue-card__media">
                  <span className="media-slot"><img src={placeTypeImages[venue.place]} width={1200} height={800} alt={text(`plan.place.${venue.place}.alt`)} loading="lazy" decoding="async" /></span>
                </div>
                <div className="venue-card__body">
                  <p className="venue-card__type"><ImageIcon size={14} aria-hidden="true" />{text('plan.placeBadge')}</p>
                  <h3>{text(`plan.place.${venue.place}.title`)}</h3>
                  {summaryKey && <p className="venue-card__summary">{text(summaryKey)}</p>}
                  <p className="venue-card__description">{text('plan.placeCaption')}</p>
                </div>
              </article>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
