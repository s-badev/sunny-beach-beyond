import type { PlanRhythm } from '../lib/guideContent'

type LocalizedText = { bg: string; en: string }
type VenueSource = {
  primary: { url: string; status: 'accessed' | 'unavailable' }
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
  // Every link is a Google Maps search, never a verified pin.
  mapsKind: 'search'
  source: VenueSource
  checkedAt: string
}

const checkedAt = '2026-09-30'
const mapsSearch = (query: string) =>
  `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`
const unverifiedPin = 'Exact map pin, current operation and seasonal availability unverified.'

export const planVenues: Record<PlanRhythm, readonly PlanVenue[]> = {
  beach: [
    {
      name: 'Palm Beach Bar & Grill',
      area: { bg: 'Слънчев бряг', en: 'Sunny Beach' },
      description: { bg: 'Бар и грил в Слънчев бряг.', en: 'A bar and grill in Sunny Beach.' },
      mapsUrl: mapsSearch('Palm Beach Bar & Grill Sunny Beach Bulgaria'),
      mapsKind: 'search',
      source: {
        primary: { url: 'https://sunnybeachrestaurants.com/en/palm-beach-kontakti/', status: 'accessed' },
        limitations: [unverifiedPin],
      },
      checkedAt,
    },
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
      checkedAt,
    },
  ],
  sunset: [
    {
      name: 'NOTI Piano Bar',
      area: { bg: 'Свети Влас', en: 'Sveti Vlas' },
      description: { bg: 'Пиано бар в Свети Влас.', en: 'A piano bar in Sveti Vlas.' },
      mapsUrl: mapsSearch('NOTI Piano Bar Sveti Vlas Bulgaria'),
      mapsKind: 'search',
      source: {
        primary: { url: 'https://www.marinadinevi.bg/en/services/clubs-bars/', status: 'accessed' },
        limitations: [unverifiedPin],
      },
      checkedAt,
    },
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
    },
  ],
  night: [
    {
      name: 'The Funny Pub',
      area: { bg: 'Слънчев бряг', en: 'Sunny Beach' },
      description: { bg: 'Пъб-ресторант в Слънчев бряг.', en: 'A pub-restaurant in Sunny Beach.' },
      mapsUrl: mapsSearch('The Funny Pub Sunny Beach Bulgaria'),
      mapsKind: 'search',
      source: {
        primary: { url: 'https://sunnybeachrestaurants.com/en/funny-pub/', status: 'accessed' },
        limitations: [unverifiedPin, 'The operator page uses both "Funny Pub" (title) and "The Funny Pub" (body text).'],
      },
      checkedAt,
    },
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
    },
  ],
}
