import type { LocalizedGuideText } from '../lib/guideContent'

// "Meet Sunny Beach": twenty made-up characters from the resort, each at their own spot, six questions each,
// plus twelve general questions that three characters answer side by side. Text is the approved copy.
// Nothing here is a real person or a verified venue. No lines are written yet: `answer` is optional and
// stays empty until the answers are approved; the UI shows a placeholder for a question without one.

export type CharacterTone = 'calm' | 'warm' | 'playful' | 'serious'

export type CharacterQuestion = {
  text: LocalizedGuideText
  /** Written after the questions are approved. When present it replaces the placeholder. */
  answer?: LocalizedGuideText
}

export type MeetCharacter = {
  id: string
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
  /** Exactly six. */
  questions: readonly CharacterQuestion[]
}

export type GeneralQuestion = {
  id: string
  text: LocalizedGuideText
  /** The three characters who answer it. */
  characterIds: readonly string[]
}

export const meetCharacters: readonly MeetCharacter[] = [
  {
    id: 'dancho', wave: 1, tone: 'calm', age: 27, entryId: 'beach-central',
    name: { bg: 'Данчо', en: 'Dancho' },
    craft: { bg: 'Спасителят', en: 'The lifeguard' },
    place: { bg: 'Кулата, Централен плаж', en: 'Tower, Central Beach' },
    truth: { bg: 'Флагове, къде е безопасно за плуване и кога е натоварено.', en: 'Flags, where it is safe to swim and when it gets busy.' },
    questions: [
      { text: { bg: 'Какво значат флаговете?', en: 'What do the flags mean?' } },
      { text: { bg: 'Къде е най-безопасно за плуване?', en: 'Where is it safest to swim?' } },
      { text: { bg: 'Кога е най-натоварено на плажа?', en: 'When is the beach busiest?' } },
      { text: { bg: 'Как да наглеждам деца във водата?', en: 'How do I keep an eye on kids in the water?' } },
      { text: { bg: 'Какво да направя, ако някой е в беда във водата?', en: 'What do I do if someone is in trouble in the water?' } },
      { text: { bg: 'Кога е най-хубаво за плуване?', en: 'When is the best time for a swim?' } },
    ],
  },
  {
    id: 'ruska', wave: 1, tone: 'warm', age: 71, entryId: 'place-central',
    name: { bg: 'Баба Руска', en: 'Granny Ruska' },
    craft: { bg: 'Дава квартири от 1985 г.', en: 'Has rented rooms since 1985' },
    place: { bg: 'Пейката на алеята', en: 'The bench on the promenade' },
    truth: { bg: 'Как се избира частна стая и какво да питаш, преди да платиш.', en: 'How to choose a private room and what to ask before you pay.' },
    questions: [
      { text: { bg: 'Как да избера частна стая?', en: 'How do I choose a private room?' } },
      { text: { bg: 'Какво да питам, преди да платя?', en: 'What should I ask before paying?' } },
      { text: { bg: 'Колко е нормална предплатата?', en: 'How much deposit is normal?' } },
      { text: { bg: 'Как да разбера дали стаята е свястна?', en: 'How can I tell the room is decent?' } },
      { text: { bg: 'Какво е било тук преди?', en: 'What was this place like before?' } },
      { text: { bg: 'Къде е тихо за спане?', en: 'Where is it quiet to sleep?' } },
    ],
  },
  {
    id: 'mitko', wave: 1, tone: 'playful', age: 58, entryId: 'place-central',
    name: { bg: 'Бай Митьо', en: 'Bai Mitko' },
    craft: { bg: 'Таксиметров шофьор', en: 'Taxi driver' },
    place: { bg: 'Стоянката в центъра', en: 'The taxi stand downtown' },
    truth: { bg: 'Цени до Несебър и Свети Влас и как да се прибереш.', en: 'Fares to Nessebar and Sveti Vlas and how to get back.' },
    questions: [
      { text: { bg: 'Колко струва такси до Несебър?', en: 'How much is a taxi to Nessebar?' } },
      { text: { bg: 'На какво да внимавам в таксито?', en: 'What should I watch for in a taxi?' } },
      { text: { bg: 'Как да се прибера нощем?', en: 'How do I get home at night?' } },
      { text: { bg: 'Кога е трудно да хванеш такси?', en: 'When is a taxi hard to get?' } },
      { text: { bg: 'По-добре такси или влакче?', en: 'Taxi or tourist train?' } },
      { text: { bg: 'По таксиметър или с пазарене?', en: 'By meter or by haggling?' } },
    ],
  },
  {
    id: 'krasi', wave: 1, tone: 'playful', age: 49, entryId: 'place-central',
    name: { bg: 'Краси', en: 'Krasi' },
    craft: { bg: 'Шофьор на влакчето', en: 'Tourist train driver' },
    place: { bg: 'Алеята', en: 'The promenade' },
    truth: { bg: 'Цена, докъде стига и кога е удобно с деца.', en: 'Price, how far it goes and when it suits kids.' },
    questions: [
      { text: { bg: 'Докъде стига влакчето?', en: 'How far does the train go?' } },
      { text: { bg: 'Колко струва и как се плаща?', en: 'How much is it and how do I pay?' } },
      { text: { bg: 'Удобно ли е с малки деца?', en: 'Is it good with small kids?' } },
      { text: { bg: 'Кога е най-малко чакане?', en: 'When is there the least waiting?' } },
      { text: { bg: 'Къде се качвам и къде слизам?', en: 'Where do I get on and off?' } },
      { text: { bg: 'Какво се вижда по пътя?', en: 'What can I see on the way?' } },
    ],
  },
  {
    id: 'zhoro', wave: 1, tone: 'playful', age: 34, entryId: 'night-late-food',
    name: { bg: 'Жоро', en: 'Zhoro' },
    craft: { bg: 'Продавач на дюнер', en: 'Kebab seller' },
    place: { bg: 'Късна храна', en: 'Late-night food' },
    truth: { bg: 'Какво е отворено нощем и какво струва.', en: 'What is open at night and what it costs.' },
    questions: [
      { text: { bg: 'Какво е отворено нощем?', en: 'What is open at night?' } },
      { text: { bg: 'Как да позная свеж дюнер?', en: 'How can I tell a fresh döner?' } },
      { text: { bg: 'Колко да очаквам да платя?', en: 'What should I expect to pay?' } },
      { text: { bg: 'Какво да хапна след купон?', en: 'What should I eat after a night out?' } },
      { text: { bg: 'Има ли нещо за вегетарианци?', en: 'Is there anything for vegetarians?' } },
      { text: { bg: 'Кога е най-голямата опашка?', en: 'When is the longest queue?' } },
    ],
  },
  {
    id: 'kolyo', wave: 1, tone: 'playful', age: 29, entryId: 'night-clubs',
    name: { bg: 'Кольо', en: 'Kolyo' },
    craft: { bg: 'Викач пред заведение', en: 'Restaurant barker' },
    place: { bg: 'Оживената улица', en: 'The busy street' },
    truth: { bg: 'Как работи „влез при нас“ и как да не се хванеш на меню със снимки.', en: 'How “come in” works and how not to fall for a photo menu.' },
    questions: [
      { text: { bg: 'Какво значи „влез при нас“?', en: 'What does “come in” really mean?' } },
      { text: { bg: 'Как да не се хвана на менюто със снимки?', en: 'How do I avoid the photo-menu trap?' } },
      { text: { bg: 'Как да откажа учтиво?', en: 'How do I say no politely?' } },
      { text: { bg: 'Кога се вика най-много?', en: 'When is the shouting loudest?' } },
      { text: { bg: 'Как да избера заведение?', en: 'How do I pick a place?' } },
      { text: { bg: 'Какво да питам за цената, преди да седна?', en: 'What do I ask about prices before sitting?' } },
    ],
  },
  {
    id: 'iveta', wave: 1, tone: 'playful', age: 26, entryId: 'night-clubs',
    name: { bg: 'Ивета', en: 'Iveta' },
    craft: { bg: 'Танцьорка в beach bar', en: 'Beach bar dancer' },
    place: { bg: 'Бар на плажа', en: 'A beach bar' },
    truth: { bg: 'Кога почва вечерта на плажа и как е след залез.', en: 'When the evening starts on the beach and how it feels after sunset.' },
    questions: [
      { text: { bg: 'Кога почва вечерта на плажа?', en: 'When does the evening start on the beach?' } },
      { text: { bg: 'Какво да облека?', en: 'What should I wear?' } },
      { text: { bg: 'Безопасно ли е на плажа късно?', en: 'Is the beach safe late at night?' } },
      { text: { bg: 'Как да се прибера след бара?', en: 'How do I get home after the bar?' } },
      { text: { bg: 'Колко трае вечерта?', en: 'How long does the evening last?' } },
      { text: { bg: 'Как да избера бар на плажа?', en: 'How do I pick a beach bar?' } },
    ],
  },
  {
    id: 'vladi', wave: 1, tone: 'playful', age: 31, entryId: 'night-cocktails',
    name: { bg: 'Влади', en: 'Vladi' },
    craft: { bg: 'Барман', en: 'Bartender' },
    place: { bg: 'Коктейл бар', en: 'A cocktail bar' },
    truth: { bg: 'Как да избереш бар и къде е по-тихо.', en: 'How to pick a bar and where it is quieter.' },
    questions: [
      { text: { bg: 'Как да избера бар?', en: 'How do I pick a bar?' } },
      { text: { bg: 'Къде е по-тихо?', en: 'Where is it quieter?' } },
      { text: { bg: 'Какво да поръчам, ако не пия много?', en: 'What do I order if I do not drink much?' } },
      { text: { bg: 'Как се чете менюто с цени?', en: 'How do I read a drinks menu and prices?' } },
      { text: { bg: 'Кога е най-добре да дойда?', en: 'When is the best time to come?' } },
      { text: { bg: 'Как да се наслаждавам и да се прибера нормално?', en: 'How do I enjoy the night and get home fine?' } },
    ],
  },
  {
    id: 'stoyan', wave: 1, tone: 'calm', age: 55, entryId: 'place-pier',
    name: { bg: 'Капитан Стоян', en: 'Captain Stoyan' },
    craft: { bg: 'Корабче Слънчев бряг–Несебър', en: 'Boat Sunny Beach–Nessebar' },
    place: { bg: 'Пристанът', en: 'The harbor' },
    truth: { bg: 'Разписание, вятър и как се връщаш.', en: 'Schedule, wind and how you get back.' },
    questions: [
      { text: { bg: 'Колко трае пътуването до Несебър?', en: 'How long is the trip to Nessebar?' } },
      { text: { bg: 'Какво става, ако духа вятър?', en: 'What happens when it is windy?' } },
      { text: { bg: 'Как да се върна?', en: 'How do I get back?' } },
      { text: { bg: 'Кога е най-красиво?', en: 'When is it most beautiful?' } },
      { text: { bg: 'Безопасно ли е с деца?', en: 'Is it safe with children?' } },
      { text: { bg: 'Къде се взема билет?', en: 'Where do I get a ticket?' } },
    ],
  },
  {
    id: 'mariana', wave: 1, tone: 'calm', age: 44, entryId: 'place-nessebar',
    name: { bg: 'Мариана', en: 'Mariana' },
    craft: { bg: 'Екскурзоводка', en: 'Tour guide' },
    place: { bg: 'Стария Несебър', en: 'Old Nessebar' },
    truth: { bg: 'Какво си струва в стария град и колко време ти трябва.', en: 'What is worth it in the old town and how much time you need.' },
    questions: [
      { text: { bg: 'Колко време ми трябва за Стария Несебър?', en: 'How much time do I need for Old Nessebar?' } },
      { text: { bg: 'Кое си струва най-много?', en: 'What is worth seeing the most?' } },
      { text: { bg: 'Кога няма тълпа?', en: 'When is it not crowded?' } },
      { text: { bg: 'Какво да облека за разходка?', en: 'What should I wear for the walk?' } },
      { text: { bg: 'Къде да паркирам?', en: 'Where do I park?' } },
      { text: { bg: 'Има ли нещо за деца?', en: 'Is there anything for kids?' } },
    ],
  },
  {
    id: 'sashko', wave: 1, tone: 'warm', age: 52, entryId: 'beach-north',
    name: { bg: 'Сашко', en: 'Sashko' },
    craft: { bg: 'Човекът с чадърите', en: 'The umbrella man' },
    place: { bg: 'Северен плаж', en: 'North Beach' },
    truth: { bg: 'Чадър и шезлонг: цена и къде е зоната без наем.', en: 'Umbrella and sunbed: price and where the no-rental zone is.' },
    questions: [
      { text: { bg: 'Колко струват чадър и шезлонг?', en: 'How much do an umbrella and a sunbed cost?' } },
      { text: { bg: 'Къде е зоната без наем?', en: 'Where is the zone with no rental?' } },
      { text: { bg: 'Кога се освобождават места?', en: 'When do spots free up?' } },
      { text: { bg: 'Какво да взема от вкъщи?', en: 'What should I bring from home?' } },
      { text: { bg: 'Как да не ме хванат на цената?', en: 'How do I avoid being overcharged?' } },
      { text: { bg: 'Къде има най-много сянка?', en: 'Where is there the most shade?' } },
    ],
  },
  {
    id: 'neli', wave: 1, tone: 'playful', age: 24, entryId: 'place-simple-food',
    name: { bg: 'Нели', en: 'Neli' },
    craft: { bg: 'Сезонна работничка', en: 'Seasonal worker' },
    place: { bg: 'Таверна на сянка', en: 'A shaded tavern' },
    truth: { bg: 'Къде се храни персоналът и кои места са истински.', en: 'Where the staff eat and which places are real.' },
    questions: [
      { text: { bg: 'Къде се храни персоналът?', en: 'Where does the staff eat?' } },
      { text: { bg: 'Как да позная истинско място?', en: 'How do I spot a genuine place?' } },
      { text: { bg: 'Колко бакшиш да оставя?', en: 'How much should I tip?' } },
      { text: { bg: 'В кой час е най-спокойно?', en: 'At what time is it calmest?' } },
      { text: { bg: 'Как да не чакам дълго за храна?', en: 'How do I avoid long waits for food?' } },
      { text: { bg: 'Как е да работиш тук през лятото?', en: 'What is it like to work here in summer?' } },
    ],
  },
  {
    id: 'pepi', wave: 2, tone: 'playful', age: 38, entryId: 'place-central',
    name: { bg: 'Пепи', en: 'Pepi' },
    craft: { bg: 'Фотограф с папагал', en: 'Photographer with a parrot' },
    place: { bg: 'Алеята', en: 'The promenade' },
    truth: { bg: 'Питай цената преди снимката; можеш спокойно да откажеш.', en: 'Ask the price before the photo; you can politely decline.' },
    questions: [
      { text: { bg: 'Как работи „снимка с папагал“?', en: 'How does “a photo with a parrot” work?' } },
      { text: { bg: 'Колко струва и кога се казва цената?', en: 'How much is it and when is the price said?' } },
      { text: { bg: 'Как да откажа учтиво?', en: 'How do I decline politely?' } },
      { text: { bg: 'Добре ли е за птицата?', en: 'Is it good for the bird?' } },
      { text: { bg: 'Къде се снимам най-хубаво?', en: 'Where is the best photo spot?' } },
      { text: { bg: 'Мога ли да снимам със собствения си телефон?', en: 'Can I use my own phone?' } },
    ],
  },
  {
    id: 'borko', wave: 2, tone: 'serious', age: 30, entryId: 'beach-south',
    name: { bg: 'Борко', en: 'Borko' },
    craft: { bg: 'Инструктор по водни спортове', en: 'Water sports instructor' },
    place: { bg: 'Пункт за джетове', en: 'Jet ski point' },
    truth: { bg: 'Депозит, документ и какво да провериш преди да подпишеш.', en: 'Deposit, ID and what to check before you sign.' },
    questions: [
      { text: { bg: 'Колко струва джет или банан?', en: 'How much is a jet ski or a banana boat?' } },
      { text: { bg: 'Какъв депозит се иска?', en: 'What deposit is asked?' } },
      { text: { bg: 'Нужен ли е документ?', en: 'Do I need an ID?' } },
      { text: { bg: 'Какво да проверя, преди да подпиша?', en: 'What should I check before signing?' } },
      { text: { bg: 'Какво трябва, за да карам?', en: 'What do I need to ride?' } },
      { text: { bg: 'Кога е най-безопасно?', en: 'When is it safest?' } },
    ],
  },
  {
    id: 'petko', wave: 2, tone: 'warm', age: 61, entryId: 'place-marina',
    name: { bg: 'Петко', en: 'Petko' },
    craft: { bg: 'Собственик на семеен хотел', en: 'Family hotel owner' },
    place: { bg: 'Свети Влас', en: 'Sveti Vlas' },
    truth: { bg: 'Закуска, паркинг, тишина и директна резервация.', en: 'Breakfast, parking, quiet and booking directly.' },
    questions: [
      { text: { bg: 'Какво включва закуската?', en: 'What does breakfast include?' } },
      { text: { bg: 'Как да резервирам директно?', en: 'How do I book directly?' } },
      { text: { bg: 'Има ли паркинг?', en: 'Is there parking?' } },
      { text: { bg: 'Колко е тихо вечер?', en: 'How quiet is it at night?' } },
      { text: { bg: 'Какво да питам, преди да резервирам?', en: 'What should I ask before booking?' } },
      { text: { bg: 'Мога ли да се настаня късно?', en: 'Can I check in late?' } },
    ],
  },
  {
    id: 'valya', wave: 2, tone: 'calm', age: 48, entryId: 'beach-elenite',
    name: { bg: 'Валя', en: 'Valya' },
    craft: { bg: 'Домакин в Елените', en: 'Host in Elenite' },
    place: { bg: 'Елените', en: 'Elenite' },
    truth: { bg: 'Спокойствие и честно: провери състоянието на плажа и достъпа.', en: 'Calm, and honestly: check the current state of the beach and access.' },
    questions: [
      { text: { bg: 'Как е плажът след наводнението?', en: 'How is the beach after the flood?' } },
      { text: { bg: 'Как се стига до Елените?', en: 'How do I get to Elenite?' } },
      { text: { bg: 'Какво има за правене?', en: 'What is there to do?' } },
      { text: { bg: 'За кого е подходящо?', en: 'Who is it for?' } },
      { text: { bg: 'Къде да ям?', en: 'Where do I eat?' } },
      { text: { bg: 'Колко е тихо?', en: 'How quiet is it?' } },
    ],
  },
  {
    id: 'diana', wave: 2, tone: 'serious', age: 41, entryId: 'area-sunny-beach',
    name: { bg: 'Диана', en: 'Diana' },
    craft: { bg: 'Фармацевтка', en: 'Pharmacist' },
    place: { bg: 'Денонощна аптека', en: 'Night pharmacy' },
    truth: { bg: 'Слънце, стомах и кога се звъни на 112.', en: 'Sun, stomach and when to call 112.' },
    questions: [
      { text: { bg: 'Какво да нося срещу слънце?', en: 'What should I carry against the sun?' } },
      { text: { bg: 'Какво при стомашни неразположения?', en: 'What for stomach upsets?' } },
      { text: { bg: 'Къде има помощ нощем?', en: 'Where can I get help at night?' } },
      { text: { bg: 'Кога се звъни на 112?', en: 'When do I call 112?' } },
      { text: { bg: 'Какво да сложа в плажната чанта?', en: 'What goes in a beach bag?' } },
      { text: { bg: 'Как да се пазя от комари и ухапвания?', en: 'How do I avoid mosquitoes and bites?' } },
    ],
  },
  {
    id: 'yavor', wave: 2, tone: 'playful', age: 45, entryId: 'place-central',
    name: { bg: 'Явор', en: 'Yavor' },
    craft: { bg: 'Карикатурист', en: 'Caricaturist' },
    place: { bg: 'Алеята вечер', en: 'The promenade at night' },
    truth: { bg: 'Колко трае рисунката и цената се казва предварително.', en: 'How long a drawing takes; the price is stated up front.' },
    questions: [
      { text: { bg: 'Колко трае рисунката?', en: 'How long does a drawing take?' } },
      { text: { bg: 'Колко струва?', en: 'How much does it cost?' } },
      { text: { bg: 'Кога е най-малко чакане?', en: 'When is the queue shortest?' } },
      { text: { bg: 'Може ли за двама?', en: 'Can you draw two people?' } },
      { text: { bg: 'Какво прави една карикатура добра?', en: 'What makes a caricature good?' } },
      { text: { bg: 'Как да занеса рисунката вкъщи?', en: 'How do I carry the drawing home?' } },
    ],
  },
  {
    id: 'lili', wave: 2, tone: 'calm', age: 39, entryId: 'beach-north',
    name: { bg: 'Лили', en: 'Lili' },
    craft: { bg: 'Йога инструкторка', en: 'Yoga instructor' },
    place: { bg: 'Плажът в 6 ч.', en: 'The beach at 6 a.m.' },
    truth: { bg: 'Тихата страна на курорта в 6 сутринта.', en: 'The quiet side of the resort at 6 a.m.' },
    questions: [
      { text: { bg: 'Защо да стана в 6 сутринта?', en: 'Why wake up at 6 a.m.?' } },
      { text: { bg: 'Къде е най-тихо?', en: 'Where is it quietest?' } },
      { text: { bg: 'Какво да нося?', en: 'What should I bring?' } },
      { text: { bg: 'Подходящо ли е за начинаещи?', en: 'Is it suitable for beginners?' } },
      { text: { bg: 'Какво да правя след изгрева?', en: 'What do I do after sunrise?' } },
      { text: { bg: 'Безопасно ли е сам рано сутрин?', en: 'Is it safe alone early in the morning?' } },
    ],
  },
  {
    id: 'david', wave: 2, tone: 'warm', age: 63, entryId: 'area-sunny-beach',
    name: { bg: 'Дейвид', en: 'David' },
    craft: { bg: 'Англичанин, живее тук целогодишно', en: 'Englishman living here all year' },
    place: { bg: 'Кафе извън сезона', en: 'An off-season café' },
    truth: { bg: 'Как изглежда курортът през май и октомври.', en: 'What the resort is like in May and October.' },
    questions: [
      { text: { bg: 'Как изглежда курортът през май?', en: 'What is the resort like in May?' } },
      { text: { bg: 'А през октомври?', en: 'And in October?' } },
      { text: { bg: 'Какво работи извън сезона?', en: 'What is open off-season?' } },
      { text: { bg: 'Защо остана тук?', en: 'Why did you stay here?' } },
      { text: { bg: 'Къде се пие кафе през зимата?', en: 'Where do I get coffee in winter?' } },
      { text: { bg: 'Кой е най-добрият месец?', en: 'What is the best month?' } },
    ],
  },
]

export const generalQuestions: readonly GeneralQuestion[] = [
  { id: 'g1', text: { bg: 'Къде да вечерям?', en: 'Where should I have dinner?' }, characterIds: ['neli', 'kolyo', 'zhoro'] },
  { id: 'g2', text: { bg: 'Как да се прибера нощем?', en: 'How do I get home at night?' }, characterIds: ['mitko', 'iveta', 'vladi'] },
  { id: 'g3', text: { bg: 'Колко пари да заделя за ден?', en: 'How much should I budget per day?' }, characterIds: ['sashko', 'neli', 'ruska'] },
  { id: 'g4', text: { bg: 'Кога е най-тихо?', en: 'When is it quietest?' }, characterIds: ['lili', 'david', 'valya'] },
  { id: 'g5', text: { bg: 'Плаж или Несебър?', en: 'Beach or Nessebar?' }, characterIds: ['dancho', 'mariana', 'stoyan'] },
  { id: 'g6', text: { bg: 'Как да не ме излъжат?', en: 'How do I avoid being ripped off?' }, characterIds: ['kolyo', 'pepi', 'borko'] },
  { id: 'g7', text: { bg: 'Какво да правя с деца?', en: 'What do I do with kids?' }, characterIds: ['krasi', 'dancho', 'petko'] },
  { id: 'g8', text: { bg: 'Къде да нощувам?', en: 'Where should I stay?' }, characterIds: ['ruska', 'petko', 'valya'] },
  { id: 'g9', text: { bg: 'Какво да правя, ако вали?', en: 'What if it rains?' }, characterIds: ['mariana', 'david', 'vladi'] },
  { id: 'g10', text: { bg: 'Къде е най-красивият залез?', en: 'Where is the best sunset?' }, characterIds: ['stoyan', 'vladi', 'iveta'] },
  { id: 'g11', text: { bg: 'Какво да нося на плажа?', en: 'What should I bring to the beach?' }, characterIds: ['diana', 'sashko', 'dancho'] },
  { id: 'g12', text: { bg: 'Как се избира бар?', en: 'How do I pick a bar?' }, characterIds: ['vladi', 'iveta', 'kolyo'] },
]

/** The approved answer to a character's question, or null while none is written (all of them, for now). */
export function getAnswer(characterId: string, questionIndex: number): LocalizedGuideText | null {
  return meetCharacters.find(character => character.id === characterId)?.questions[questionIndex]?.answer ?? null
}

// Portrait files are picked up by name: drop src/assets/characters/<id>.webp in and it replaces the tile.
const portraitFiles = import.meta.glob<string>('../assets/characters/*.webp', { eager: true, query: '?url', import: 'default' })

export function portraitFor(character: MeetCharacter): string | null {
  return character.portrait ?? portraitFiles[`../assets/characters/${character.id}.webp`] ?? null
}
