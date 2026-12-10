# Преглед: портрети на 8 героя и карти по тип място

Клон `feature/portraits-and-place-cards` (от `main` @ `a18cac3`).

## Снимки
`before-*` са от `main` @ `a18cac3`, `after-*` са от клона. Размери 1440 и 390 px, БГ и ЕН.

| Файлове | Какво |
|---|---|
| `*-guess-grid-*` | `/guess`, цяла страница |
| `*-plan-{beach,old-town,sunset,night}-*` | секцията „За по питие в района“ на `/plan` |
| `*-dialog-<герой>-*` | диалог на герой (1440 БГ и 390 ЕН; в `after` всичките 8, в `before` само Данчо) |
| `*-ask-list-*`, `*-ask-dialog-*` | „Питай всички“ (кръглите аватари) |
| `*-talk-to-*` | редът „Говори с“ в диалога на място |

## Портрети
`src/assets/characters/<id>.webp`, 800×1000, качество 82: mariana, krasi, iveta, dancho, ruska, vladi, zhoro, mitko. Другите 12 героя остават с плочката. Кръглите аватари показват лицето от същия файл. Alt: „Илюстрация: <име>, <занаят>“. Неоновите надписи зад Жоро са замъглени.

## Карти по тип място (`/plan`)
| Беше | Сега | Ритъм |
|---|---|---|
| Palm Beach Bar & Grill | Бар на плажа по залез | Плаж |
| Vega | Риба и шопска край лодките | Стар град |
| NOTI Piano Bar | Вечер на терасата край пристанището | Залез |
| The Funny Pub | Квартален бар с наливна бира | Нощ |

Картата има значка „Илюстрация“, заглавие и подпис; няма име, адрес и връзка. `place-cocktail-bar.webp` е готова, но не се ползва: сред реалните карти няма коктейл бар.

## Остават за решение
В `src/data/planVenues.ts`, непроменени: `venue-beach-bar-kimbo` (Beach Bar KIMBO), `venue-sale-marino` (Sale Marino), `venue-dionis` (Dionis), `venue-soul-beach` (Soul Beach), `venue-bedroom-beach-club` (Bedroom Beach Club). Всяка показва име, снимка, район или адрес и бутон към Google Maps.

## Проверки
`tsc -b`, `npm run lint`, `npm run build`, `npm run media:check`: чисти. Без грешки в конзолата, без счупени изображения и без хоризонтален скрол на заснетите страници.
