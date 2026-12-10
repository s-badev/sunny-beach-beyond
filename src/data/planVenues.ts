import type { PlanRhythm } from '../lib/guideContent'
import type { PlaceType } from './placeTypes'

// An illustrated "typical place" card: no name, address or link to any particular venue.
export type PlaceTypeCard = { place: PlaceType }
export type PlanCard = PlaceTypeCard

export const planVenues: Record<PlanRhythm, readonly PlanCard[]> = {
  beach: [
    { place: 'beach-bar' },
  ],
  'old-town': [
    { place: 'harbor-tavern' },
  ],
  sunset: [
    { place: 'harbor-terrace' },
  ],
  night: [
    { place: 'pub' },
  ],
}
