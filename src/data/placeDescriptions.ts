export const richKeys = ['overview', 'suitableFor', 'nearby', 'tips', 'bestTime'] as const
export type RichDetail = Record<typeof richKeys[number], { bg: string; en: string }>

const descriptions = {
  'beach-north': {
    card: {
      bg: 'По-тих край на курорта към Свети Влас, с повече простор.',
      en: 'A quieter end of the resort toward Sveti Vlas, with more room to spread out.',
    },
    overview: {
      bg: 'Северната част е по-малко застроена и по-спокойна от центъра. Плажната ивица е широка, а чадърите са по-рядко разположени. Алеята със заведенията е по-далеч, затова денят тук върви по-бавно.',
      en: 'The northern end is less built up and quieter than the center. The beach is wide and the umbrellas are farther apart. The promenade with its bars and restaurants is farther away, so the day moves more slowly here.',
    },
    suitableFor: {
      bg: 'семейства с малки деца, двойки и всеки, който иска простор.',
      en: 'Families with young children, couples and anyone who wants more space.',
    },
    nearby: {
      bg: 'Свети Влас е на север. Заведенията са по-малко, отколкото в центъра, затова провери кое е най-близо до входа, който си избрал.',
      en: 'Sveti Vlas is to the north. There are fewer places to eat and drink than in the center, so check what’s closest to your chosen entrance.',
    },
    tips: {
      bg: 'Носи вода, шапка и нещо за хапване. Сравни точния достъп с мястото, където отсядаш. Чадърите и шезлонгите в много участъци са платени, виж условията на място.',
      en: 'Bring water, a hat and a snack. Check the exact access point in relation to where you’re staying. Many sections charge for umbrellas and loungers. Check the terms on site.',
    },
    bestTime: {
      bg: 'Сутрин, когато слънцето изгрява над морето и е най-тихо.',
      en: 'Morning, when the sun rises over the sea and the beach is at its quietest.',
    },
  },
  'stop-lunch-shade': {
    card: {
      bg: 'Излез от най-силното слънце и хапни на сянка.',
      en: 'Get out of the strongest sun and have lunch in the shade.',
    },
    overview: {
      bg: 'Слънцето е най-силно от късна сутрин до ранен следобед. Това е удобно време да напуснеш плажа за обяд на сянка и да се върнеш, когато жегата спадне. Това е идея за самата пауза, не препоръка за конкретно заведение.',
      en: 'The sun is strongest from late morning to early afternoon. This is a good time to leave the beach for lunch in the shade and return when the heat eases. This is an idea for a break, not a recommendation for a particular restaurant.',
    },
    suitableFor: {
      bg: 'семейства с деца, хора с чувствителна кожа, всеки при горещ ден.',
      en: 'Families with children, people with sensitive skin and anyone on a hot day.',
    },
    nearby: {
      bg: 'централната алея и плажните барове, където можеш да седнеш на сянка, докато консумираш.',
      en: 'The central promenade and beach bars where you can sit in the shade as a customer.',
    },
    tips: {
      bg: 'Пий вода преди и след обяда. Намажи се отново със слънцезащита, преди да се върнеш на плажа. Прегледай менюто, преди да седнеш.',
      en: 'Drink water before and after lunch. Reapply sunscreen before returning to the beach. Look over the menu before sitting down.',
    },
    bestTime: {
      bg: 'Около обяд и ранния следобед.',
      en: 'Around noon and in the early afternoon.',
    },
  },
  'beach-central': {
    card: {
      bg: 'Най-оживената част от плажа, с алеята и храната наблизо.',
      en: 'The busiest stretch of beach, with the promenade and food close by.',
    },
    overview: {
      bg: 'Централният участък е най-лесен за стигане и най-шумен. Плажът е широк, с чадъри и шезлонги, а зад него започва главната алея с ресторанти, кафенета и магазини. От повечето хотели в центъра се стига пеша, затова е удобен за ден без кола.',
      en: 'The central stretch is the easiest to reach and the noisiest. The beach is wide, with umbrellas and loungers. The main promenade with restaurants, cafés and shops starts just behind it. You can walk here from most hotels in the center, making it an easy day without a car.',
    },
    suitableFor: {
      bg: 'първо посещение, семейства, компании, които искат всичко наблизо. Ако търсиш тишина, виж северната част.',
      en: 'First-time visitors, families and groups who want everything close by. For quiet, try the northern end.',
    },
    nearby: {
      bg: 'главната алея, водни занимания в сезона, хотели, вечер оживените заведения.',
      en: 'The main promenade, water activities in season, hotels and lively spots in the evening.',
    },
    tips: {
      bg: 'Чадърите и шезлонгите в много участъци са платени, виж условията, преди да се настаниш. На плажа няма дървета и няма естествена сянка: само под чадър или в някой плажен бар, докато консумираш. Носи вода и слънцезащита. Договорете място за среща, ако сте голяма група.',
      en: 'Many sections charge for umbrellas and loungers. Check the terms before settling in. There are no trees or natural shade on the beach. Shade is available only under an umbrella or at a beach bar as a customer. Bring water and sunscreen. Agree on a meeting point if you’re in a large group.',
    },
    bestTime: {
      bg: 'Рано сутрин е най-спокойно. Около обяд през юли и август е най-оживено.',
      en: 'Early morning is quietest. Around noon in July and August is busiest.',
    },
  },
  'stop-evening-promenade': {
    card: {
      bg: 'Светлини, музика и бавна разходка, когато жегата спадне.',
      en: 'Lights, music and a leisurely walk as the heat eases.',
    },
    overview: {
      bg: 'Главната алея е най-оживена привечер и вечер. Има магазини, кафенета, сладолед и музика. Може да я съчетаеш с последните минути на плажа или с вечеря.',
      en: 'The main promenade is busiest at dusk and in the evening. There are shops, cafés, ice cream and music. Combine a walk with your last few minutes on the beach or with dinner.',
    },
    suitableFor: {
      bg: 'всички, особено семейства и двойки след плажния ден.',
      en: 'Everyone, especially families and couples after a day at the beach.',
    },
    nearby: {
      bg: 'централният плаж, заведения, магазини.',
      en: 'The central beach, places to eat and drink, and shops.',
    },
    tips: {
      bg: 'При навалица пази личните си вещи. Ако си с деца, договори място за среща. Към края на август вечер край морето захлажда, затова вземи нещо леко за обличане.',
      en: 'Keep an eye on your belongings in crowds. If you have children with you, agree on a meeting point. Evenings by the sea get cooler toward the end of August, so bring a light layer.',
    },
    bestTime: {
      bg: 'Привечер, когато слънцето слиза зад сушата и жегата спада.',
      en: 'Early evening, when the sun dips behind the land and the heat eases.',
    },
  },
  'stop-nessebar-parking': {
    card: {
      bg: 'Остави колата преди полуострова и продължи пеша.',
      en: 'Leave the car before the peninsula and continue on foot.',
    },
    overview: {
      bg: 'Старият град е на малък полуостров, свързан със сушата с тесен провлак. След като влезеш и минеш покрай вятърната мелница, завий наляво покрай морето: там има голям паркинг. По-малък паркинг има близо до корабите, откъдето отпътуват, при морската гара. От двата паркинга продължаваш към стария град пеша.',
      en: 'The old town sits on a small peninsula connected to the mainland by a narrow strip of land. As you enter, pass the windmill and turn left along the waterfront for a large parking lot. A smaller lot is near the boats at the passenger terminal. From either lot, continue into the old town on foot.',
    },
    suitableFor: {
      bg: 'всеки, който идва с кола или е на разстояние от стария град.',
      en: 'Anyone arriving by car or staying some distance from the old town.',
    },
    nearby: {
      bg: 'входът на стария град, мелницата, морската гара, крайбрежната разходка.',
      en: 'The old town entrance, windmill, passenger terminal and waterfront walk.',
    },
    tips: {
      bg: 'В натоварените дни подходът е бавен, затова тръгни рано. Паркингите и условията се менят, провери ги на място. Ако не искаш да караш, мисли за градски транспорт или такси от курорта.',
      en: 'The approach is slow on busy days, so set out early. Parking options and conditions change. Check them on arrival. If you’d rather not drive, consider public transport or a taxi from the resort.',
    },
    bestTime: {
      bg: 'Сутрин, преди да се събере навалицата.',
      en: 'Morning, before the crowds arrive.',
    },
  },
  'place-pier': {
    card: {
      bg: 'Малкото пристанище под стария град, с цветни лодки.',
      en: 'The small harbor below the old town, with colorful boats.',
    },
    overview: {
      bg: 'Рибарското пристанище в подножието на стария град е спокойно място за пауза. Лодките са оцветени в синьо, бяло и червено, зад тях се виждат къщите над водата и остатъци от крепостната стена. Подходящо е като спирка в разходката, не като отделно пътуване.',
      en: 'The fishing harbor at the foot of the old town is a quiet spot for a break. Behind the blue, white and red boats you can see houses above the water and remains of the fortress wall. It works best as a stop on a walk rather than a separate trip.',
    },
    suitableFor: {
      bg: 'фотография, кратка почивка, хора, които обичат пристанищна атмосфера.',
      en: 'Photography, a short rest and anyone who enjoys the feel of a harbor.',
    },
    nearby: {
      bg: 'улиците на стария град, морската стена, мелницата.',
      en: 'The old town streets, sea wall and windmill.',
    },
    tips: {
      bg: 'Най-добра светлина за снимки има сутрин и късно следобед. Остави кея свободен за хората, които работят с лодките.',
      en: 'Morning and late afternoon offer the best light for photos. Keep the quay clear for people working on the boats.',
    },
    bestTime: {
      bg: 'Ранна сутрин, когато е най-тихо.',
      en: 'Early morning, when it’s quietest.',
    },
  },
  'place-nessebar': {
    card: {
      bg: 'Калдъръмени улички, църкви и морски гледки.',
      en: 'Cobbled lanes, churches and sea views.',
    },
    overview: {
      bg: 'Улиците на стария град са най-добре пеша. Къщите са със каменен приземен етаж и дървен горен, а между тях има църкви от различни епохи. Морето се вижда от почти всяка пресечка на полуострова. Историята на града е в страницата „Несебър“.',
      en: 'Explore the old town streets on foot. The houses have stone ground floors and wooden upper floors, with churches from different periods in between. You can see the sea from almost every side street on the peninsula. The Nessebar page covers the town’s history.',
    },
    suitableFor: {
      bg: 'история, фотография, бавна разходка.',
      en: 'History, photography and a leisurely walk.',
    },
    nearby: {
      bg: 'пристанът, морската стена, мелницата, църквите.',
      en: 'The pier, sea wall, windmill and churches.',
    },
    tips: {
      bg: 'Калдъръмът е неравен, затова носи удобни обувки. През деня е горещо, потърси сянка в по-тесните улички. Остави време за детайлите.',
      en: 'Wear comfortable shoes on the uneven cobbles. It gets hot during the day, so look for shade in the narrower lanes. Leave time for the details.',
    },
    bestTime: {
      bg: 'Рано сутрин или късно следобед.',
      en: 'Early morning or late afternoon.',
    },
  },
  'stop-sea-wall': {
    card: {
      bg: 'Разходка по крайбрежието с гледка към залива.',
      en: 'A waterfront walk with views of the bay.',
    },
    overview: {
      bg: 'По края на полуострова има остатъци от старата крепостна стена и пътека с гледка към морето и залива. Добра спирка в края на разходката, когато искаш да поседнеш и да погледнеш.',
      en: 'Along the edge of the peninsula are remains of the old fortress wall and a path overlooking the sea and the bay. It’s a good stop at the end of a walk when you want to sit and take in the view.',
    },
    suitableFor: {
      bg: 'разходка, снимки, спокойна пауза.',
      en: 'Walking, photos and a quiet break.',
    },
    nearby: {
      bg: 'пристанът, улиците на стария град.',
      en: 'The pier and the old town streets.',
    },
    tips: {
      bg: 'Внимавай по камъните и близо до ръба, не навсякъде има ограда. Не се катери по стената. Носи шапка, на открито е слънчево.',
      en: 'Take care on the rocks and near the edge. Some stretches have no railing. Don’t climb on the wall. Bring a hat for the sun out in the open.',
    },
    bestTime: {
      bg: 'Привечер, когато светлината е по-мека.',
      en: 'Early evening, when the light is softer.',
    },
  },
  'beach-nessebar': {
    card: {
      bg: 'Малък плаж до стария град, удобен между две разходки.',
      en: 'A small beach by the old town, handy between walks.',
    },
    overview: {
      bg: 'Това е малък плаж с чадъри и шезлонги в самия стар град, по-близо до улиците му, отколкото са плажовете в Слънчев бряг. Подходящ е за кратко плуване между разходки из полуострова. Подходът може да е бавен в натоварени периоди.',
      en: 'This small beach with umbrellas and loungers is in the old town itself, closer to its streets than the beaches in Sunny Beach. It’s good for a short swim between walks around the peninsula. Getting here can be slow at busy times.',
    },
    suitableFor: {
      bg: 'комбинация от история и море, кратко плуване.',
      en: 'Combining history and the sea, or taking a quick swim.',
    },
    nearby: {
      bg: 'старият град, пристанът, заведения по крайбрежието.',
      en: 'The old town, pier and waterfront restaurants.',
    },
    tips: {
      bg: 'Остави повече време за стигане и паркиране. Носи вода, шапка и обувки за разходка. Условията за чадъри и шезлонги провери на място.',
      en: 'Allow extra time to get here and park. Bring water, a hat and walking shoes. Check the terms for umbrellas and loungers on site.',
    },
    bestTime: {
      bg: 'Сутрин за разходка, следобед за плуване.',
      en: 'Morning for a walk, afternoon for a swim.',
    },
  },
  'beach-south': {
    card: {
      bg: 'По-оживен край към Несебър, удобен за плажни барове.',
      en: 'A livelier stretch toward Nessebar, handy for beach bars.',
    },
    overview: {
      bg: 'Южната част е най-близо до Несебър и е по-оживена. Подходяща е, ако искаш плаж и разходка до стария град в един ден. В южните участъци, към Несебър, има защитени пясъчни дюни. Не ги тъпчи.',
      en: 'The southern end is closest to Nessebar and is livelier. It works well for a beach day combined with a walk to the old town. There are protected sand dunes along the southern stretches toward Nessebar. Keep off them.',
    },
    suitableFor: {
      bg: 'компании, комбинация плаж и Несебър.',
      en: 'Groups and anyone combining the beach with Nessebar.',
    },
    nearby: {
      bg: 'плажни заведения, Несебър на юг.',
      en: 'Beach bars and restaurants, with Nessebar to the south.',
    },
    tips: {
      bg: 'Ако продължаваш към Несебър вечерта, реши предварително как ще се върнеш. В натоварени дни пътят е по-бавен.',
      en: 'If you continue to Nessebar in the evening, decide how you’ll get back in advance. The trip takes longer on busy days.',
    },
    bestTime: {
      bg: 'Следобед и вечер е най-живо, сутрин е по-свободно.',
      en: 'Afternoons and evenings are liveliest. There’s more space in the morning.',
    },
  },
  'stop-sveti-vlas-view': {
    card: {
      bg: 'Отворена гледка към залива, Слънчев бряг и Несебър.',
      en: 'An open view of the bay, Sunny Beach and Nessebar.',
    },
    overview: {
      bg: 'Това е идея за вечерна спирка, не конкретен обект. Търсиш място с открита гледка към залива, например по кея на марината или по високите улици на Свети Влас. Оттам виждаш курорта и Несебър в далечината.',
      en: 'This is an idea for an evening stop, not a specific site. Look for an open view of the bay, for example along the marina quay or on the higher streets of Sveti Vlas. From there you can see the resort and Nessebar in the distance.',
    },
    suitableFor: {
      bg: 'снимки, спокойна вечер, двойки.',
      en: 'Photos, a quiet evening and couples.',
    },
    nearby: {
      bg: 'марината, заведения край пристанището.',
      en: 'The marina and places to eat and drink by the harbor.',
    },
    tips: {
      bg: 'Морето е на изток, затова слънцето не залязва над водата, а зад сушата и планината. Гледката е най-хубава, когато светлината пада върху брега. Планирай връщането, ако продължиш вечерта.',
      en: 'The sea is to the east, so the sun sets behind the land and mountains. The view is at its best when the light falls on the coast. Plan your return if you stay out for the evening.',
    },
    bestTime: {
      bg: 'Привечер.',
      en: 'Early evening.',
    },
  },
  'place-marina': {
    card: {
      bg: 'Разходка по кея с по-спокоен вечерен ритъм.',
      en: 'A walk along the quay at a quieter evening pace.',
    },
    overview: {
      bg: 'Марината в Свети Влас е място за разходка по кея, разглеждане на лодки и вечеря край водата. Фактите за нея са в страницата „Свети Влас“. Вечерният ритъм е по-бавен от този в центъра на Слънчев бряг.',
      en: 'The marina in Sveti Vlas is a place to walk along the quay, look at the boats and have dinner by the water. The Sveti Vlas page has more facts about it. Evenings here are slower than in the center of Sunny Beach.',
    },
    suitableFor: {
      bg: 'хора, които обичат лодки, разходка и вечеря край морето.',
      en: 'People who enjoy boats, walks and dinner by the sea.',
    },
    nearby: {
      bg: 'заведения край пристанището, Свети Влас.',
      en: 'Places to eat and drink by the harbor, and Sveti Vlas.',
    },
    tips: {
      bg: 'Планирай връщането, ако разходката прерасне във вечеря. Оферти и условия за разходки с яхта провери на място, те се менят всеки сезон.',
      en: 'Plan your return if the walk turns into dinner. Check yacht trip offers and conditions on site as they change each season.',
    },
    bestTime: {
      bg: 'Привечер и вечер.',
      en: 'Dusk and evening.',
    },
  },
  'stop-waterfront-dinner': {
    card: {
      bg: 'Маса на терасата край пристанището, плажа или марината.',
      en: 'A terrace table by the harbor, beach or marina.',
    },
    overview: {
      bg: 'Тук няма проверен адрес. Това е идея за вида вечер: маса на тераса или на пясъка, с гледка към водата. Подобни места има по плажа, в марината и около стария Несебър.',
      en: 'There’s no confirmed address here. The idea is a kind of evening, with a table on a terrace or on the sand overlooking the water. You’ll find places like this along the beach, at the marina and around Old Nessebar.',
    },
    suitableFor: {
      bg: 'двойки, малки компании, спокойна вечер.',
      en: 'Couples, small groups and a quiet evening.',
    },
    nearby: {
      bg: 'брегът или пристанът, до който си стигнал през деня.',
      en: 'The shore or pier you’ve reached during the day.',
    },
    tips: {
      bg: 'В почивните вечери и през сезона резервирай. Прегледай менюто и цените, преди да седнеш. Към края на август вечер край морето захлажда, вземи нещо топло.',
      en: 'Book ahead on weekend evenings and in season. Check the menu and prices before sitting down. Evenings by the sea get cooler toward the end of August, so bring something warm.',
    },
    bestTime: {
      bg: 'Привечер и вечер.',
      en: 'Dusk and evening.',
    },
  },
  'night-cocktails': {
    card: {
      bg: 'По-бавна вечер край марината или хотелските зони.',
      en: 'A slower evening near the marina or the hotel areas.',
    },
    overview: {
      bg: 'Не всички вечери са шумни. Има спокойни барове, където се седи на тераса и се разговаря. Те са по-често около марината и хотелските зони, отколкото в най-шумния център.',
      en: 'Not every evening is loud. Some bars are quiet enough to sit on a terrace and talk. You’ll find them more often around the marina and hotel areas than in the loudest part of the center.',
    },
    suitableFor: {
      bg: 'двойки, малки компании, хора, които искат тихо.',
      en: 'Couples, small groups and anyone looking for quiet.',
    },
    nearby: {
      bg: 'марината в Свети Влас, хотелски зони.',
      en: 'The marina in Sveti Vlas and the hotel areas.',
    },
    tips: {
      bg: 'Провери как ще се върнеш, ако си извън района, в който нощуваш. Не оставяй напитка без надзор. Прегледай цените преди да поръчаш.',
      en: 'If you’re away from where you’re staying, check how you’ll get back. Don’t leave your drink unattended. Check prices before ordering.',
    },
    bestTime: {
      bg: 'Вечер, преди да стане шумно.',
      en: 'Evening, before it gets noisy.',
    },
  },
  'beach-vlas': {
    card: {
      bg: 'По-малки плажни части и спокоен ритъм под планината.',
      en: 'Smaller stretches of beach and a quiet pace below the mountains.',
    },
    overview: {
      bg: 'Плажът в Свети Влас е по-тих от Слънчев бряг. Участъците са по-малки, а зад тях се издига Стара планина. Марината е наблизо, затова денят лесно продължава с разходка по кея.',
      en: 'The beach in Sveti Vlas is quieter than Sunny Beach. The stretches are smaller, with the Balkan Mountains rising behind them. The marina is close by, so you can easily continue the day with a walk along the quay.',
    },
    suitableFor: {
      bg: 'двойки, спокойна почивка.',
      en: 'Couples and a quiet break.',
    },
    nearby: {
      bg: 'марината, заведения край пристанището.',
      en: 'The marina and places to eat and drink by the harbor.',
    },
    tips: {
      bg: 'В най-натоварените дни пристигни по-рано. Провери връщането, ако вечерта се удължи.',
      en: 'Arrive earlier on the busiest days. Check how you’ll get back if you stay out longer.',
    },
    bestTime: {
      bg: 'Сутрин и късно следобед.',
      en: 'Morning and late afternoon.',
    },
  },
  'beach-elenite': {
    card: {
      bg: 'Тих северен залив за планирана спирка.',
      en: 'A quiet northern bay for a planned stop.',
    },
    overview: {
      bg: 'Плажът е в залива на курортния комплекс Елените, под склоновете на Стара планина, настрана от оживения център. По-подходящ е за планиран ден, отколкото за кратка спирка.',
      en: 'The beach lies in the bay of the Elenite resort, below the slopes of the Balkan Mountains and away from the busy center. It’s better suited to a planned day than a quick stop.',
    },
    suitableFor: {
      bg: 'спокойна почивка, хора, които бягат от навалицата.',
      en: 'A quiet break and anyone looking to get away from crowds.',
    },
    nearby: {
      bg: 'Свети Влас на юг, нос Емине на север.',
      en: 'Sveti Vlas to the south and Cape Emine to the north.',
    },
    tips: {
      bg: 'След наводнението през октомври 2025 г. провери актуалното състояние на плажа и достъпа преди пътуване. Помисли за връщането, преди да добавиш друга далечна спирка.',
      en: 'Following the October 2025 flood, check current beach conditions and access before traveling. Think about the return trip before adding another distant stop.',
    },
    bestTime: {
      bg: 'Сутрин и през спокойни дни.',
      en: 'Morning and quieter days.',
    },
  },
  'stop-dinner-center': {
    card: {
      bg: 'Най-лесният избор, когато не искаш да губиш време.',
      en: 'The easiest choice when you’re short on time.',
    },
    overview: {
      bg: 'По главната алея има много заведения със скара и разнообразни менюта. Удобно е, когато не искаш да се връщаш на дълги разстояния.',
      en: 'Many places along the main promenade serve grilled food and have varied menus. It’s convenient if you want to avoid a long trip back.',
    },
    suitableFor: {
      bg: 'семейства, компании, хора, които не искат да търсят дълго.',
      en: 'Families, groups and anyone who wants to find a place quickly.',
    },
    nearby: {
      bg: 'главната алея, вечерните заведения, плажът.',
      en: 'The main promenade, nightlife spots and the beach.',
    },
    tips: {
      bg: 'Прегледай менюто и цените, преди да седнеш. В почивните вечери резервирай за по-голяма група. Не оставяй личните вещи на масата.',
      en: 'Check the menu and prices before sitting down. Book ahead for a larger group on weekend evenings. Don’t leave personal belongings on the table.',
    },
    bestTime: {
      bg: 'Ранна вечер, преди най-голямата навалица.',
      en: 'Early evening, before the biggest crowds.',
    },
  },
  'stop-beach-bars': {
    card: {
      bg: 'Бар на пясъка, коктейли и музика край морето.',
      en: 'A bar on the sand, cocktails and music by the sea.',
    },
    overview: {
      bg: 'Плажните барове са общо понятие, не конкретно място. Те са на пясъка или до него, с шезлонги, коктейли и музика. Могат да се съчетаят с вечерна разходка по плажа.',
      en: 'Beach bars are a general category, not a particular place. They’re on or beside the sand, with loungers, cocktails and music. Combine a visit with an evening walk along the beach.',
    },
    suitableFor: {
      bg: 'компании, двойки, хора, които искат вечер на открито.',
      en: 'Groups, couples and anyone who wants an evening outdoors.',
    },
    nearby: {
      bg: 'плажната ивица, алеята.',
      en: 'The beach and promenade.',
    },
    tips: {
      bg: 'Провери работното време и дали има минимална поръчка или вход. Внимавай на пясъка в тъмното. Планирай връщането.',
      en: 'Check opening hours and whether there’s a minimum order or admission fee. Take care on the sand in the dark. Plan your return.',
    },
    bestTime: {
      bg: 'От късен следобед до вечер.',
      en: 'Late afternoon through the evening.',
    },
  },
  'night-clubs': {
    card: {
      bg: 'По-шумен избор около курорта и плажните парти зони.',
      en: 'A louder choice around the resort and beach party areas.',
    },
    overview: {
      bg: 'Най-шумните вечери са около алеята и плажните парти зони. Заведенията се оживяват късно вечер. Тази страница не препоръчва конкретно заведение.',
      en: 'The loudest evenings are along the promenade and in the beach party areas. Clubs come alive late in the evening. This page doesn’t recommend any particular venue.',
    },
    suitableFor: {
      bg: 'компании и хора, които искат шумна вечер.',
      en: 'Groups and anyone looking for a loud night out.',
    },
    nearby: {
      bg: 'алеята, плажните парти зони.',
      en: 'The promenade and beach party areas.',
    },
    tips: {
      bg: 'Уговорете къде ще се срещнете и как ще се върнете. Не оставяй напитка без надзор. Прави си сметката за такси предварително.',
      en: 'Agree on where to meet and how to get back. Don’t leave your drink unattended. Budget for a taxi in advance.',
    },
    bestTime: {
      bg: 'Късно вечер.',
      en: 'Late evening.',
    },
  },
  'night-late-food': {
    card: {
      bg: 'Практична пауза по пътя обратно.',
      en: 'A practical break on the way back.',
    },
    overview: {
      bg: 'След излизане има места с бърза храна. Това е обща категория, не списък с проверени заведения. Планирай кратка пауза преди връщане.',
      en: 'There are fast food options after a night out. This is a general category, not a list of verified venues. Plan a short break before heading back.',
    },
    suitableFor: {
      bg: 'всеки, който се връща късно.',
      en: 'Anyone returning late.',
    },
    nearby: {
      bg: 'алеята, около клубовете.',
      en: 'The promenade and the area around the clubs.',
    },
    tips: {
      bg: 'Провери работното време на място. Пази личните вещи и провери цената преди поръчка.',
      en: 'Check opening hours on site. Keep an eye on your belongings and check the price before ordering.',
    },
    bestTime: {
      bg: 'След полунощ.',
      en: 'After midnight.',
    },
  },
  'night-live-music': {
    card: {
      bg: 'По-спокойна алтернатива на големите клубове.',
      en: 'A quieter alternative to the big clubs.',
    },
    overview: {
      bg: 'Малка група на тераса или сцена край морето, с по-тиха вечер, отколкото в клуб. Подходящо за разговор и една напитка. Няма конкретно заведение, програмата се променя.',
      en: 'A small band on a terrace or a stage by the sea makes for a quieter evening than a club. It’s a good setting for a conversation over a drink. There’s no specific venue here, and programs change.',
    },
    suitableFor: {
      bg: 'двойки, малки компании, хора, които не искат клуб.',
      en: 'Couples, small groups and people who don’t want to go clubbing.',
    },
    nearby: {
      bg: 'плажни тераси, Свети Влас, Слънчев бряг.',
      en: 'Seaside terraces, Sveti Vlas and Sunny Beach.',
    },
    tips: {
      bg: 'Провери актуалната програма на място. В почивните вечери резервирай маса. Провери връщането.',
      en: 'Check the current program on site. Book a table on weekend evenings. Check how you’ll get back.',
    },
    bestTime: {
      bg: 'Вечер, преди да стане късно.',
      en: 'Evening, before it gets late.',
    },
  },
} satisfies Record<string, RichDetail & { card: { bg: string; en: string } }>

export function placeDescription(key: keyof typeof descriptions) {
  const { card: summary, ...rich } = descriptions[key]
  return { summary, rich }
}
