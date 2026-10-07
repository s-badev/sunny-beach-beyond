import { mediaForEntry } from '../../data/discoverMedia'
import type { DiscoverEntry } from '../../lib/guideContent'

// Matches the vertical-rail CSS breakpoint. Short desktop windows use the compact rail.
export const shorelineDesktopQuery = '(min-width: 1024px) and (min-height: 660px)'

export function presentationMedia(entry: DiscoverEntry) {
  return mediaForEntry(entry)
}

// The shoreline rail's presentation-only order, south to north. Positions on the rail are relative:
// never coordinates, distances or a claim of exact location. Records and their data order are unchanged.
export const shorelineOrder = ['beach-nessebar', 'beach-south', 'beach-central', 'beach-north', 'beach-vlas', 'beach-elenite'] as const

export function southToNorth<T extends { id: string }>(entries: readonly T[]) {
  const rank = (id: string) => { const index = (shorelineOrder as readonly string[]).indexOf(id); return index < 0 ? shorelineOrder.length : index }
  return [...entries].sort((a, b) => rank(a.id) - rank(b.id))
}

export function northToSouth<T extends { id: string }>(entries: readonly T[]) {
  return southToNorth(entries).reverse()
}
