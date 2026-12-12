import { areas } from '../data/areas'
import { areaStories, type AreaStory } from '../data/areaStories'
import { beaches } from '../data/beaches'
import { placeDescription, richKeys, type RichDetail } from '../data/placeDescriptions'
import { nightlife } from '../data/nightlife'
import { places } from '../data/places'
import { routes } from '../data/routes'
import type { Language } from '../i18n/translations'
import type { Area, Beach, Place, LocalRoute, NightlifeItem } from '../types'

export type DiscoverView = 'areas' | 'beaches' | 'places' | 'night'
export type AreaId = 'sunny-beach' | 'nessebar' | 'sveti-vlas' | 'elenite'
export type PlanRhythm = 'beach' | 'old-town' | 'sunset' | 'night'
export type LocalizedGuideText = { en: string; bg: string }

export const discoverViews: readonly DiscoverView[] = ['areas', 'beaches', 'places', 'night']
export const areaIds: readonly AreaId[] = ['sunny-beach', 'nessebar', 'sveti-vlas', 'elenite']
export const planRhythms: readonly PlanRhythm[] = ['beach', 'old-town', 'sunset', 'night']

function recordById<T extends { id: string }>(records: T[], id: string): T {
  const record = records.find((item) => item.id === id)
  if (!record) throw new Error(`Missing guide source record: ${id}`)
  return record
}

export function localize(value: LocalizedGuideText, language: Language) {
  return value[language]
}

export function readDiscoverView(value: string | null): DiscoverView {
  return discoverViews.includes(value as DiscoverView) ? (value as DiscoverView) : 'areas'
}

export function readAreaId(value: string | null): AreaId | 'all' {
  return areaIds.includes(value as AreaId) ? (value as AreaId) : 'all'
}

export function readPlanRhythm(value: string | null): PlanRhythm {
  return planRhythms.includes(value as PlanRhythm) ? (value as PlanRhythm) : 'beach'
}

export type DiscoverEntry = {
  id: string
  view: DiscoverView
  areaId: AreaId | null
  source: Area | Beach | Place | NightlifeItem | PlanStop
  enTitle?: string
  bgTitle: string
  summary: LocalizedGuideText
  rich?: RichDetail
  planOnly?: boolean
  photoSlot?: string
  areaStory?: AreaStory
  planRhythm?: PlanRhythm
  searchTerms?: LocalizedGuideText
}

export function entryTitle(entry: DiscoverEntry, language: Language) {
  if (language === 'bg') return entry.bgTitle
  if (entry.enTitle) return entry.enTitle
  return 'name' in entry.source ? entry.source.name : 'title' in entry.source ? entry.source.title : ''
}

export const discoverEntries: readonly DiscoverEntry[] = [
  {
    id: 'area-sunny-beach', view: 'areas', areaId: 'sunny-beach', source: recordById(areas, 'sunny-beach'), bgTitle: 'Слънчев бряг',
    summary: areaStories['sunny-beach'].summary, areaStory: areaStories['sunny-beach'],
  },
  {
    id: 'area-nessebar', view: 'areas', areaId: 'nessebar', source: recordById(areas, 'nessebar'), bgTitle: 'Несебър',
    summary: areaStories.nessebar.summary, areaStory: areaStories.nessebar, planRhythm: 'old-town',
  },
  {
    id: 'area-sveti-vlas', view: 'areas', areaId: 'sveti-vlas', source: recordById(areas, 'sveti-vlas'), bgTitle: 'Свети Влас',
    summary: areaStories['sveti-vlas'].summary, areaStory: areaStories['sveti-vlas'],
  },
  {
    id: 'area-elenite', view: 'areas', areaId: 'elenite', source: recordById(areas, 'elenite'), bgTitle: 'Елените',
    summary: areaStories.elenite.summary, areaStory: areaStories.elenite,
  },
  {
    id: 'beach-central', view: 'beaches', areaId: 'sunny-beach', source: recordById(beaches, 'central-sunny-beach'), bgTitle: 'Централен плаж, Слънчев бряг',
    ...placeDescription('beach-central'),
  },
  {
    id: 'beach-north', view: 'beaches', areaId: 'sunny-beach', source: recordById(beaches, 'north-sunny-beach'), bgTitle: 'Северен плаж, Слънчев бряг',
    ...placeDescription('beach-north'),
    searchTerms: { en: 'quiet beach calm beach quieter shore', bg: 'тих плаж спокоен плаж спокойна зона' },
  },
  {
    id: 'beach-south', view: 'beaches', areaId: 'sunny-beach', source: recordById(beaches, 'south-sunny-beach'), bgTitle: 'Южен плаж, Слънчев бряг',
    ...placeDescription('beach-south'),
  },
  {
    id: 'beach-nessebar', view: 'beaches', areaId: 'nessebar', source: recordById(beaches, 'nessebar-beach'), bgTitle: 'Плаж Несебър',
    ...placeDescription('beach-nessebar'),
  },
  {
    id: 'beach-vlas', view: 'beaches', areaId: 'sveti-vlas', source: recordById(beaches, 'sveti-vlas-beach'), bgTitle: 'Плаж Свети Влас',
    ...placeDescription('beach-vlas'),
  },
  {
    id: 'beach-elenite', view: 'beaches', areaId: 'elenite', source: recordById(beaches, 'elenite-beach'), bgTitle: 'Плаж Елените',
    ...placeDescription('beach-elenite'),
  },
  {
    id: 'place-north', view: 'places', areaId: 'sunny-beach', source: recordById(places, 'north-beach'), bgTitle: 'Северен плаж',
    ...placeDescription('beach-north'),
  },
  {
    id: 'place-central', view: 'places', areaId: 'sunny-beach', source: recordById(places, 'central-sunny-beach'), bgTitle: 'Централен плаж, Слънчев бряг',
    ...placeDescription('beach-central'),
  },
  {
    id: 'place-nessebar', view: 'places', areaId: 'nessebar', source: recordById(places, 'old-nessebar'), bgTitle: 'Старият Несебър',
    ...placeDescription('place-nessebar'),
  },
  {
    id: 'place-pier', view: 'places', areaId: 'nessebar', source: recordById(places, 'nessebar-old-town-pier'), bgTitle: 'Пристанът на стария Несебър',
    ...placeDescription('place-pier'),
  },
  {
    id: 'place-marina', view: 'places', areaId: 'sveti-vlas', source: recordById(places, 'marina-dinevi'), bgTitle: 'Марина Диневи',
    ...placeDescription('place-marina'),
  },
  {
    id: 'place-elenite', view: 'places', areaId: 'elenite', source: recordById(places, 'elenite-bay'), bgTitle: 'Залив Елените',
    ...placeDescription('beach-elenite'),
  },
  {
    id: 'night-clubs', view: 'night', areaId: 'sunny-beach', source: recordById(nightlife, 'night-clubs'), bgTitle: 'Нощни клубове',
    ...placeDescription('night-clubs'),
    planRhythm: 'night',
    searchTerms: { en: 'night plan party evening return', bg: 'нощен план вечер парти връщане' },
  },
  {
    id: 'night-late-food', view: 'night', areaId: 'sunny-beach', source: recordById(nightlife, 'late-night-food'), bgTitle: 'Храна късно вечер',
    ...placeDescription('night-late-food'),
  },
  {
    id: 'night-cocktails', view: 'night', areaId: 'sveti-vlas', source: recordById(nightlife, 'chill-cocktail-bars'), bgTitle: 'Спокойни коктейл барове',
    ...placeDescription('night-cocktails'),
  },
  {
    id: 'night-live-music', view: 'night', areaId: null, source: recordById(nightlife, 'live-music'), bgTitle: 'Музика на живо',
    ...placeDescription('night-live-music'),
  },
]

export type PlanStop = { id: string; entryId: string; label: LocalizedGuideText }

export type GuidePlan = {
  rhythm: PlanRhythm
  route: LocalRoute
  bgTitle: string
  summary: LocalizedGuideText
  returnNote: LocalizedGuideText
  stops: readonly PlanStop[]
}

export const guidePlans: readonly GuidePlan[] = [
  {
    rhythm: 'beach', route: recordById(routes, 'family-beach-day'), bgTitle: 'Семеен плажен ден',
    summary: { en: 'Keep the day around one beach area and leave space for shade and food.', bg: 'Остани около една плажна зона и предвиди сянка и храна.' },
    returnNote: { en: 'Choose a beach base near your stay instead of crossing the resort repeatedly.', bg: 'Избери плаж близо до мястото, където отсядаш, вместо да прекосяваш курорта многократно.' },
    stops: [
      { id: 'beach-1', entryId: 'place-north', label: { bg: 'Северен плаж', en: 'North Beach' } },
      { id: 'beach-2', entryId: 'stop-lunch-shade', label: { bg: 'Обедна пауза на сянка', en: 'Shaded lunch break' } },
      { id: 'beach-3', entryId: 'place-central', label: { bg: 'Централен плаж, Слънчев бряг', en: 'Central Sunny Beach' } },
      { id: 'beach-4', entryId: 'stop-evening-promenade', label: { bg: 'Вечерна разходка по алеята', en: 'Evening promenade' } },
    ],
  },
  {
    rhythm: 'old-town', route: recordById(routes, 'history-walk-in-nessebar'), bgTitle: 'Историческа разходка в Несебър',
    summary: { en: 'A walk from the old-town approach to the pier, lanes, and sea edge.', bg: 'Разходка от подхода към стария град през пристана и улиците до морския бряг.' },
    returnNote: { en: 'Allow extra time for the approach and the return when the area is busy.', bg: 'Остави повече време за пристигане и връщане, когато районът е натоварен.' },
    stops: [
      { id: 'old-town-1', entryId: 'stop-nessebar-parking', label: { bg: 'Как се стига и къде се паркира в Несебър', en: 'Getting to Nessebar and where to park' } },
      { id: 'old-town-2', entryId: 'place-pier', label: { bg: 'Пристанът на стария Несебър', en: 'Nessebar Old Town Pier' } },
      { id: 'old-town-3', entryId: 'place-nessebar', label: { bg: 'Улиците на стария Несебър', en: 'Old Nessebar lanes' } },
      { id: 'old-town-4', entryId: 'stop-sea-wall', label: { bg: 'Морската стена и гледките', en: 'Sea wall and viewpoints' } },
    ],
  },
  {
    rhythm: 'sunset', route: recordById(routes, 'sunset-and-dinner-route'), bgTitle: 'Залез и вечеря',
    summary: { en: 'Start with a view, then stay near the marina for a slower evening.', bg: 'Започни с гледка, после остани край марината за по-бавна вечер.' },
    returnNote: { en: 'This example crosses areas. Check your return before committing to dinner away from your stay.', bg: 'Този пример пресича райони. Провери връщането, преди да останеш за вечеря далеч от нощувката си.' },
    stops: [
      { id: 'sunset-1', entryId: 'stop-sveti-vlas-view', label: { bg: 'Гледка към залива при Свети Влас', en: 'Bay view near Sveti Vlas' } },
      { id: 'sunset-2', entryId: 'place-marina', label: { bg: 'Марина Диневи', en: 'Marina Dinevi' } },
      { id: 'sunset-3', entryId: 'stop-waterfront-dinner', label: { bg: 'Вечеря край водата', en: 'Waterfront dinner' } },
      { id: 'sunset-4', entryId: 'night-cocktails', label: { bg: 'Спокойни коктейл барове', en: 'Quiet cocktail bars' } },
    ],
  },
  {
    rhythm: 'night', route: recordById(routes, 'party-night-route'), bgTitle: 'Вечерен маршрут',
    summary: { en: 'Eat first, choose the louder south-side stretch, then head back directly.', bg: 'Хапни първо, избери по-шумната южна част и после се върни направо.' },
    returnNote: { en: 'Agree on a meeting point and return option before the first stop, especially if staying outside Sunny Beach.', bg: 'Уговорете място за среща и начин за връщане преди първата спирка, особено ако нощувате извън Слънчев бряг.' },
    stops: [
      { id: 'night-1', entryId: 'stop-dinner-center', label: { bg: 'Вечеря близо до центъра', en: 'Dinner near the center' } },
      { id: 'night-2', entryId: 'stop-beach-bars', label: { bg: 'Плажни барове', en: 'Beach bars' } },
      { id: 'night-3', entryId: 'night-clubs', label: { bg: 'Нощни клубове', en: 'Night clubs' } },
      { id: 'night-4', entryId: 'night-late-food', label: { bg: 'Храна късно вечер', en: 'Late-night food' } },
    ],
  },
]

export function planForRhythm(rhythm: PlanRhythm) {
  return guidePlans.find((plan) => plan.rhythm === rhythm) ?? guidePlans[0]
}

// These entries can be opened from an itinerary but are never part of Discover's index.
function planOnly(entryId: Parameters<typeof placeDescription>[0], areaId: AreaId | null, photoSlot: string = entryId): DiscoverEntry {
  const source = itineraryStops.find(stop => stop.entryId === entryId)
  if (!source) throw new Error('Unlinked Plan entry: ' + entryId)
  return {
    id: entryId, source, areaId, photoSlot, planOnly: true, view: 'places',
    enTitle: source.label.en, bgTitle: source.label.bg, ...placeDescription(entryId),
  }
}

const itineraryStops = guidePlans.flatMap(plan => plan.stops)

export const planStopEntries: readonly DiscoverEntry[] = [
  planOnly('stop-lunch-shade', 'sunny-beach', 'place-lunch-stop-boulevard'),
  planOnly('stop-evening-promenade', 'sunny-beach'),
  planOnly('stop-nessebar-parking', 'nessebar'),
  planOnly('stop-sea-wall', 'nessebar'),
  planOnly('stop-sveti-vlas-view', 'sveti-vlas'),
  planOnly('stop-waterfront-dinner', null, 'place-beach-sunset-dinner'),
  planOnly('stop-dinner-center', 'sunny-beach', 'place-main-street-grill'),
  planOnly('stop-beach-bars', 'sunny-beach', 'place-beach-bar'),
]

export function searchGuideEntries(query: string): DiscoverEntry[] {
  const words = query.toLocaleLowerCase().trim().split(/\s+/).filter(Boolean)
  if (!words.length) return []

  return discoverEntries.filter((entry) => {
    const haystack = [
      entryTitle(entry, 'en'), entryTitle(entry, 'bg'),
      entry.summary.en, entry.summary.bg,
      ...richKeys.flatMap(key => [entry.rich?.[key].en, entry.rich?.[key].bg]),
      entry.areaStory?.profile?.en ?? entry.areaStory?.lead.en, entry.areaStory?.profile?.bg ?? entry.areaStory?.lead.bg,
      entry.searchTerms?.en, entry.searchTerms?.bg,
    ].filter(Boolean).join(' ').toLocaleLowerCase()
    return words.every((word) => haystack.includes(word))
  })
}
