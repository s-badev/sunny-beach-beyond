import type { AreaId, LocalizedGuideText } from '../lib/guideContent'

export type AreaStory = {
  chapter: LocalizedGuideText
  fact?: LocalizedGuideText
  summary: LocalizedGuideText
  profile: LocalizedGuideText
  activities: readonly LocalizedGuideText[]
  forWhom: LocalizedGuideText
}

// The chapter and Discover profile share one editorial source. Claim sources and
// publication caveats are recorded in docs/baseline.md.
export const areaStories: Record<AreaId, AreaStory> = {
  'sunny-beach': {
    chapter: {
      en: 'Approximately 8 km of sandy beach make room for swimming, water sports and beach bars. Restaurants and clubs give the resort a livelier evening pace; choose your stretch before planning the rest of the day.',
      bg: 'Приблизително 8 км пясъчен плаж оставят място за плуване, водни спортове и плажни барове. Ресторантите и клубовете носят по-оживени вечери; избери своята част от курорта, преди да подредиш деня.',
    },
    fact: { en: '≈ 8 km of sand', bg: '≈ 8 км пясъчен плаж' },
    summary: {
      en: 'A long sandy resort with beach activity and lively evenings.',
      bg: 'Дълъг пясъчен курорт с плажни занимания и оживени вечери.',
    },
    profile: {
      en: 'Sunny Beach stretches along approximately 8 km of sand, so your choice of area changes the feel of the day. The central resort offers quick access to beach bars, water sports and places to eat; other stretches may suit a slower beach visit. Restaurants, clubs and parties give the evening its own energy, especially in the busy season. Start with the beach or activity you want, then check the exact access point and the route back to your accommodation. Opening hours, activities and prices change, so confirm them locally before making a plan.',
      bg: 'Слънчев бряг се простира по приблизително 8 км пясък, затова изборът на район променя ритъма на деня. В централната част лесно ще намериш плажни барове, водни спортове и места за хапване; друга част може да подхожда на по-бавен плажен ден. Ресторантите, клубовете и партитата дават свой облик на вечерта, особено в силния сезон. Започни с плажа или заниманието, което търсиш, после провери точния достъп и пътя обратно до мястото за настаняване. Работното време, дейностите и цените се променят — потвърди ги на място.',
    },
    activities: [
      { en: 'Beach time and water sports', bg: 'Плаж и водни спортове' },
      { en: 'Beach bars and restaurants', bg: 'Плажни барове и ресторанти' },
      { en: 'Clubs and evening entertainment', bg: 'Клубове и вечерни забавления' },
    ],
    forWhom: {
      en: 'For visitors who want many daytime and evening choices within one resort.',
      bg: 'За хора, които искат много дневни и вечерни възможности в един курорт.',
    },
  },
  nessebar: {
    chapter: {
      en: 'Walk through a town with over 3,000 years of history. Ancient remains, medieval churches and traditional houses sit beside the sea; the Old Town joined the UNESCO World Heritage List in 1983.',
      bg: 'Разходи се из град с над 3000 години история. Антични останки, средновековни църкви и традиционни къщи се редят край морето; Старият град е вписан в списъка на ЮНЕСКО през 1983 г.',
    },
    fact: { en: 'UNESCO · 1983', bg: 'ЮНЕСКО · 1983 г.' },
    summary: {
      en: 'Historic streets, churches and sea views on the old peninsula.',
      bg: 'Стари улици, църкви и морски гледки на стария полуостров.',
    },
    profile: {
      en: 'The Old Town of Nessebar holds more than 3,000 years of history on a peninsula beside the sea. Ancient remains, medieval churches and traditional houses make the walk rewarding even without a fixed route. UNESCO inscribed the historic town on its World Heritage List in 1983. Leave time to look closely at the streets and building details, then reach the waterfront for a different view of the town. The approach and narrow lanes can be busy in season, so allow space in your day rather than treating this as a quick photo stop. Check current museum access locally.',
      bg: 'Старият Несебър събира над 3000 години история на полуостров край морето. Античните останки, средновековните църкви и традиционните къщи правят разходката интересна и без зададен маршрут. ЮНЕСКО вписва историческия град в списъка на световното наследство през 1983 г. Остави време да разгледаш улиците и детайлите по сградите, после излез на брега за друг поглед към града. Подходът и тесните улици могат да бъдат натоварени през сезона, затова не планирай посещението като бърза снимка. Провери актуалния достъп до музеите на място.',
    },
    activities: [
      { en: 'Explore the old streets and heritage details', bg: 'Разгледай старите улици и историческите детайли' },
      { en: 'Walk by the waterfront', bg: 'Разходи се край водата' },
      { en: 'Check current museum access', bg: 'Провери достъпа до музеите' },
    ],
    forWhom: {
      en: 'For curious walkers who enjoy history and time by the sea.',
      bg: 'За любопитни пешеходци, които обичат история и време край морето.',
    },
  },
  'sveti-vlas': {
    chapter: {
      en: 'Below the Balkan Mountains, Sveti Vlas brings together beaches, holiday complexes and Marina Dinevi. Walk by the boats or find a table with a sea view; ask locally about yacht trips before planning one.',
      bg: 'Под Стара планина Свети Влас събира плажове, ваканционни комплекси и Марина Диневи. Разходи се край лодките или потърси маса с морска гледка; провери на място възможностите за яхтена разходка.',
    },
    fact: { en: '300 marina berths', bg: '300 места в марината' },
    summary: {
      en: 'Beaches and a marina below the Balkan Mountains.',
      bg: 'Плажове и марина под Стара планина.',
    },
    profile: {
      en: 'Sveti Vlas sits where the Balkan Mountains meet the Black Sea. Its beaches and holiday complexes share the coast with Marina Dinevi, whose official site describes 300 yacht berths. A walk around the marina and a meal with a sea view can shape an easy afternoon or evening. If a yacht trip interests you, ask locally about current operators, availability and weather before committing; no particular departure is assumed here. Choose the beach or marina as your main stop, then check how you will return, especially if dinner runs late. Conditions and opening times vary through the season.',
      bg: 'Свети Влас е там, където Стара планина среща Черно море. Край плажовете и ваканционните комплекси е Марина Диневи; според официалния ѝ сайт тя има 300 места за яхти. Разходка край марината и вечеря с морска гледка могат да оформят следобеда или вечерта. Ако искаш разходка с яхта, попитай на място за актуални оператори, свободни места и време; тук не обещаваме конкретно отплаване. Избери плажа или марината за основна спирка, после провери връщането, особено ако вечерята се проточи. Условията и работното време се променят през сезона.',
    },
    activities: [
      { en: 'Beach time and marina walks', bg: 'Плаж и разходка край марината' },
      { en: 'Dining with a sea view', bg: 'Вечеря с морска гледка' },
      { en: 'Ask locally about yacht trips', bg: 'Попитай на място за яхтени разходки' },
    ],
    forWhom: {
      en: 'For visitors who want a beach day with a marina walk or meal.',
      bg: 'За хора, които искат плажен ден с разходка или вечеря край марината.',
    },
  },
  elenite: {
    chapter: {
      en: 'Elenite sits on the coast below the southern slopes of the Balkan Mountains. Greenery and holiday development frame a slower day here; check current access and services before making the journey.',
      bg: 'Елените е на брега под южните склонове на Стара планина. Зеленината и ваканционното застрояване оформят място за по-бавен ден; провери актуалния достъп и услугите, преди да тръгнеш.',
    },
    summary: {
      en: 'A coastal holiday complex below green mountain slopes.',
      bg: 'Крайбрежен ваканционен комплекс под зелени планински склонове.',
    },
    profile: {
      en: 'Elenite is a holiday complex on the coast below the southern slopes of the eastern Balkan Mountains. Green hills and the built holiday area give it a different setting from the busier centre of Sunny Beach. It may suit a day with fewer stops and more time in one place. Plan the journey and return before setting out, and check the current status of beach access, accommodation and services directly with local providers. Historical descriptions of the complex do not establish what is open today. This guide does not assume access to trails, excursions or a particular hotel facility.',
      bg: 'Елените е ваканционен комплекс на брега под южните склонове на източна Стара планина. Зелените хълмове и курортното застрояване му дават различна среда от оживения център на Слънчев бряг. Подходящ е за ден с по-малко спирки и повече време на едно място. Планирай пътя и връщането, преди да тръгнеш, и провери актуалния достъп до плажа, настаняването и услугите директно при местните доставчици. Старите описания на комплекса не показват какво работи днес. Този гид не предполага достъп до пътеки, екскурзии или конкретни хотелски удобства.',
    },
    activities: [
      { en: 'Plan a slower coastal day', bg: 'Планирай по-бавен ден край брега' },
      { en: 'Check current beach access and services', bg: 'Провери достъпа до плажа и услугите' },
    ],
    forWhom: {
      en: 'For visitors who prefer one planned coastal stop to a packed itinerary.',
      bg: 'За хора, които предпочитат една планирана крайбрежна спирка пред натоварена програма.',
    },
  },
}
