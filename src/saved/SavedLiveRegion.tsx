import { useSavedPlaces } from './useSavedPlaces'

// Status messages for save / remove / clear. A modal dialog makes the rest of the page inert, so every
// dialog that can change the list renders its own region; the provider renders the one for the page.
export function SavedLiveRegion() {
  const { notice } = useSavedPlaces()
  return <span className="saved-sr" role="status" aria-live="polite" aria-atomic="true">{notice}</span>
}
