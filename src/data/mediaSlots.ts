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

const placeIllustrationSlots = [
  ['place-beach-breakfast', 'Закуска на плажа', 'Beach breakfast'],
  ['place-vine-tavern', 'Механа с асма', 'Vine-covered tavern'],
  ['place-main-street-grill', 'Скара на открито', 'Open-air grill'],
  ['place-sea-view-cafe', 'Кафе с морски изглед', 'Café with a sea view'],
  ['place-crepes-waffles', 'Палачинки и гофрети', 'Crêpes and waffles'],
  ['place-icecream-promenade', 'Сладолед по алеята', 'Ice cream on the promenade'],
  ['place-old-town-lane-cafe', 'Кафе на калдъръмена уличка', 'Café on a cobbled lane'],
  ['place-old-town-sea-terrace', 'Тераса над морето в Стария град', 'Terrace above the sea in the old town'],
  ['place-beach-sunset-dinner', 'Вечеря на плажа на залез', 'Beach dinner at sunset'],
  ['place-night-cocktail-neon', 'Нощен коктейл бар с неонови светлини', 'Neon cocktail bar at night'],
  ['place-beach-dj-party', 'Парти на плажа с DJ', 'Beach party with a DJ'],
] as const

export const approvedAiIllustrationSlots = new Set<string>([
  'beach-sveti-vlas-beach',
  'beach-nessebar-beach',
  'evening-night-clubs',
  'evening-late-night-food',
  'evening-chill-cocktail-bars',
  'place-beach-breakfast',
  'place-vine-tavern',
  'place-main-street-grill',
  'place-sea-view-cafe',
  'place-crepes-waffles',
  'place-icecream-promenade',
  'place-old-town-lane-cafe',
  'place-old-town-sea-terrace',
  'place-beach-sunset-dinner',
  'place-night-cocktail-neon',
  'place-beach-dj-party',
])

export const mediaSlots: readonly MediaSlot[] = [
  ...discoverEntries.map(entry => ({ ...base, id: slotIdForEntry(entry), scope: scopeFor[entry.view], recordId: entry.source.id,
    label: { bg: entryTitle(entry, 'bg'), en: entryTitle(entry, 'en') }, expectedKind: (entry.view === 'areas' || entry.view === 'beaches' && !['beach-vlas', 'beach-nessebar'].includes(entry.id) ? 'regional' : 'actual') as MediaKind,
    legacyReady: entry.view === 'areas' || entry.view === 'beaches' || legacyPlaces.has(entry.id) })),
  ...venueTypes.map(([type, bg, en]) => ({ ...base, id: `venue-type-${type}-1`, scope: 'venue-type' as const, recordId: type + '-1', label: { bg, en }, expectedKind: 'illustrative' as const, legacyReady: false })),
  ...placeIllustrationSlots.map(([id, bg, en]) => ({ ...base, id, scope: 'venue-type' as const, recordId: id, label: { bg, en }, expectedKind: 'illustrative' as const, legacyReady: false })),
]
