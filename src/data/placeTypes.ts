import beachBar from '../assets/illustrations/place-beach-bar.webp'
import cocktailBar from '../assets/illustrations/place-cocktail-bar.webp'
import harborTavern from '../assets/illustrations/place-harbor-tavern.webp'
import harborTerrace from '../assets/illustrations/place-harbor-terrace.webp'
import pub from '../assets/illustrations/place-pub.webp'

// Illustrations of typical places (1200x800). Titles and alt texts are the 'plan.place.<type>.*' keys.
export const placeTypeImages = {
  'harbor-terrace': harborTerrace,
  'harbor-tavern': harborTavern,
  'beach-bar': beachBar,
  pub,
  'cocktail-bar': cocktailBar,
} as const

export type PlaceType = keyof typeof placeTypeImages
