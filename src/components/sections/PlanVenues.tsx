import { ArrowUpRight, Beer, MapPin, Martini, Music, Umbrella, Utensils, Wine } from 'lucide-react'
import type { DiscoverMedia } from '../../data/discoverMedia'
import { mediaManifest } from '../../data/mediaManifest.generated'
import type { PlanVenue } from '../../data/planVenues'
import type { CopyKey } from '../../i18n/copy'
import { useCopy } from '../../i18n/useCopy'
import { useLanguage } from '../../i18n/useLanguage'
import { localize, type PlanRhythm } from '../../lib/guideContent'
import { MediaSlot, type SlotSubject } from '../ui/MediaSlot'
import './PlanVenues.css'

const typeIcon = { 'beach-bar': Martini, 'cocktail-bar': Martini, 'gastro-bar': Wine, restaurant: Utensils, 'piano-bar': Music, pub: Beer, 'beach-club': Umbrella } as const
const typeSubject: Record<PlanVenue['type'], SlotSubject> = { 'beach-bar': 'bar', 'cocktail-bar': 'bar', 'gastro-bar': 'bar', restaurant: 'food', 'piano-bar': 'night', pub: 'bar', 'beach-club': 'beach' }

// Only a published manifest entry is eligible; a venue-type image is never a photograph of the named venue.
function publishedTypeMedia(slotId: string): DiscoverMedia | null {
  const published = mediaManifest[slotId]
  if (!published || !published.variants.length || published.kind === 'ai-generated' || published.provenance?.aiOriginDeclaration === 'found') return null
  const first = published.variants[0]
  const last = published.variants[published.variants.length - 1]
  return { small: first.src, large: last.src, smallWidth: first.width, width: last.width, height: last.height,
    // Decorative: the venue name and type are adjacent text. The stored alt record is left untouched.
    alt: { bg: '', en: '' }, kind: published.kind, rights: published.license, locationStatus: 'owner declaration',
    variants: published.variants, namedVenue: published.kind === 'illustrative' }
}

export function PlanVenues({ rhythm, venues }: { rhythm: PlanRhythm; venues: readonly PlanVenue[] }) {
  const { language } = useLanguage()
  const text = useCopy()
  if (venues.length === 0) return null
  // The same image never appears twice inside one rhythm: the first card keeps it.
  const cards = venues.map((venue, index) => {
    const repeated = venues.findIndex(other => other.photoSlot === venue.photoSlot) !== index
    return { venue, media: repeated ? null : publishedTypeMedia(venue.photoSlot) }
  })

  return (
    <section className="guide-page__section guide-venues" data-rhythm={rhythm} aria-labelledby="plan-venues-title" data-no-translate>
      <p className="guide-venues__eyebrow"><Martini size={18} aria-hidden="true" />{text('plan.venuesEyebrow')}</p>
      <h2 id="plan-venues-title">{text('plan.venuesTitle')}</h2>
      {/* Keyed by rhythm so only the latest selection's cards exist and their entrance restarts. */}
      <ul key={rhythm} className="guide-venues__list" data-count={cards.length}>
        {cards.map(({ venue, media }, index) => {
          const area = localize(venue.area, language)
          const TypeIcon = typeIcon[venue.type]
          const mapsLabel = `${text('plan.openMaps')} — ${text(venue.mapsKind === 'place' ? 'plan.mapsPlace' : 'plan.mapsSearch')}: ${venue.name}, ${area}`
          return (
            <li className="guide-venues__item motion-rise" key={venue.name} style={{ animationDelay: `${index * 60}ms` }}>
              <article className="venue-card" data-has-image={media ? 'true' : 'false'}>
                <div className="venue-card__media">
                  <MediaSlot media={media} subject={typeSubject[venue.type]} slotId={venue.photoSlot} placeholderIcon={TypeIcon}
                    sizes="(min-width: 1024px) 30vw, (min-width: 768px) 44vw, calc(100vw - 72px)" />
                </div>
                <div className="venue-card__body">
                  <p className="venue-card__type"><TypeIcon size={14} aria-hidden="true" />{text(`plan.venueType.${venue.type}` as CopyKey)}</p>
                  <h3>{venue.name}</h3>
                  <p className="venue-card__area" lang={venue.address && language !== 'bg' ? 'bg' : undefined}><MapPin size={14} aria-hidden="true" />{venue.address ?? area}</p>
                  <p className="venue-card__description">{localize(venue.description, language)}</p>
                  <div className="venue-card__actions">
                    <a className="venue-card__maps" href={venue.mapsUrl} data-maps-kind={venue.mapsKind} aria-label={mapsLabel}>
                      <MapPin size={16} aria-hidden="true" />{text('plan.openMaps')}
                    </a>
                    {venue.operatorUrl && (
                      <a className="venue-card__operator" href={venue.operatorUrl} aria-label={`${text('plan.venueWebsite')}: ${venue.name}`}>
                        {text('plan.venueWebsite')} <ArrowUpRight size={16} aria-hidden="true" />
                      </a>
                    )}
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
