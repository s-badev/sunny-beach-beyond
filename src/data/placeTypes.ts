import beachBar from '../assets/illustrations/place-beach-bar.webp'
import beachClubPool from '../assets/illustrations/place-beach-club-pool.webp'
import cocktailBar from '../assets/illustrations/place-cocktail-bar.webp'
import fishHarbor from '../assets/illustrations/place-fish-harbor.webp'
import harborTavern from '../assets/illustrations/place-harbor-tavern.webp'
import harborTerrace from '../assets/illustrations/place-harbor-terrace.webp'
import nessebarCourtyard from '../assets/illustrations/place-nessebar-courtyard.webp'
import nightBeachBar from '../assets/illustrations/place-night-beach-bar.webp'
import pub from '../assets/illustrations/place-pub.webp'

// Illustrations of typical places (3:2). Titles, summaries and alt texts are the 'plan.place.<type>.*' keys.
export const placeTypeImages = {
  'harbor-terrace': harborTerrace,
  'harbor-tavern': harborTavern,
  'beach-bar': beachBar,
  pub,
  'cocktail-bar': cocktailBar,
  'beach-club-pool': beachClubPool,
  'nessebar-courtyard': nessebarCourtyard,
  'fish-harbor': fishHarbor,
  'night-beach-bar': nightBeachBar,
} as const

export type PlaceType = keyof typeof placeTypeImages
