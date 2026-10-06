import { mediaForEntry } from '../../data/discoverMedia'
import { slotIdForEntry } from '../../data/mediaSlots'
import type { DiscoverEntry } from '../../lib/guideContent'

// Photographs judged unfit for publication in docs/design/GRAMMAR.md §10 (items 1–3): the branded bottle,
// the other generic Evening stock and the illustrative stock pair. They are withheld here, at the Discover
// presentation level only — files, manifest and credits are untouched — and their frames show the existing
// placeholder at the same size, so a replacement photograph drops in without a layout change.
export const withheldSlots: ReadonlySet<string> = new Set([
  'evening-chill-cocktail-bars',
  'evening-night-clubs',
  'evening-late-night-food',
  'evening-live-music',
  'place-central-budget-food-window',
  'place-nessebar-old-town-pier',
])

export function presentationMedia(entry: DiscoverEntry) {
  return withheldSlots.has(slotIdForEntry(entry)) ? null : mediaForEntry(entry)
}

// The shoreline rail's presentation-only order, south to north. Positions on the rail are relative:
// never coordinates, distances or a claim of exact location. Records and their data order are unchanged.
export const shorelineOrder = ['beach-nessebar', 'beach-south', 'beach-central', 'beach-north', 'beach-vlas', 'beach-elenite'] as const

export function southToNorth<T extends { id: string }>(entries: readonly T[]) {
  const rank = (id: string) => { const index = (shorelineOrder as readonly string[]).indexOf(id); return index < 0 ? shorelineOrder.length : index }
  return [...entries].sort((a, b) => rank(a.id) - rank(b.id))
}
