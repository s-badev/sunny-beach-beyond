import type { LocalizedGuideText } from '../lib/guideContent'

export { getAnswer, type GuessAnswer } from './guessData'

// "Meet Sunny Beach": twenty made-up characters from the resort, each at their own spot.
// Questions and approved answers are loaded from Supabase (with a bundled JSON fallback) in guessData.ts.
// Nothing here is a real person or a verified venue.

export type CharacterTone = 'calm' | 'warm' | 'playful' | 'serious'
export type CharacterGender = 'm' | 'f'

export type MeetCharacter = {
  id: string
  gender: CharacterGender
  name: LocalizedGuideText
  /** What they do, e.g. "The lifeguard". */
  craft: LocalizedGuideText
  age: number
  /** Where you meet them, in words. */
  place: LocalizedGuideText
  tone: CharacterTone
  /** The Discover record (guideContent id) of the place they are tied to. */
  entryId: string
  /** "The practical truth": the one useful thing this character knows. */
  truth: LocalizedGuideText
  /** Release wave (1: first twelve, 2: the other eight). */
  wave: 1 | 2
  /** Optional portrait URL. Without one, src/assets/characters/<id>.webp is used if it exists. */
  portrait?: string
}

export const meetCharacters: readonly MeetCharacter[] = [
  {
    id: 'dancho', gender: 'm', wave: 1, tone: 'calm', age: 27, entryId: 'beach-central',
    name: { bg: 'Данчо', en: 'Dancho' },
    craft: { bg: 'Спасителят', en: 'The lifeguard' },
    place: { bg: 'Кулата, Централен плаж', en: 'Tower, Central Beach' },
    truth: { bg: 'Флагове, къде е безопасно за плуване и кога е натоварено.', en: 'Flags, where it is safe to swim and when it gets busy.' },
  },
  {
    id: 'ruska', gender: 'f', wave: 1, tone: 'warm', age: 71, entryId: 'place-central',
    name: { bg: 'Баба Руска', en: 'Granny Ruska' },
    craft: { bg: 'Дава квартири от 1985 г.', en: 'Has rented rooms since 1985' },
    place: { bg: 'Пейката на алеята', en: 'The bench on the promenade' },
    truth: { bg: 'Как се избира частна стая и какво да питаш, преди да платиш.', en: 'How to choose a private room and what to ask before you pay.' },
  },
  {
    id: 'mitko', gender: 'm', wave: 1, tone: 'playful', age: 58, entryId: 'place-central',
    name: { bg: 'Бай Митьо', en: 'Bai Mitko' },
    craft: { bg: 'Таксиметров шофьор', en: 'Taxi driver' },
    place: { bg: 'Стоянката в центъра', en: 'The taxi stand downtown' },
    truth: { bg: 'Цени до Несебър и Свети Влас и как да се прибереш.', en: 'Fares to Nessebar and Sveti Vlas and how to get back.' },
  },
  {
    id: 'krasi', gender: 'm', wave: 1, tone: 'playful', age: 49, entryId: 'place-central',
    name: { bg: 'Краси', en: 'Krasi' },
    craft: { bg: 'Шофьор на влакчето', en: 'Tourist train driver' },
    place: { bg: 'Алеята', en: 'The promenade' },
    truth: { bg: 'Цена, докъде стига и кога е удобно с деца.', en: 'Price, how far it goes and when it suits kids.' },
  },
  {
    id: 'zhoro', gender: 'm', wave: 1, tone: 'playful', age: 34, entryId: 'night-late-food',
    name: { bg: 'Жоро', en: 'Zhoro' },
    craft: { bg: 'Продавач на дюнер', en: 'Kebab seller' },
    place: { bg: 'Късна храна', en: 'Late-night food' },
    truth: { bg: 'Какво е отворено нощем и какво струва.', en: 'What is open at night and what it costs.' },
  },
  {
    id: 'kolyo', gender: 'm', wave: 1, tone: 'playful', age: 29, entryId: 'night-clubs',
    name: { bg: 'Кольо', en: 'Kolyo' },
    craft: { bg: 'Викач пред заведение', en: 'Restaurant barker' },
    place: { bg: 'Оживената улица', en: 'The busy street' },
    truth: { bg: 'Как работи „влез при нас“ и как да не се хванеш на меню със снимки.', en: 'How “come in” works and how not to fall for a photo menu.' },
  },
  {
    id: 'iveta', gender: 'f', wave: 1, tone: 'playful', age: 26, entryId: 'night-clubs',
    name: { bg: 'Ивета', en: 'Iveta' },
    craft: { bg: 'Танцьорка в Beach Bar', en: 'Beach Bar dancer' },
    place: { bg: 'Бар на плажа', en: 'A beach bar' },
    truth: { bg: 'Кога почва вечерта на плажа и как е след залез.', en: 'When the evening starts on the beach and how it feels after sunset.' },
  },
  {
    id: 'vladi', gender: 'm', wave: 1, tone: 'playful', age: 31, entryId: 'night-cocktails',
    name: { bg: 'Влади', en: 'Vladi' },
    craft: { bg: 'Барман', en: 'Bartender' },
    place: { bg: 'Коктейл бар', en: 'A cocktail bar' },
    truth: { bg: 'Как да избереш бар и къде е по-тихо.', en: 'How to pick a bar and where it is quieter.' },
  },
  {
    id: 'stoyan', gender: 'm', wave: 1, tone: 'calm', age: 55, entryId: 'place-pier',
    name: { bg: 'Капитан Стоян', en: 'Captain Stoyan' },
    craft: { bg: 'Корабче Слънчев бряг–Несебър', en: 'Boat Sunny Beach–Nessebar' },
    place: { bg: 'Пристанът', en: 'The harbor' },
    truth: { bg: 'Разписание, вятър и как се връщаш.', en: 'Schedule, wind and how you get back.' },
  },
  {
    id: 'mariana', gender: 'f', wave: 1, tone: 'calm', age: 44, entryId: 'place-nessebar',
    name: { bg: 'Мариана', en: 'Mariana' },
    craft: { bg: 'Екскурзоводка', en: 'Tour guide' },
    place: { bg: 'Стария Несебър', en: 'Old Nessebar' },
    truth: { bg: 'Какво си струва в стария град и колко време ти трябва.', en: 'What is worth it in the old town and how much time you need.' },
  },
  {
    id: 'sashko', gender: 'm', wave: 1, tone: 'warm', age: 52, entryId: 'beach-north',
    name: { bg: 'Сашко', en: 'Sashko' },
    craft: { bg: 'Човекът с чадърите', en: 'The umbrella man' },
    place: { bg: 'Северен плаж', en: 'North Beach' },
    truth: { bg: 'Чадър и шезлонг: цена и къде е зоната без наем.', en: 'Umbrella and sunbed: price and where the no-rental zone is.' },
  },
  {
    id: 'neli', gender: 'f', wave: 1, tone: 'playful', age: 24, entryId: 'place-simple-food',
    name: { bg: 'Нели', en: 'Neli' },
    craft: { bg: 'Сезонна работничка', en: 'Seasonal worker' },
    place: { bg: 'Таверна на сянка', en: 'A shaded tavern' },
    truth: { bg: 'Къде се храни персоналът и кои места са истински.', en: 'Where the staff eat and which places are real.' },
  },
  {
    id: 'pepi', gender: 'm', wave: 2, tone: 'playful', age: 38, entryId: 'place-central',
    name: { bg: 'Пепи', en: 'Pepi' },
    craft: { bg: 'Фотограф с папагал', en: 'Photographer with a parrot' },
    place: { bg: 'Алеята', en: 'The promenade' },
    truth: { bg: 'Питай цената преди снимката; можеш спокойно да откажеш.', en: 'Ask the price before the photo; you can politely decline.' },
  },
  {
    id: 'borko', gender: 'm', wave: 2, tone: 'serious', age: 30, entryId: 'beach-south',
    name: { bg: 'Борко', en: 'Borko' },
    craft: { bg: 'Инструктор по водни спортове', en: 'Water sports instructor' },
    place: { bg: 'Пункт за джетове', en: 'Jet ski point' },
    truth: { bg: 'Депозит, документ и какво да провериш преди да подпишеш.', en: 'Deposit, ID and what to check before you sign.' },
  },
  {
    id: 'petko', gender: 'm', wave: 2, tone: 'warm', age: 61, entryId: 'place-marina',
    name: { bg: 'Петко', en: 'Petko' },
    craft: { bg: 'Собственик на семеен хотел', en: 'Family hotel owner' },
    place: { bg: 'Свети Влас', en: 'Sveti Vlas' },
    truth: { bg: 'Закуска, паркинг, тишина и директна резервация.', en: 'Breakfast, parking, quiet and booking directly.' },
  },
  {
    id: 'valya', gender: 'f', wave: 2, tone: 'calm', age: 48, entryId: 'beach-elenite',
    name: { bg: 'Валя', en: 'Valya' },
    craft: { bg: 'Домакиня в Елените', en: 'Host in Elenite' },
    place: { bg: 'Елените', en: 'Elenite' },
    truth: { bg: 'Спокойствие и честно: провери състоянието на плажа и достъпа.', en: 'Calm, and honestly: check the current state of the beach and access.' },
  },
  {
    id: 'diana', gender: 'f', wave: 2, tone: 'serious', age: 41, entryId: 'area-sunny-beach',
    name: { bg: 'Диана', en: 'Diana' },
    craft: { bg: 'Фармацевтка', en: 'Pharmacist' },
    place: { bg: 'Денонощна аптека', en: 'Night pharmacy' },
    truth: { bg: 'Слънце, стомах и кога се звъни на 112.', en: 'Sun, stomach and when to call 112.' },
  },
  {
    id: 'yavor', gender: 'm', wave: 2, tone: 'playful', age: 45, entryId: 'place-central',
    name: { bg: 'Явор', en: 'Yavor' },
    craft: { bg: 'Карикатурист', en: 'Caricaturist' },
    place: { bg: 'Алеята вечер', en: 'The promenade at night' },
    truth: { bg: 'Колко трае рисунката и цената се казва предварително.', en: 'How long a drawing takes; the price is stated up front.' },
  },
  {
    id: 'niki', gender: 'm', wave: 2, tone: 'calm', age: 36, entryId: 'place-central',
    name: { bg: 'Ники', en: 'Niki' },
    craft: { bg: 'Татуист', en: 'Tattoo artist' },
    place: { bg: 'Студио край централната алея', en: 'Studio near the main promenade' },
    truth: { bg: 'Татуист със студио в уличка около централната алея. Спокоен, с лек хумор.', en: 'A tattoo artist with a small studio on a side street near the main promenade. Calm, with a light sense of humor.' },
  },
  {
    id: 'david', gender: 'm', wave: 2, tone: 'warm', age: 63, entryId: 'area-sunny-beach',
    name: { bg: 'Дейвид', en: 'David' },
    craft: { bg: 'Англичанин, живее тук целогодишно', en: 'Englishman living here all year' },
    place: { bg: 'Кафе извън сезона', en: 'An off-season café' },
    truth: { bg: 'Как изглежда курортът през май и октомври.', en: 'What the resort is like in May and October.' },
  },
]

// Portrait files are picked up by name: drop src/assets/characters/<id>.webp in and it replaces the tile.
const portraitFiles = import.meta.glob<string>('../assets/characters/*.webp', { eager: true, query: '?url', import: 'default' })

export function portraitFor(character: MeetCharacter): string | null {
  return character.portrait ?? portraitFiles[`../assets/characters/${character.id}.webp`] ?? null
}
