import { Martini } from 'lucide-react'
import { placeTypeImages, placeTypeSrcSets, type PlaceType } from '../../data/placeTypes'
import type { PlanCard } from '../../data/planVenues'
import type { CopyKey } from '../../i18n/copy'
import { useCopy } from '../../i18n/useCopy'
import type { PlanRhythm } from '../../lib/guideContent'
import { mediaManifest } from '../../data/mediaManifest.generated'
import { IllustrationMarker } from '../ui/IllustrationMarker'
import './PlanVenues.css'

const placeSummaryKey: Partial<Record<PlaceType, CopyKey>> = {
  'beach-club-pool': 'plan.place.beach-club-pool.summary',
  'nessebar-courtyard': 'plan.place.nessebar-courtyard.summary',
  'fish-harbor': 'plan.place.fish-harbor.summary',
  'night-beach-bar': 'plan.place.night-beach-bar.summary',
  'beach-breakfast': 'plan.place.beach-breakfast.summary',
  'vine-tavern': 'plan.place.vine-tavern.summary',
  'main-street-grill': 'plan.place.main-street-grill.summary',
  'sea-view-cafe': 'plan.place.sea-view-cafe.summary',
  'crepes-waffles': 'plan.place.crepes-waffles.summary',
  'icecream-promenade': 'plan.place.icecream-promenade.summary',
  'old-town-lane-cafe': 'plan.place.old-town-lane-cafe.summary',
  'old-town-sea-terrace': 'plan.place.old-town-sea-terrace.summary',
  'beach-sunset-dinner': 'plan.place.beach-sunset-dinner.summary',
  'night-cocktail-neon': 'plan.place.night-cocktail-neon.summary',
  'beach-dj-party': 'plan.place.beach-dj-party.summary',
}

export function PlanVenues({ rhythm, venues }: { rhythm: PlanRhythm; venues: readonly PlanCard[] }) {
  const text = useCopy()
  if (venues.length === 0) return null

  return (
    <section className="guide-page__section guide-venues" data-rhythm={rhythm} aria-labelledby="plan-venues-title" data-no-translate>
      <p className="guide-venues__eyebrow"><Martini size={18} aria-hidden="true" />{text('plan.venuesEyebrow')}</p>
      <h2 id="plan-venues-title">{text('plan.venuesTitle')}</h2>
      <p className="guide-venues__note">{text('plan.placeCaption')}</p>
      {/* Keyed by rhythm so only the latest selection's cards exist. */}
      <ul key={rhythm} className="guide-venues__list" data-count={venues.length}>
        {venues.map((venue, index) => {
          const delay = { animationDelay: `${320 + index * 45}ms` }
          const summaryKey = placeSummaryKey[venue.place]
          const srcSet = placeTypeSrcSets[venue.place]
          const slotId = `place-${venue.place}`
          const kind = mediaManifest[slotId]?.kind
          return (
            <li className="guide-venues__item" key={venue.place} style={delay}>
              <article className="venue-card venue-card--place" data-has-image="true">
                <div className="venue-card__media">
                  <span className="media-slot" data-slot-id={slotId} data-kind={kind}>
                    <img
                      src={placeTypeImages[venue.place]}
                      srcSet={srcSet}
                      sizes={srcSet ? '(min-width: 1024px) 30vw, (min-width: 768px) 44vw, calc(100vw - 40px)' : undefined}
                      width={1200}
                      height={800}
                      alt={text(`plan.place.${venue.place}.alt`)}
                      loading="lazy"
                      decoding="async"
                    />
                    <IllustrationMarker kind={kind} />
                  </span>
                </div>
                <div className="venue-card__body">
                  <h3>{text(`plan.place.${venue.place}.title`)}</h3>
                  {summaryKey && <p className="venue-card__summary">{text(summaryKey)}</p>}
                </div>
              </article>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
