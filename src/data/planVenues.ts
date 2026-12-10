import type { PlanRhythm } from '../lib/guideContent'
import type { PlaceType } from './placeTypes'

// An illustrated "typical place" card: no name, address or link to any particular venue.
export type PlaceTypeCard = { place: PlaceType }
export type PlanCard = PlaceTypeCard

export const planVenues: Record<PlanRhythm, readonly PlanCard[]> = {
  beach: [
    { place: 'beach-bar' },
    { place: 'beach-club-pool' },
    { place: 'cocktail-bar' },
  ],
  'old-town': [
    { place: 'nessebar-courtyard' },
    { place: 'harbor-tavern' },
    { place: 'fish-harbor' },
  ],
  sunset: [
    { place: 'harbor-terrace' },
    { place: 'cocktail-bar' },
    { place: 'fish-harbor' },
  ],
  night: [
    { place: 'night-beach-bar' },
    { place: 'pub' },
    { place: 'beach-club-pool' },
  ],
}
