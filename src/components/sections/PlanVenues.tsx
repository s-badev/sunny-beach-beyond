import { Beer, Image as ImageIcon, MapPin, Martini, Music, Umbrella, Utensils, Wine } from 'lucide-react'
import type { DiscoverMedia } from '../../data/discoverMedia'
import { mediaManifest } from '../../data/mediaManifest.generated'
import { placeTypeImages } from '../../data/placeTypes'
import type { PlanCard } from '../../data/planVenues'
import type { CopyKey } from '../../i18n/copy'
import { useCopy } from '../../i18n/useCopy'
import { useLanguage } from '../../i18n/useLanguage'
import { localize, type PlanRhythm } from '../../lib/guideContent'
import { MediaSlot } from '../ui/MediaSlot'
import './PlanVenues.css'

const typeIcon = { 'beach-bar': Martini, 'cocktail-bar': Martini, 'gastro-bar': Wine, restaurant: Utensils, 'piano-bar': Music, pub: Beer, 'beach-club': Umbrella } as const

// Only a published manifest entry is eligible. Illustrative media never proves the appearance of the named venue.
function publishedTypeMedia(slotId: string): DiscoverMedia | null {
  const published = mediaManifest[slotId]
  if (!published || !published.variants.length || published.kind === 'ai-generated' || published.provenance?.aiOriginDeclaration === 'found') return null
  const first = published.variants[0]
  const last = published.variants[published.variants.length - 1]
  return { small: first.src, large: last.src, smallWidth: first.width, width: last.width, height: last.height,
    alt: published.alt, kind: published.kind, rights: published.license, locationStatus: 'owner declaration',
    variants: published.variants, namedVenue: published.kind === 'illustrative' }
}

export function PlanVenues({ rhythm, venues }: { rhythm: PlanRhythm; venues: readonly PlanCard[] }) {
  const { language } = useLanguage()
  const text = useCopy()
  if (venues.length === 0) return null
  // The same image never appears twice inside one rhythm: the first card keeps it.
  const cards = venues.map((venue, index) => {
    if ('place' in venue) return { venue, media: null }
    const repeated = venues.findIndex(other => 'photoSlot' in other && other.photoSlot === venue.photoSlot) !== index
    return { venue, media: repeated ? null : publishedTypeMedia(venue.photoSlot) }
  })

  return (
    <section className="guide-page__section guide-venues" data-rhythm={rhythm} aria-labelledby="plan-venues-title" data-no-translate>
      <p className="guide-venues__eyebrow"><Martini size={18} aria-hidden="true" />{text('plan.venuesEyebrow')}</p>
      <h2 id="plan-venues-title">{text('plan.venuesTitle')}</h2>
      {/* Keyed by rhythm so only the latest selection's cards exist. */}
      <ul key={rhythm} className="guide-venues__list" data-count={cards.length}>
        {cards.map(({ venue, media }, index) => {
          const delay = { animationDelay: `${320 + index * 45}ms` }
          if ('place' in venue) return (
            <li className="guide-venues__item" key={venue.place} style={delay}>
              <article className="venue-card venue-card--place" data-has-image="true">
                <div className="venue-card__media">
                  <span className="media-slot"><img src={placeTypeImages[venue.place]} width={1200} height={800} alt={text(`plan.place.${venue.place}.alt`)} loading="lazy" decoding="async" /></span>
                </div>
                <div className="venue-card__body">
                  <p className="venue-card__type"><ImageIcon size={14} aria-hidden="true" />{text('plan.placeBadge')}</p>
                  <h3>{text(`plan.place.${venue.place}.title`)}</h3>
                  <p className="venue-card__description">{text('plan.placeCaption')}</p>
                </div>
              </article>
            </li>
          )
          const area = localize(venue.area, language)
          const TypeIcon = typeIcon[venue.type]
          const mapsLabel = `${text('plan.openMaps')} — ${text(venue.mapsKind === 'place' ? 'plan.mapsPlace' : 'plan.mapsSearch')}: ${venue.name}, ${area}`
          return (
            <li className="guide-venues__item" key={venue.name} style={delay}>
              <article className="venue-card" data-has-image={media ? 'true' : 'false'}>
                {media && <div className="venue-card__media">
                  <MediaSlot media={media} slotId={venue.photoSlot}
                    sizes="(min-width: 1024px) 30vw, (min-width: 768px) 44vw, calc(100vw - 72px)" />
                </div>}
                <div className="venue-card__body">
                  <p className="venue-card__type"><TypeIcon size={14} aria-hidden="true" />{text(`plan.venueType.${venue.type}` as CopyKey)}</p>
                  <h3>{venue.name}</h3>
                  <p className="venue-card__area" lang={venue.address && language !== 'bg' ? 'bg' : undefined}><MapPin size={14} aria-hidden="true" />{venue.address ?? area}</p>
                  <p className="venue-card__description">{localize(venue.description, language)}</p>
                  <div className="venue-card__actions">
                    <a className="venue-card__maps" href={venue.mapsUrl} data-maps-kind={venue.mapsKind} aria-label={mapsLabel}>
                      <MapPin size={16} aria-hidden="true" />{text('plan.openMaps')}
                    </a>
                  </div>
                </div>
              </article>
            </li>
          )
        })}
      </ul>
      <p className="guide-venues__note">{text('plan.venuesNote')}</p>
    </section>
  )
}
