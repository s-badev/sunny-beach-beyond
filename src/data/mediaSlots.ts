import { planVenues } from './planVenues'
import { discoverEntries, entryTitle, type DiscoverEntry } from '../lib/guideContent'

export type MediaKind = 'actual' | 'regional' | 'illustrative' | 'ai-generated'
export type MediaScope = 'area' | 'beach' | 'place' | 'evening' | 'venue' | 'venue-type'
export type MediaSlot = { id: string; scope: MediaScope; recordId: string; label: { bg: string; en: string }; aspect: '3:2'; expectedKind: MediaKind; minWidth: number; legacyReady: boolean }
const scopeFor = { areas: 'area', beaches: 'beach', places: 'place', night: 'evening' } as const
const legacyPlaces = new Set(['place-north', 'place-central', 'place-nessebar', 'place-marina', 'place-elenite'])
export const slug = (value: string) => value.normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
export const slotIdForEntry = (entry: DiscoverEntry) => `${scopeFor[entry.view]}-${entry.source.id}`
const base = { aspect: '3:2', minWidth: 1600 } as const
const venueTypes = [
  ['beach-bar', 'Плажен бар', 'Beach bar'], ['cocktail-bar', 'Коктейл бар', 'Cocktail bar'],
  ['gastro-bar', 'Гастро бар', 'Gastro bar'], ['restaurant', 'Ресторант', 'Restaurant'],
  ['piano-bar', 'Пиано бар', 'Piano bar'], ['pub', 'Пъб', 'Pub'], ['beach-club', 'Плажен клуб', 'Beach club'],
] as const
// Venues whose Plan card became a place-type illustration. Their photo records are still in the
// media manifest, so the slots stay defined for the media tooling; nothing shows them.
const retiredVenues = ['Palm Beach Bar & Grill', 'Vega', 'NOTI Piano Bar', 'The Funny Pub']
const venueNames = [...Object.values(planVenues).flat().flatMap(card => 'name' in card ? [card.name] : []), ...retiredVenues]

export const mediaSlots: readonly MediaSlot[] = [
  ...discoverEntries.map(entry => ({ ...base, id: slotIdForEntry(entry), scope: scopeFor[entry.view], recordId: entry.source.id,
    label: { bg: entryTitle(entry, 'bg'), en: entryTitle(entry, 'en') }, expectedKind: (entry.view === 'areas' || entry.view === 'beaches' && !['beach-vlas', 'beach-nessebar'].includes(entry.id) ? 'regional' : 'actual') as MediaKind,
    legacyReady: entry.view === 'areas' || entry.view === 'beaches' || legacyPlaces.has(entry.id) })),
  ...venueNames.map(name => ({ ...base, id: 'venue-' + slug(name), scope: 'venue' as const, recordId: slug(name),
    label: { bg: name, en: name }, expectedKind: 'actual' as const, legacyReady: false })),
  ...venueTypes.map(([type, bg, en]) => ({ ...base, id: `venue-type-${type}-1`, scope: 'venue-type' as const, recordId: type + '-1', label: { bg, en }, expectedKind: 'illustrative' as const, legacyReady: false })),
]
