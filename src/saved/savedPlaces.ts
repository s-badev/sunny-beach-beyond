import { discoverEntries, type DiscoverEntry } from '../lib/guideContent'

// Only the ids of saved records are stored, newest first. Nothing else is written.
export const SAVED_PLACES_KEY = 'sbb.savedPlaces.v1'

// Discover beaches, places and evening records can be saved. Plan-only stops remain excluded.
export const isSavable = (entry: Pick<DiscoverEntry, 'view' | 'planOnly'>) => !entry.planOnly && (entry.view === 'beaches' || entry.view === 'places' || entry.view === 'night')

const entryIndex = new Map<string, DiscoverEntry>(discoverEntries.map(entry => [entry.id, entry]))
const savableIds = new Set(discoverEntries.filter(isSavable).map(entry => entry.id))

export const findEntry = (id: string) => entryIndex.get(id)
export const isSavableId = (id: string) => savableIds.has(id)

/** The stored list, or null when storage cannot be read (the provider then keeps the list in memory). */
export function readSavedIds(): string[] | null {
  try {
    const raw = window.localStorage.getItem(SAVED_PLACES_KEY)
    if (raw === null) return []
    const parsed: unknown = JSON.parse(raw)
    if (!Array.isArray(parsed)) return []
    return [...new Set(parsed.filter((id): id is string => typeof id === 'string' && savableIds.has(id)))]
  } catch {
    return null
  }
}

export function writeSavedIds(ids: readonly string[]) {
  try {
    window.localStorage.setItem(SAVED_PLACES_KEY, JSON.stringify(ids))
    return true
  } catch {
    return false
  }
}

export const detailUrl = (entry: Pick<DiscoverEntry, 'id' | 'view'>) => `/discover?view=${entry.view}&detail=${entry.id}`
