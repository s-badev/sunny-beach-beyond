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
  'harbor-terrace': manifestSrc('place-harbor-terrace'),
  'harbor-tavern': manifestSrc('place-harbor-tavern'),
  'beach-bar': manifestSrc('place-beach-bar'),
  'pub': manifestSrc('place-pub'),
  'cocktail-bar': manifestSrc('place-cocktail-bar'),
  'beach-club-pool': manifestSrc('place-beach-club-pool'),
  'nessebar-courtyard': manifestSrc('place-nessebar-courtyard'),
  'fish-harbor': manifestSrc('place-fish-harbor'),
  'night-beach-bar': manifestSrc('place-night-beach-bar'),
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

export const placeTypeSrcSets = Object.fromEntries(
  Object.keys(placeTypeImages).map(id => [id, manifestSrcSet('place-' + id)]),
)
