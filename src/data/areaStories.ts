import type { AreaId, LocalizedGuideText } from '../lib/guideContent'

import { copy, type CopyKey } from '../i18n/copy'

export type AreaSource = { label: LocalizedGuideText; url: string; checkedAt: string }
export type AreaFact = { id: string; value: LocalizedGuideText; label: LocalizedGuideText; source: AreaSource; countTo?: number }
export type AreaHistoryPoint = { period: LocalizedGuideText; text: LocalizedGuideText; source: AreaSource }
export type AreaCopyPart = { key: CopyKey; sources: readonly AreaSource[]; kind?: 'editorial' }
export type AreaCopyParts = { lead: AreaCopyPart; profile?: readonly AreaCopyPart[]; todo?: readonly AreaCopyPart[]; forWhom?: AreaCopyPart; practicalNote?: AreaCopyPart }

export type AreaStory = {
  chapter: LocalizedGuideText
  fact?: LocalizedGuideText
  summary: LocalizedGuideText
  lead: LocalizedGuideText
  facts: readonly AreaFact[]
  profile?: LocalizedGuideText
  todo: readonly LocalizedGuideText[]
  forWhom?: LocalizedGuideText
  practicalNote?: LocalizedGuideText
  nightlife?: { text: LocalizedGuideText; source: AreaSource }
  history?: readonly AreaHistoryPoint[]
  sources: readonly AreaSource[]
  checkedAt: string
  copyParts?: AreaCopyParts
}

// Dates record actual editorial source inspection, independently of media rights.
const checkedAt = '2026-10-02'
const sunnyWiki: AreaSource = { label: { bg: 'Уикипедия: Слънчев бряг', en: 'Wikipedia: Sunny Beach' }, url: 'https://bg.wikipedia.org/wiki/Слънчев_бряг', checkedAt }
const sunnyHistory: AreaSource = { label: { bg: 'Черноморие: история на Слънчев бряг', en: 'Chernomorie: Sunny Beach history' }, url: 'https://chernomorie-bg.com/post/za-kurorta-slanchev-bryag-65-g-po-kasno-interesno-i-ne-mnogo-izvestno-2822', checkedAt }
const nessebarMinistry: AreaSource = { label: { bg: 'Министерство на туризма: Несебър', en: 'Ministry of Tourism: Nessebar' }, url: 'https://www.tourism.government.bg/bg/tourist-destinations/2308/2457', checkedAt }
const nessebarChurches: AreaSource = { label: { bg: 'Компас Медия: Старият Несебър', en: 'Compass Media: Old Nessebar' }, url: 'https://www.compassmedia.bg/stariyat-grad-nesebar-chast-ot-yunesko/', checkedAt }
const nessebarAntiquity: AreaSource = { label: { bg: 'Православието: история на Несебър', en: 'Pravoslavieto: Nessebar history' }, url: 'https://www.pravoslavieto.com/hramove/nesebar/index.htm', checkedAt }
const marina: AreaSource = { label: { bg: 'Марина Диневи: официален сайт', en: 'Marina Dinevi: official site' }, url: 'https://www.marinadinevi.bg/en/', checkedAt }
const eleniteGeography: AreaSource = { label: { bg: 'Уикипедия: Елените', en: 'Wikipedia: Elenite' }, url: 'https://bg.wikipedia.org/wiki/Елените', checkedAt }
const eleniteVila: AreaSource = { label: { bg: 'Вила.бг: Елените', en: 'Vila.bg: Elenite' }, url: 'https://vila.bg/blog/elenite', checkedAt }
const eleniteKamynite: AreaSource = { label: { bg: 'Хотел Камъните: Елените', en: 'Hotel Kamynite: Elenite' }, url: 'https://hotelkamynite.com/bg/razvlecheniya/gradski-razhodki/k.k.-elenite', checkedAt }
const eleniteAmore: AreaSource = { label: { bg: 'Хотел Аморе: Елените', en: 'Hotel Amore: Elenite' }, url: 'https://www.hotelamore.bg/?page_id=cp-225&lng=bg-BG', checkedAt }
const eleniteMirela: AreaSource = { label: { bg: 'Мирела: Елените', en: 'Mirela: Elenite' }, url: 'https://www.mirela.bg/prodava-imoti/%D0%BA-%D0%BA-%D0%95%D0%BB%D0%B5%D0%BD%D0%B8%D1%82%D0%B5-zxc19q5939.html', checkedAt }
const eleniteTrail: AreaSource = { label: { bg: 'Уикипедия: Ком–Емине', en: 'Wikipedia: Kom–Emine' }, url: 'https://en.wikipedia.org/wiki/Kom%E2%80%93Emine', checkedAt }
const eleniteFloodGallery: AreaSource = { label: { bg: 'БТА: Елените, 3 октомври 2025', en: 'BTA: Elenite, 3 October 2025' }, url: 'https://www.bta.bg/bg/galleries/bulgaria/436531', checkedAt }
const eleniteFloodReport: AreaSource = { label: { bg: 'БТА: наводнението в Елените', en: 'BTA: Elenite flood report' }, url: 'https://www.bta.bg/en/news/bulgaria/980596-three-killed-in-flood-hit-resort-of-elenite', checkedAt }

// Elenite text lives in copy.ts; these references keep evidence beside each clause.
const eleniteCopyParts = {
  lead: { key: 'discover.eleniteLead', sources: [eleniteGeography, eleniteKamynite] },
  profile: [
    { key: 'discover.eleniteProfilePark', sources: [eleniteVila, eleniteKamynite] },
    { key: 'discover.eleniteProfileVlas', sources: [eleniteKamynite, eleniteAmore, eleniteMirela] },
    { key: 'discover.eleniteProfileNessebar', sources: [eleniteMirela] },
    { key: 'discover.eleniteProfileCape', sources: [eleniteVila, eleniteMirela] },
  ],
  todo: [
    { key: 'discover.eleniteTodoBeach', sources: [eleniteVila, eleniteKamynite] },
    { key: 'discover.eleniteTodoCape', sources: [eleniteVila, eleniteGeography, eleniteTrail] },
  ],
  forWhom: { key: 'discover.eleniteForWhom', sources: [eleniteVila], kind: 'editorial' },
  practicalNote: { key: 'discover.elenitePractical', sources: [eleniteFloodGallery, eleniteFloodReport] },
} satisfies AreaCopyParts
const fromCopyParts = (parts: readonly AreaCopyPart[]): LocalizedGuideText => ({
  bg: parts.map(part => copy.bg[part.key]).join(' '),
  en: parts.map(part => copy.en[part.key]).join(' '),
})

// Keep chapter/fact/summary copy consumed by the homepage and Plan unchanged.
// Discover details extend this same source rather than duplicate it.
export const areaStories: Record<AreaId, AreaStory> = {
  'sunny-beach': {
    chapter: {
      en: 'Over 6 km of sandy beach make room for swimming, water sports and beach bars. Restaurants and clubs give the resort a livelier evening pace; choose your stretch before planning the rest of the day.',
      bg: 'Над 6 км пясъчен плаж оставят място за плуване, водни спортове и плажни барове. Ресторантите и клубовете носят по-оживени вечери; избери своята част от курорта, преди да подредиш деня.',
    },
    fact: { en: 'over 6 km of sand', bg: 'над 6 км пясъчен плаж' },
    summary: {
      en: 'A long sandy resort with beach activity and lively evenings.',
      bg: 'Дълъг пясъчен курорт с плажни занимания и оживени вечери.',
    },
    lead: { bg: 'Пясъчен плаж, водни спортове и вечерни забавления край Несебърския залив.', en: 'A sandy beach, water sports and evening entertainment by Nessebar Bay.' },
    facts: [
      { id: 'beach-length', value: { bg: 'над 6 км', en: 'over 6 km' }, label: { bg: 'плажна ивица', en: 'of beach' }, source: sunnyWiki },
      { id: 'construction', value: { bg: '1958', en: '1958' }, label: { bg: 'начало на изграждането', en: 'construction began' }, source: sunnyHistory },
      { id: 'first-blue-flag', value: { bg: '1995', en: '1995' }, label: { bg: 'първи Син флаг в България', en: "Bulgaria’s first Blue Flag" }, source: sunnyWiki },
    ],
    profile: {
      bg: 'Курортът се изгражда от 1958 г. край Несебърския залив. Плажът е с фин пясък и дължина над 6 км. Денят може да включва плуване, сърфинг или водни ски, а ресторантите и баровете допълват възможностите за почивка. Избери плажните занимания, които ти подхождат, и остави време за разходка край морето.',
      en: 'Construction of the resort began in 1958 beside Nessebar Bay. Its fine sandy beach extends over 6 km. A day can include swimming, surfing or water skiing, with restaurants and bars adding to the choices. Pick the beach activities that suit you and leave time for a walk by the sea.',
    },
    todo: [
      { en: 'Beach time and water sports', bg: 'Плаж и водни спортове' },
      { en: 'A walk by the sea', bg: 'Разходка край морето' },
      { en: 'An evening at the resort’s bars and restaurants', bg: 'Вечер в баровете и ресторантите на курорта' },
    ],
    forWhom: {
      en: 'Beach activities and evenings out in a resort setting.',
      bg: 'Плажни занимания и вечерни излизания в курортна среда.',
    },
    nightlife: { text: { bg: 'Барове, ресторанти и вечерни забавления допълват плажния ден.', en: 'Bars, restaurants and evening entertainment complement a day at the beach.' }, source: sunnyWiki },
    practicalNote: { bg: 'Реши как ще се прибереш, преди да излезеш вечер.', en: 'Decide how you will get back before heading out for the evening.' },
    sources: [sunnyWiki, sunnyHistory], checkedAt,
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
    lead: { bg: 'Град с над 3000 години история на малък полуостров. Старият Несебър е в списъка на ЮНЕСКО от 1983 г.', en: 'A town with over 3,000 years of history on a small peninsula. Old Nessebar has been on the UNESCO list since 1983.' },
    facts: [
      { id: 'history', value: { bg: 'над 3000', en: 'over 3,000' }, label: { bg: 'години история', en: 'years of history' }, source: nessebarMinistry },
      { id: 'unesco', value: { bg: '1983', en: '1983' }, label: { bg: 'в списъка на ЮНЕСКО', en: 'UNESCO World Heritage' }, source: nessebarMinistry },
      { id: 'peninsula', value: { bg: 'около 850 м', en: 'about 850 m' }, label: { bg: 'дължина на полуострова', en: 'peninsula length' }, source: nessebarMinistry },
    ],
    profile: {
      bg: 'Старият град заема полуостров, дълъг около 850 м. Археологическият музей при входа представя находки от различни периоди, а останките от крепостната стена пазят следи от укрепленията. Църквите „Свети Стефан“ и „Света София“ са познати като Новата и Старата митрополия. Разгледай улиците, църквите и крайбрежието пеша, с време за детайлите.',
      en: 'The Old Town occupies a peninsula about 850 m long. The Archaeological Museum near its entrance presents finds from different periods, while surviving walls preserve traces of the fortifications. The churches of St Stephen and St Sophia are known as the New and Old Metropolitan churches. Explore the streets, churches and waterfront on foot, allowing time for the details.',
    },
    todo: [
      { en: 'Walk through the Old Town', bg: 'Разходка из Стария град' },
      { en: 'The churches of St Stephen and St Sophia', bg: 'Църквите „Свети Стефан“ и „Света София“' },
      { en: 'The Archaeological Museum', bg: 'Археологическият музей' },
      { en: 'The surviving fortress walls and waterfront', bg: 'Останките от крепостната стена и крайбрежието' },
    ],
    forWhom: {
      en: 'History, photography and an unhurried walk.',
      bg: 'История, фотография и бавна разходка.',
    },
    history: [
      { period: { bg: 'Античност', en: 'Antiquity' }, text: { bg: 'Гръцкият град-държава Месамбрия.', en: 'The Greek city-state of Mesambria.' }, source: nessebarAntiquity },
      { period: { bg: 'Средновековие', en: 'Middle Ages' }, text: { bg: 'Градът е наричан Месемврия.', en: 'The town was called Mesemvria.' }, source: nessebarMinistry },
      { period: { bg: '1956', en: '1956' }, text: { bg: 'Старият град е обявен за архитектурно-исторически резерват.', en: 'The Old Town was declared an architectural and historical reserve.' }, source: nessebarMinistry },
      { period: { bg: '1983', en: '1983' }, text: { bg: 'Вписване в списъка на световното наследство на ЮНЕСКО.', en: 'Inscription on the UNESCO World Heritage List.' }, source: nessebarMinistry },
    ],
    sources: [nessebarMinistry, nessebarChurches, nessebarAntiquity], checkedAt,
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
    lead: { bg: 'Марина Диневи и разходка край кея в Свети Влас.', en: 'Marina Dinevi and a walk along the quay in Sveti Vlas.' },
    facts: [
      { id: 'berths', value: { bg: '300', en: '300' }, label: { bg: 'места за яхти', en: 'yacht berths' }, source: marina, countTo: 300 },
      { id: 'piers', value: { bg: '3', en: '3' }, label: { bg: 'основни кея', en: 'main piers' }, source: marina, countTo: 3 },
      { id: 'pontoons', value: { bg: '5', en: '5' }, label: { bg: 'плаващи понтона', en: 'floating pontoons' }, source: marina, countTo: 5 },
    ],
    profile: {
      bg: 'Марина Диневи разполага с 300 места за яхти, три основни кея и пет плаващи понтона според официалния ѝ сайт. Край пристанището има ресторанти и барове. Разходката по кея дава възможност да разгледаш лодките и морето, а гледката към залива може да бъде част от вечерта.',
      en: 'According to its official site, Marina Dinevi has 300 yacht berths, three main piers and five floating pontoons. Restaurants and bars are among the port’s visitor services. A quay walk offers a chance to look at the boats and sea; a view across the bay can form part of the evening.',
    },
    todo: [
      { en: 'A quay walk by the yachts', bg: 'Разходка по кея край яхтите' },
      { en: 'A view across the bay', bg: 'Гледка към залива' },
      { en: 'A yacht trip', bg: 'Разходка с яхта' },
    ],
    forWhom: {
      en: 'Visitors interested in boats, a quay walk and dinner by the sea.',
      bg: 'Хора с интерес към лодките, разходка по кея и вечеря край морето.',
    },
    practicalNote: { bg: 'Провери актуалните оферти на място; условията и цените се сменят всеки сезон.', en: 'Check current offers locally; terms and prices change with the season.' },
    sources: [marina], checkedAt,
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
    lead: fromCopyParts([eleniteCopyParts.lead]),
    facts: [],
    profile: fromCopyParts(eleniteCopyParts.profile),
    todo: eleniteCopyParts.todo.map(part => fromCopyParts([part])),
    forWhom: fromCopyParts([eleniteCopyParts.forWhom]),
    practicalNote: fromCopyParts([eleniteCopyParts.practicalNote]),
    sources: [eleniteGeography, eleniteVila, eleniteKamynite, eleniteAmore, eleniteMirela, eleniteTrail, eleniteFloodGallery, eleniteFloodReport], checkedAt,
    copyParts: eleniteCopyParts,
  },
}
