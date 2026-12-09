# Stage 0 · Морска карта

Проверено на 2026-12-09 в работния клон feature/palette-and-saved, започнат от main при 2bf07d4.

## Промени по страниците

| Страница | Преди | След |
|---|---|---|
| Home | Пясъчният акцент и стъклените контроли стоят върху фотографията. | Блед морски акцент, плътни контроли и линейно затъмнение върху същата снимка. |
| Map | Бежова суша, радиални ефекти и филтри преди картата на телефон. | Синьо-сива суша, тъмна вода, светъл бряг и тънка решетка. До 700 px картата предхожда хоризонталните чипове за зона и категория и в реда на Tab. |
| Places | Кремави преливки и полупрозрачни панели. | Плътни панели, студени акценти, тънки линии и линейно затъмнение върху фотографския фон. |
| Beaches | Коралови индикатори и стъклен ефект върху панелите. | Студени индикатори и плътни панели. |
| Nightlife | Радиални ореоли и полупрозрачни карти. | Тъмни плътни повърхности с контрастен светъл акцент. |
| Areas | Топли индикатори и сияние върху илюстрираната карта. | Студени индикатори, плътни повърхности и картографски линии. |
| Routes | Стъклени панели и топли акценти. | Плътни маршрутни панели и студени обозначения. |
| Archive | Сепия и кремави панели. | Студена решетка и четими плътни карти за Then и Now. |
| Notes | Кремави и коралови акценти. | Плътни повърхности и студени етикети. |
| Vibes | Радиални ефекти над фотографията и прозрачни карти. | Линеен слой над фотографията и плътни карти. |

В Nav, Footer и PageHeader са променени само визуални класове. Навигацията и менюто имат плътен фон, а картата с проектната бележка във footer-а е на бяла повърхност с граница. Цветовете на основните токени съвпадат с одобрената палитра A. Изключението за фокус е локално за пиновете на картата.

## Проверки

- npm ci, npm run lint, npm run build и git diff --check завършиха с код 0. SHA-256 на package.json и package-lock.json съвпаднаха с изходните стойности. Vite 8.0.14 изгради 2206 модула и отчете съществуващото предупреждение за основния JS пакет над 500 kB (601.01 kB).
- Chrome 158.0.8127.108, локален production preview, 1440 × 900 и 390 × 844 CSS px, BG и EN. Проверени са 40 комбинации, без хоризонтално преливане и JavaScript изключения. Кадрите преди и след са сравнени при двете ширини.
- При 390 и 700 px картата е преди филтрите. При 701 px се връща предишната подредба. При 390 px Tab от последния пин стига до първия филтър, видимият контур е наличен и чиповете са високи 44 px. Изборът на Несебър и Плажове обнови активните филтри в BG и EN.
- Най-ниско измереният контраст върху пикселите от снимката е 8.04:1 за описанието и 7.13:1 за акцентния ред. Вътрешният фокус #084B52 върху сушата е 5.07:1, а светлият външен фокус върху вода е 7.09:1 при 1440 px.
- Последните действия на основните страници и във footer-а можеха да се изведат над Guide при 390 px. Guide диалогът се отвори със затъмнение без blur и се затвори с Escape. Отворен въпрос за следващ преглед е застъпването по време на скрол, което е прието за Stage 0.
- Мобилното меню и desktop навигацията превключват BG и EN. Измерени са плътна бяла повърхност, граница #6A858D и липса на blur. Escape затваря мобилното меню.
- Физически устройства, други браузъри и екранен четец остават непроверени.

Локалните кадри и измервания са под %TEMP%/sbb-stage0: compare-1440.jpg, compare-390.jpg, map-chips-390-bg.jpg, after.json и details.json.

## Остатъчен одит

В src има 45 срещания на sand в съдържание, тагове и ключове за медия, 0 стилови употреби. За coral, paper, radial-gradient, backdrop-blur, backdrop-filter и glass има 0 срещания.

Запазени слоеве без blur:

- Hero: локален линеен слой под заглавието и описанието, плюс долно затъмнение за ниско разположените действия.
- Home: два линейни слоя върху фотографиите в картите и архивния блок за четимост на текста.
- Map, Beaches, Nightlife, Areas, Routes, Archive, Notes и Vibes: линейни слоеве над секционните снимки за четимост на заглавията и описанията. Places има същия тип слой и плавен край към плътния фон.
- PhotoFrame: линеен слой над снимката под текста.
- Footer: тъмен слой и линейни преходи над снимката, за да останат четими текстът, връзките и границата към предишната секция.
- Guide и Place Detail Drawer: тъмни модални затъмнения, които отделят активния панел от страницата.

От ui-ux-pro-max: styles.csv №50 „clear hierarchy, single accent color“, colors.csv №38 „Trust teal + professional blue“, typography.csv №14 „Serif + Sans“, ux-guidelines.csv №36 „Minimum 4.5:1 ratio for normal text“, №22 „Minimum 44x44px touch targets“, №9 „Check prefers-reduced-motion media query“ и web-interface.csv №7 „Use :focus-visible with ring/outline“. Цветовете, запазените шрифтове, чиповете и измерванията следват тези насоки.

## Отделна задача · Уязвимости в заключените зависимости

npm audit --json потвърди 20 записа: 10 moderate, 9 high и 1 critical. Записът може да посочва няколко бюлетина или да наследява проблема от друга зависимост. Версиите са от текущия lockfile. Актуализацията на зависимостите е отделна задача.

| Пакет | Заключена версия | Оценка | GHSA или засегната зависимост |
|---|---|---|---|
| @eslint/config-array | 0.23.5 | moderate | via minimatch |
| @typescript-eslint/eslint-plugin | 8.60.0 | moderate | via @typescript-eslint/type-utils, via @typescript-eslint/utils |
| @typescript-eslint/parser | 8.60.0 | moderate | via @typescript-eslint/typescript-estree |
| @typescript-eslint/type-utils | 8.60.0 | moderate | via @typescript-eslint/typescript-estree, via @typescript-eslint/utils |
| @typescript-eslint/typescript-estree | 8.60.0 | moderate | via minimatch |
| @typescript-eslint/utils | 8.60.0 | moderate | via @typescript-eslint/typescript-estree |
| baseline-browser-mapping | 2.10.32 | moderate | GHSA-w5vr-8v7q-w6rv |
| brace-expansion | 5.0.6 | high | GHSA-3jxr-9vmj-r5cp, GHSA-mh99-v99m-4gvg, GHSA-rgw5-rvv9-x895, GHSA-q2hr-2g5m-vwhr, GHSA-qhr7-859c-m2p7, GHSA-6j4f-fj2g-mc7p |
| browserslist | 4.28.2 | high | GHSA-c83g-rgw3-j3cx, GHSA-73wf-gq98-2v4g |
| cross-spawn | 7.0.6 | critical | GHSA-ghv9-86vm-4v8m, GHSA-m6qr-m48x-3xhh, GHSA-w3gc-668g-rf8f |
| eslint | 10.4.0 | moderate | via minimatch |
| minimatch | 10.2.5 | moderate | GHSA-g3hv-75wg-m249, GHSA-c859-jr93-m5j4 |
| nanoid | 3.3.12 | high | GHSA-28wg-ghj8-5hjv, GHSA-2v37-7h3g-55p8 |
| postcss | 8.5.15 | high | GHSA-fxqj-rqcc-2cmp, GHSA-r28c-9q8g-f849 |
| react-router | 7.18.0 | high | GHSA-qwww-vcr4-c8h2, GHSA-2rq8-3rm6-2w8f, GHSA-qhgm-jj2j-75wj, GHSA-mjj8-rxh9-q8f5, GHSA-7m2v-44vx-v55w, GHSA-x8j4-g9rr-8j87, GHSA-8wpx-2pj4-ggvx |
| react-router-dom | 7.18.0 | high | via react-router |
| source-map-js | 1.2.1 | high | GHSA-68fv-2mgg-jv7q |
| typescript-eslint | 8.60.0 | moderate | via @typescript-eslint/eslint-plugin, via @typescript-eslint/parser, via @typescript-eslint/typescript-estree, via @typescript-eslint/utils |
| vite | 8.0.14 | high | GHSA-v6wh-96g9-6wx3, GHSA-698v-4r3x-3vcv, GHSA-r825-w8mm-5pxw, GHSA-587h-7wmj-h5pm, GHSA-9jrq-w75r-8gcw, GHSA-rq7h-c2jc-7f22, GHSA-fx2h-pf6j-xcff |
| zod | 4.4.3 | high | GHSA-mrhx-c7xc-m3w5 |
