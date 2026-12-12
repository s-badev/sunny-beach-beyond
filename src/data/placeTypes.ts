import { mediaManifest } from './mediaManifest.generated'

export type PlaceType =
  | 'harbor-terrace'
  | 'harbor-tavern'
  | 'beach-bar'
  | 'pub'
  | 'cocktail-bar'
  | 'beach-club-pool'
  | 'nessebar-courtyard'
  | 'fish-harbor'
  | 'night-beach-bar'
  | 'beach-breakfast'
  | 'vine-tavern'
  | 'main-street-grill'
  | 'sea-view-cafe'
  | 'crepes-waffles'
  | 'icecream-promenade'
  | 'old-town-lane-cafe'
  | 'old-town-sea-terrace'
  | 'beach-sunset-dinner'
  | 'night-cocktail-neon'
  | 'beach-dj-party'

const illustrations = import.meta.glob<string>('../assets/illustrations/responsive/place-*.webp', { eager: true, query: '?url', import: 'default' })

export function placeTypeVariants(place: PlaceType) {
  const base = '../assets/illustrations/responsive/place-' + place
  const small = illustrations[base + '-640.webp']
  const large = illustrations[base + '-1280.webp']
  if (small && large) return [{ src: small, width: 640, height: 427 }, { src: large, width: 1280, height: 853 }]

  return mediaManifest['place-' + place]?.variants.filter(variant => variant.width === 640 || variant.width === 1280) ?? []
}
