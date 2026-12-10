import beachBar from '../assets/illustrations/place-beach-bar.webp'
import beachClubPool from '../assets/illustrations/place-beach-club-pool.webp'
import cocktailBar from '../assets/illustrations/place-cocktail-bar.webp'
import fishHarbor from '../assets/illustrations/place-fish-harbor.webp'
import harborTavern from '../assets/illustrations/place-harbor-tavern.webp'
import harborTerrace from '../assets/illustrations/place-harbor-terrace.webp'
import nessebarCourtyard from '../assets/illustrations/place-nessebar-courtyard.webp'
import nightBeachBar from '../assets/illustrations/place-night-beach-bar.webp'
import pub from '../assets/illustrations/place-pub.webp'
import { mediaManifest } from './mediaManifest.generated'

const manifestSrc = (slotId: string) => {
  const variants = mediaManifest[slotId]?.variants
  return variants?.[variants.length - 1]?.src ?? ''
}

const manifestSrcSet = (slotId: string) => {
  const variants = mediaManifest[slotId]?.variants
  return variants?.length ? variants.map(v => `${v.src} ${v.width}w`).join(', ') : undefined
}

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
  'beach-breakfast': manifestSrc('place-beach-breakfast'),
  'vine-tavern': manifestSrc('place-vine-tavern'),
  'main-street-grill': manifestSrc('place-main-street-grill'),
  'sea-view-cafe': manifestSrc('place-sea-view-cafe'),
  'crepes-waffles': manifestSrc('place-crepes-waffles'),
  'icecream-promenade': manifestSrc('place-icecream-promenade'),
  'old-town-lane-cafe': manifestSrc('place-old-town-lane-cafe'),
  'old-town-sea-terrace': manifestSrc('place-old-town-sea-terrace'),
  'beach-sunset-dinner': manifestSrc('place-beach-sunset-dinner'),
  'night-cocktail-neon': manifestSrc('place-night-cocktail-neon'),
  'beach-dj-party': manifestSrc('place-beach-dj-party'),
} as const

export type PlaceType = keyof typeof placeTypeImages

export const placeTypeSrcSets: Partial<Record<PlaceType, string>> = {
  'beach-breakfast': manifestSrcSet('place-beach-breakfast'),
  'vine-tavern': manifestSrcSet('place-vine-tavern'),
  'main-street-grill': manifestSrcSet('place-main-street-grill'),
  'sea-view-cafe': manifestSrcSet('place-sea-view-cafe'),
  'crepes-waffles': manifestSrcSet('place-crepes-waffles'),
  'icecream-promenade': manifestSrcSet('place-icecream-promenade'),
  'old-town-lane-cafe': manifestSrcSet('place-old-town-lane-cafe'),
  'old-town-sea-terrace': manifestSrcSet('place-old-town-sea-terrace'),
  'beach-sunset-dinner': manifestSrcSet('place-beach-sunset-dinner'),
  'night-cocktail-neon': manifestSrcSet('place-night-cocktail-neon'),
  'beach-dj-party': manifestSrcSet('place-beach-dj-party'),
}
