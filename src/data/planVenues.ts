import type { PlanRhythm } from '../lib/guideContent'
import type { PlaceType } from './placeTypes'

// An illustrated "typical place" card: no name, address or link to any particular venue.
export type PlaceTypeCard = { place: PlaceType }
export type PlanCard = PlaceTypeCard

export const planVenues: Record<PlanRhythm, readonly PlanCard[]> = {
  beach: [
    { place: 'beach-breakfast' },
    { place: 'beach-bar' },
    { place: 'beach-club-pool' },
    { place: 'sea-view-cafe' },
    { place: 'icecream-promenade' },
    { place: 'cocktail-bar' },
  ],
  'old-town': [
    { place: 'nessebar-courtyard' },
    { place: 'harbor-tavern' },
    { place: 'fish-harbor' },
    { place: 'vine-tavern' },
    { place: 'old-town-lane-cafe' },
    { place: 'old-town-sea-terrace' },
  ],
  sunset: [
    { place: 'harbor-terrace' },
    { place: 'cocktail-bar' },
    { place: 'beach-sunset-dinner' },
    { place: 'main-street-grill' },
    { place: 'vine-tavern' },
    { place: 'beach-bar' },
  ],
  night: [
    { place: 'night-beach-bar' },
    { place: 'pub' },
    { place: 'night-cocktail-neon' },
    { place: 'beach-dj-party' },
    { place: 'main-street-grill' },
    { place: 'crepes-waffles' },
  ],
}
