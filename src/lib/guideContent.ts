import { areas } from '../data/areas'
import { beaches } from '../data/beaches'
import { guidePlaces } from '../data/experiences'
import { nightlife } from '../data/nightlife'
import { places } from '../data/places'
import { routes } from '../data/routes'
import type { Language } from '../i18n/translations'
import type { Area, Beach, GuidePlace, LocalRoute, NightlifeItem, SavedStop } from '../types'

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
  source: Area | Beach | GuidePlace | NightlifeItem
  enTitle?: string
  bgTitle: string
  summary: LocalizedGuideText
  detail: LocalizedGuideText
  savePlace?: SavedStop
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
    summary: { en: 'A flexible base for beach time and busy evenings.', bg: 'Гъвкава база за плаж и оживени вечери.' },
    detail: { en: 'Check where you stay along the long resort strip before judging walks and noise.', bg: 'Провери къде точно ще отседнеш по дългата курортна ивица, преди да прецениш разходките и шума.' },
  },
  {
    id: 'area-nessebar', view: 'areas', areaId: 'nessebar', source: recordById(areas, 'nessebar'), bgTitle: 'Несебър',
    summary: { en: 'Old streets and sea edges for a slower walk.', bg: 'Стари улици и морски гледки за по-бавна разходка.' },
    detail: { en: 'The old-town approach and walking lanes can take longer in busy periods. Leave time to return.', bg: 'Подходът към стария град и разходката могат да отнемат повече време в натоварени периоди. Остави време за връщане.' },
    planRhythm: 'old-town',
  },
  {
    id: 'area-sveti-vlas', view: 'areas', areaId: 'sveti-vlas', source: recordById(areas, 'sveti-vlas'), bgTitle: 'Свети Влас',
    summary: { en: 'A calmer base with marina and bay views.', bg: 'По-спокойна база с гледки към марината и залива.' },
    detail: { en: 'A good fit for a quieter evening; decide how you will return if you stay later.', bg: 'Подходящо място за по-тиха вечер; реши как ще се върнеш, ако останеш по-късно.' },
  },
  {
    id: 'area-elenite', view: 'areas', areaId: 'elenite', source: recordById(areas, 'elenite'), bgTitle: 'Елените',
    summary: { en: 'A quieter northern edge for a stay-put day.', bg: 'По-тих северен край за ден без много придвижване.' },
    detail: { en: 'Treat the trip as a planned day and check your return options before leaving.', bg: 'Планирай го като цял ден и провери връщането, преди да тръгнеш.' },
  },
  {
    id: 'beach-central', view: 'beaches', areaId: 'sunny-beach', source: recordById(beaches, 'central-sunny-beach'), bgTitle: 'Централен плаж, Слънчев бряг',
    summary: { en: 'Easy access and a busier resort feel.', bg: 'Лесен достъп и по-оживен курортен ритъм.' },
    detail: { en: 'Useful when food and the promenade need to stay close.', bg: 'Удобен избор, когато храната и крайбрежната алея трябва да са наблизо.' },
    savePlace: recordById(places, 'central-sunny-beach'),
  },
  {
    id: 'beach-north', view: 'beaches', areaId: 'sunny-beach', source: recordById(beaches, 'north-sunny-beach'), bgTitle: 'Северен плаж, Слънчев бряг',
    summary: { en: 'A softer option than the central strip.', bg: 'По-спокоен избор от централната ивица.' },
    detail: { en: 'Compare the exact access point with your stay before choosing this end of the beach.', bg: 'Сравни точния достъп с мястото, където отсядаш, преди да избереш тази част.' },
    savePlace: recordById(places, 'north-beach'),
    searchTerms: { en: 'quiet beach calm beach quieter shore', bg: 'тих плаж спокоен плаж спокойна зона' },
  },
  {
    id: 'beach-south', view: 'beaches', areaId: 'sunny-beach', source: recordById(beaches, 'south-sunny-beach'), bgTitle: 'Южен плаж, Слънчев бряг',
    summary: { en: 'A more social beach end toward Nessebar.', bg: 'По-оживен плажен край към Несебър.' },
    detail: { en: 'A useful link to beach bars and a later south-side walk.', bg: 'Удобна връзка с плажни барове и по-късна разходка на юг.' },
    savePlace: recordById(places, 'south-beach'),
  },
  {
    id: 'beach-nessebar', view: 'beaches', areaId: 'nessebar', source: recordById(beaches, 'nessebar-beach'), bgTitle: 'Плаж Несебър',
    summary: { en: 'Beach time alongside an old-town visit.', bg: 'Плажен ден заедно с посещение на стария град.' },
    detail: { en: 'Allow extra time for the old-town approach when the area is busy.', bg: 'Остави повече време за стигане до стария град, когато районът е натоварен.' },
  },
  {
    id: 'beach-vlas', view: 'beaches', areaId: 'sveti-vlas', source: recordById(beaches, 'sveti-vlas-beach'), bgTitle: 'Плаж Свети Влас',
    summary: { en: 'Smaller beach sections and a calmer pace.', bg: 'По-малки плажни части и по-спокоен ритъм.' },
    detail: { en: 'Can pair with a marina walk; check the return if the evening runs long.', bg: 'Може да се съчетае с разходка край марината; провери връщането, ако вечерта се удължи.' },
  },
  {
    id: 'beach-elenite', view: 'beaches', areaId: 'elenite', source: recordById(beaches, 'elenite-beach'), bgTitle: 'Плаж Елените',
    summary: { en: 'A slower bay-side beach choice.', bg: 'По-спокоен плажен избор край залива.' },
    detail: { en: 'Best treated as a planned beach day rather than a quick stop.', bg: 'По-подходящ за планиран плажен ден, отколкото за кратка спирка.' },
    savePlace: recordById(places, 'elenite-bay'),
  },
  {
    id: 'place-simple-food', view: 'places', areaId: 'sunny-beach', source: recordById(guidePlaces, 'central-budget-food-window'), enTitle: 'Simple food pause', bgTitle: 'Лесна спирка за храна',
    summary: { en: 'A simple food pause near the central promenade.', bg: 'Лесна пауза за храна край централната алея.' },
    detail: { en: 'Compare current menus before choosing. This is an area idea, not a verified vendor or price.', bg: 'Сравни актуалните менюта, преди да избереш. Това е идея за район, а не проверен обект или цена.' },
    savePlace: { id: 'guide-central-budget-food-window', name: 'Simple food pause', bgName: 'Лесна спирка за храна' },
    searchTerms: { en: 'affordable cheap budget food low cost simple meal place', bg: 'достъпна евтина храна бюджетно място обяд' },
  },
  {
    id: 'place-north', view: 'places', areaId: 'sunny-beach', source: recordById(places, 'north-beach'), bgTitle: 'Северен плаж',
    summary: { en: 'A calmer part of the resort strip.', bg: 'По-спокойна част от курортната ивица.' },
    detail: { en: 'Choose this when you want beach time without starting in the busiest central area.', bg: 'Избери го, ако искаш плаж без началото да е в най-оживения център.' },
    savePlace: recordById(places, 'north-beach'),
  },
  {
    id: 'place-central', view: 'places', areaId: 'sunny-beach', source: recordById(places, 'central-sunny-beach'), bgTitle: 'Централен плаж, Слънчев бряг',
    summary: { en: 'Straightforward beach and promenade access.', bg: 'Удобен достъп до плажа и алеята.' },
    detail: { en: 'A practical first stop if your day stays near the center.', bg: 'Практична първа спирка, ако денят ти е около центъра.' },
    savePlace: recordById(places, 'central-sunny-beach'),
  },
  {
    id: 'place-nessebar', view: 'places', areaId: 'nessebar', source: recordById(places, 'old-nessebar'), bgTitle: 'Старият Несебър',
    summary: { en: 'Walking lanes and sea views on the peninsula.', bg: 'Улици за разходка и морски гледки на полуострова.' },
    detail: { en: 'Give yourself time on foot and expect the approach to be slower in busy periods.', bg: 'Остави време за разходка пеша и предвиди по-бавно пристигане в натоварени периоди.' },
    savePlace: recordById(places, 'old-nessebar'), planRhythm: 'old-town',
  },
  {
    id: 'place-pier', view: 'places', areaId: 'nessebar', source: recordById(places, 'nessebar-old-town-pier'), bgTitle: 'Пристанът на стария Несебър',
    summary: { en: 'A pause by the water beside the old town.', bg: 'Пауза край водата до стария град.' },
    detail: { en: 'Use it as one stop within a walk, not as a separate cross-coast trip.', bg: 'Включи го като спирка в разходката, а не като отделно пътуване по крайбрежието.' },
    savePlace: recordById(places, 'nessebar-old-town-pier'),
  },
  {
    id: 'place-marina', view: 'places', areaId: 'sveti-vlas', source: recordById(places, 'marina-dinevi'), bgTitle: 'Марина Диневи',
    summary: { en: 'A marina walk with a slower evening feel.', bg: 'Разходка край марината с по-спокоен вечерен ритъм.' },
    detail: { en: 'Plan how to return if the walk becomes dinner or a later evening.', bg: 'Планирай връщането, ако разходката прерасне във вечеря или по-късна вечер.' },
    savePlace: recordById(places, 'marina-dinevi'), planRhythm: 'sunset',
  },
  {
    id: 'place-elenite', view: 'places', areaId: 'elenite', source: recordById(places, 'elenite-bay'), bgTitle: 'Залив Елените',
    summary: { en: 'A quiet northern bay for a planned stop.', bg: 'Тих северен залив за планирана спирка.' },
    detail: { en: 'Keep the return in mind before adding another distant stop.', bg: 'Помисли за връщането, преди да добавиш друга далечна спирка.' },
    savePlace: recordById(places, 'elenite-bay'),
  },
  {
    id: 'night-clubs', view: 'night', areaId: 'sunny-beach', source: recordById(nightlife, 'night-clubs'), bgTitle: 'Нощни клубове',
    summary: { en: 'A louder option around the resort and beach-party zones.', bg: 'По-шумен избор около курорта и плажните парти зони.' },
    detail: { en: 'Decide where your group will meet and how you will return before going out.', bg: 'Уговорете къде ще се съберете и как ще се върнете, преди да излезете.' },
    planRhythm: 'night',
    searchTerms: { en: 'night plan party evening return', bg: 'нощен план вечер парти връщане' },
  },
  {
    id: 'night-late-food', view: 'night', areaId: 'sunny-beach', source: recordById(nightlife, 'late-night-food'), bgTitle: 'Храна късно вечер',
    summary: { en: 'A practical pause on the way back.', bg: 'Практична пауза по пътя обратно.' },
    detail: { en: 'Use food and water as a checkpoint, then keep the return simple.', bg: 'Използвай храната и водата като кратка спирка, после се върни по най-простия начин.' },
  },
  {
    id: 'night-cocktails', view: 'night', areaId: 'sveti-vlas', source: recordById(nightlife, 'chill-cocktail-bars'), bgTitle: 'Спокойни коктейл барове',
    summary: { en: 'A slower evening near marina or hotel areas.', bg: 'По-бавна вечер край марината или хотелските зони.' },
    detail: { en: 'Check how you will get back if you stay outside your own area.', bg: 'Провери как ще се върнеш, ако останеш извън района, в който нощуваш.' },
  },
  {
    id: 'night-live-music', view: 'night', areaId: null, source: recordById(nightlife, 'live-music'), bgTitle: 'Музика на живо',
    summary: { en: 'A less intense alternative to the main clubs.', bg: 'По-спокойна алтернатива на големите клубове.' },
    detail: { en: 'Check the current venue and return options before making it the plan.', bg: 'Провери актуалното място и връщането, преди да го включиш в плана.' },
  },
]

export type GuidePlan = {
  rhythm: PlanRhythm
  route: LocalRoute
  bgTitle: string
  summary: LocalizedGuideText
  returnNote: LocalizedGuideText
  bgStops: readonly string[]
}

export const guidePlans: readonly GuidePlan[] = [
  {
    rhythm: 'beach', route: recordById(routes, 'family-beach-day'), bgTitle: 'Семеен плажен ден',
    summary: { en: 'Keep the day around one beach area and leave space for shade and food.', bg: 'Остани около една плажна зона и предвиди сянка и храна.' },
    returnNote: { en: 'Choose a beach base near your stay instead of crossing the resort repeatedly.', bg: 'Избери плаж близо до мястото, където отсядаш, вместо да прекосяваш курорта многократно.' },
    bgStops: ['Северен плаж', 'Пауза за обяд на сянка', 'Централен плаж, Слънчев бряг', 'Ранна вечерна разходка по алеята'],
  },
  {
    rhythm: 'old-town', route: recordById(routes, 'history-walk-in-nessebar'), bgTitle: 'Историческа разходка в Несебър',
    summary: { en: 'A walk from the old-town approach to the pier, lanes, and sea edge.', bg: 'Разходка от подхода към стария град през пристана и улиците до морския бряг.' },
    returnNote: { en: 'Allow extra time for the approach and the return when the area is busy.', bg: 'Остави повече време за пристигане и връщане, когато районът е натоварен.' },
    bgStops: ['Подход към паркирането в Несебър', 'Пристанът на стария Несебър', 'Улиците на стария Несебър', 'Гледка край морската стена'],
  },
  {
    rhythm: 'sunset', route: recordById(routes, 'sunset-and-dinner-route'), bgTitle: 'Залез и вечеря',
    summary: { en: 'Start with a view, then stay near the marina for a slower evening.', bg: 'Започни с гледка, после остани край марината за по-бавна вечер.' },
    returnNote: { en: 'This example crosses areas. Check your return before committing to dinner away from your stay.', bg: 'Този пример пресича райони. Провери връщането, преди да останеш за вечеря далеч от нощувката си.' },
    bgStops: ['Гледка край Свети Влас', 'Марина Диневи', 'Вечеря край водата', 'Спокойно място за напитка'],
  },
  {
    rhythm: 'night', route: recordById(routes, 'party-night-route'), bgTitle: 'Вечерен маршрут',
    summary: { en: 'Eat first, choose the louder south-side stretch, then head back directly.', bg: 'Хапни първо, избери по-шумната южна част и после се върни направо.' },
    returnNote: { en: 'Agree on a meeting point and return option before the first stop, especially if staying outside Sunny Beach.', bg: 'Уговорете място за среща и начин за връщане преди първата спирка, особено ако нощувате извън Слънчев бряг.' },
    bgStops: ['Вечеря близо до центъра', 'Плажни барове', 'Зона Какао Бийч', 'Храна късно вечер'],
  },
]

export function planForRhythm(rhythm: PlanRhythm) {
  return guidePlans.find((plan) => plan.rhythm === rhythm) ?? guidePlans[0]
}

export function planStops(plan: GuidePlan, language: Language) {
  return plan.route.stops.map((stop, index) => language === 'bg' ? plan.bgStops[index] ?? stop : stop)
}

export function searchGuideEntries(query: string): DiscoverEntry[] {
  const words = query.toLocaleLowerCase().trim().split(/\s+/).filter(Boolean)
  if (!words.length) return []

  return discoverEntries.filter((entry) => {
    const haystack = [
      entryTitle(entry, 'en'), entryTitle(entry, 'bg'),
      entry.summary.en, entry.summary.bg, entry.detail.en, entry.detail.bg,
      entry.searchTerms?.en, entry.searchTerms?.bg,
    ].filter(Boolean).join(' ').toLocaleLowerCase()
    return words.every((word) => haystack.includes(word))
  })
}
