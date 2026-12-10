import type { PlanRhythm } from '../lib/guideContent'
import type { PlaceType } from './placeTypes'

type LocalizedText = { bg: string; en: string }
type VenueSource = {
  // Text-only primary evidence (owner-supplied) is described instead of linked.
  primary: { url: string; status: 'accessed' | 'unavailable' | 'owner-supplied' }
  secondary?: { url: string; status: 'listing-only' }
  limitations: string[]
}

export type PlanVenue = {
  name: string
  // Locality shown on the card and used in the Maps query and accessible name.
  area: LocalizedText
  // Operator-published street address, shown instead of the locality. Bulgarian only on the source.
  address?: string
  description: LocalizedText
  mapsUrl: string
  // Google Maps search or place pin.
  mapsKind: 'search' | 'place'
  source: VenueSource
  // Only an operator-controlled page confirmed by inspection; never a listing.
  operatorUrl?: string
  checkedAt: string
  type: 'beach-bar' | 'cocktail-bar' | 'gastro-bar' | 'restaurant' | 'piano-bar' | 'pub' | 'beach-club'
  photoSlot: string
}

// An illustrated "typical place" card: no name, address or link to any particular venue.
export type PlaceTypeCard = { place: PlaceType }
export type PlanCard = PlanVenue | PlaceTypeCard

const checkedAt = '2026-09-30'
const mapsSearch = (query: string) =>
  `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`
const unverifiedPin = 'Exact map pin, current operation and seasonal availability unverified.'

export const planVenues: Record<PlanRhythm, readonly PlanCard[]> = {
  beach: [
    { place: 'beach-bar' },
    {
      name: 'Beach Bar KIMBO',
      area: { bg: 'Слънчев бряг', en: 'Sunny Beach' },
      description: { bg: 'Плажен бар в Слънчев бряг.', en: 'A beach bar in Sunny Beach.' },
      mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Beach%20Bar%20KIMBO%20Sunny%20Beach%20Bulgaria',
      mapsKind: 'search',
      source: {
        primary: { url: 'https://www.facebook.com/BeachBarKimbo', status: 'unavailable' },
        secondary: {
          url: 'https://www.waze.com/live-map/directions/bg/burgas/sunny-beach/beach-bar-kimbo?to=place.ChIJaUx8zhmfpkARETQE1KzWMmY',
          status: 'listing-only',
        },
        limitations: [
          'Primary Facebook page could not be opened (HTTP 400 error page on 2026-09-30); operator identity and current operation unverified.',
          'Street address from the Waze listing is not operator-verified and is not displayed.',
          'Search-indexed Glarus landmark is not displayed; candidate Google place ID is unverified.',
        ],
      },
      checkedAt,
      type: 'beach-bar',
      photoSlot: 'venue-beach-bar-kimbo',
    },
  ],
  'old-town': [
    {
      name: 'Sale Marino',
      area: { bg: 'Стария Несебър', en: 'Old Nessebar' },
      address: 'ул. „Жана Чимбулева“ 6, Стария Несебър',
      description: { bg: 'Гастро бар в Стария Несебър.', en: 'A gastro bar in Old Nessebar.' },
      mapsUrl: mapsSearch('Sale Marino Old Nessebar Bulgaria'),
      mapsKind: 'search',
      source: {
        primary: { url: 'https://sale-marino.com/', status: 'accessed' },
        limitations: [unverifiedPin, 'The operator publishes the address in Bulgarian only; no English form is shown.'],
      },
      operatorUrl: 'https://sale-marino.com/',
      checkedAt,
      type: 'gastro-bar',
      photoSlot: 'venue-sale-marino',
    },
    { place: 'harbor-tavern' },
    {
      name: 'Dionis',
      area: { bg: 'Стария Несебър', en: 'Old Nessebar' },
      description: { bg: 'Ресторант в Стария Несебър.', en: 'A restaurant in Old Nessebar.' },
      mapsUrl: 'https://www.google.com/maps/place/Dionis/@42.6590162,27.7319392,119m/data=!3m1!1e3!4m15!1m8!3m7!1s0x40a69f5d6d18eeab:0x6b0f7338542adf13!2sNessebar!3b1!8m2!3d42.6592159!4d27.7355859!16zL20vMDIwYjZ3!3m5!1s0x40a69f5fd61702db:0x80f87154c150ab59!8m2!3d42.6590008!4d27.7324547!16s%2Fg%2F11bc7pmry8',
      mapsKind: 'place',
      source: {
        primary: { url: 'owner-selected; Google Maps listing supplied by the owner; operator source not located', status: 'owner-supplied' },
        limitations: [
          'Operator page not located; no operator link is stored.',
          'No street address, view, rating, hours, price or photo is used from any listing.',
        ],
      },
      checkedAt: '2026-10-02',
      type: 'restaurant',
      photoSlot: 'venue-dionis',
    },
  ],
  sunset: [
    { place: 'harbor-terrace' },
    {
      name: 'Soul Beach',
      area: { bg: 'Свети Влас', en: 'Sveti Vlas' },
      description: { bg: 'Плажен бар в Свети Влас.', en: 'A beach bar in Sveti Vlas.' },
      mapsUrl: mapsSearch('Soul Beach Sveti Vlas Bulgaria'),
      mapsKind: 'search',
      source: {
        primary: { url: 'https://dineviresort.bg/en/experiences/bars/', status: 'accessed' },
        limitations: [unverifiedPin, 'Also listed as "Soul Beach" on the Marina Dinevi clubs and bars page; the resort page styles the heading in capitals.'],
      },
      checkedAt,
      type: 'beach-bar',
      photoSlot: 'venue-soul-beach',
    },
  ],
  night: [
    { place: 'pub' },
    {
      name: 'Bedroom Beach Club',
      area: { bg: 'Слънчев бряг', en: 'Sunny Beach' },
      description: { bg: 'Плажен клуб в Слънчев бряг.', en: 'A beach club in Sunny Beach.' },
      mapsUrl: mapsSearch('Bedroom Beach Club Sunny Beach Bulgaria'),
      mapsKind: 'search',
      source: {
        primary: { url: 'https://coyotegroup.org/venues/bedroom-beach/', status: 'accessed' },
        limitations: [unverifiedPin],
      },
      checkedAt,
      type: 'beach-club',
      photoSlot: 'venue-bedroom-beach-club',
    },
  ],
}
