import { Image as ImageIcon, Martini } from 'lucide-react'
import { placeTypeVariants, type PlaceType } from '../../data/placeTypes'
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
  const desktopSizes = venues.length === 3 || venues.length === 6 ? 'min(30vw, 381px)' : 'min(42vw, 580px)'
  const sizes = '(min-width: 1024px) ' + desktopSizes + ', (min-width: 768px) 42vw, calc(100vw - 74px)'

  return (
    <section className="guide-page__section guide-venues" data-rhythm={rhythm} aria-labelledby="plan-venues-title" data-no-translate>
      <p className="guide-venues__eyebrow"><Martini size={18} aria-hidden="true" />{text('plan.venuesEyebrow')}</p>
      <h2 id="plan-venues-title">{text('plan.venuesTitle')}</h2>
      {/* Keyed by rhythm so only the latest selection's cards exist. */}
      <ul key={rhythm} className="guide-venues__list" data-count={venues.length}>
        {venues.map((venue, index) => {
          const delay = { animationDelay: `${320 + index * 45}ms` }
          const summaryKey = placeSummaryKey[venue.place]
          const variants = placeTypeVariants(venue.place)
          const small = variants[0]
          const large = variants.at(-1)
          return (
            <li className="guide-venues__item" key={venue.place} style={delay}>
              <article className="venue-card venue-card--place" data-has-image={Boolean(small && large)}>
                {(small && large) && <div className="venue-card__media">
                  <span className="media-slot">
                    <img
                      src={small.src}
                      srcSet={variants.map(variant => variant.src + " " + variant.width + "w").join(", ")}
                      sizes={sizes}
                      width={large.width}
                      height={large.height}
                      alt={text(`plan.place.${venue.place}.alt`)}
                      loading="lazy"
                      decoding="async"
                    />
                  </span>
                </div>}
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
