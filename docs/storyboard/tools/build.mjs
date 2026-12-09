// Generates the static storyboard prototype: docs/storyboard/index.html and home.html.
// Run from the repository root: node docs/storyboard/tools/build.mjs
// The output pages are plain HTML + CSS + inline SVG (no JavaScript). This script
// does not import application code: the copy, facts and map geometry below are
// verbatim copies, checked against src/ by tools/verify.mjs.
import fs from 'node:fs'
import path from 'node:path'
import { pathToFileURL } from 'node:url'

const dir = path.join(process.cwd(), 'docs/storyboard')
const img = file => `../../src/assets/optimized/${file}`

// ---------- Copy: verbatim from src/i18n/copy.ts ----------
export const copy = {
  'nav.brand': { en: 'Sunny Beach & Beyond', bg: 'Слънчев бряг и отвъд' },
  'nav.discover': { en: 'Discover', bg: 'Открий' },
  'nav.plan': { en: 'Plan', bg: 'Планирай' },
  'hero.eyebrow': { en: 'Bulgaria · The Black Sea', bg: 'България · Черно море' },
  'hero.title': { en: 'Sunny Beach.', bg: 'Слънчев бряг.' },
  'hero.titleAccent': { en: 'And beyond.', bg: 'И отвъд.' },
  'hero.accentWord': { en: 'beyond', bg: 'отвъд' },
  'hero.body': { en: 'A stretch of sand, the lanes of Nessebar, an evening by the sea. Follow your own compass.', bg: 'Пясък, улиците на Несебър, вечер край морето. Последвай своя компас.' },
  'hero.explore': { en: 'Discover the coast', bg: 'Открий крайбрежието' },
  'hero.plan': { en: 'Plan a day', bg: 'Планирай деня' },
  'hero.imageAlt': { en: 'Aerial coastal image with a curving beach, buildings, and sea', bg: 'Крайбрежен изглед от високо с извит плаж, сгради и море' },
  'journey.start': { en: 'From the first light', bg: 'С първата светлина' },
  'journey.coast': { en: 'Along the shore', bg: 'По морския бряг' },
  'journey.evening': { en: 'As day becomes evening', bg: 'Когато денят става вечер' },
  'rhythm.title': { en: 'Choose your rhythm.', bg: 'Избери своя ритъм.' },
  'rhythm.accentWord': { en: 'rhythm', bg: 'ритъм' },
  'rhythm.intro': { en: 'Start with the kind of day you want, then choose places or a ready example.', bg: 'Започни с желания ден, после избери места или готов пример.' },
  'rhythm.beach': { en: 'Beach', bg: 'Плаж' },
  'rhythm.beach.body': { en: 'Stay by one stretch of sand.', bg: 'Остани край една плажна ивица.' },
  'rhythm.old-town': { en: 'Old town', bg: 'Старият град' },
  'rhythm.old-town.body': { en: 'Walk the lanes and sea edge.', bg: 'Разходи се по улиците до морето.' },
  'rhythm.sunset': { en: 'Sunset', bg: 'Залез' },
  'rhythm.sunset.body': { en: 'Slow down near the marina.', bg: 'Забави темпото край марината.' },
  'rhythm.night': { en: 'Night', bg: 'Нощ' },
  'rhythm.night.body': { en: 'Decide the return before going out.', bg: 'Реши как ще се върнеш предварително.' },
  'rhythm.places': { en: 'See places', bg: 'Виж местата' },
  'rhythm.plan': { en: 'See the plan', bg: 'Виж плана' },
  'chapters.title': { en: 'Four directions. One coast.', bg: 'Четири посоки. Един бряг.' },
  'chapters.accentWord': { en: 'coast', bg: 'бряг' },
  'chapters.intro': { en: 'Choose an area before choosing a stop.', bg: 'Избери район, преди да избереш спирка.' },
  'chapters.mountains': { en: 'Balkan Mountains', bg: 'Стара планина' },
  'chapters.sea': { en: 'Black Sea', bg: 'Черно море' },
  'chapters.sunny-beach.action': { en: 'Explore Sunny Beach', bg: 'Открий Слънчев бряг' },
  'chapters.nessebar.action': { en: 'Explore Nessebar', bg: 'Открий Несебър' },
  'chapters.sveti-vlas.action': { en: 'Explore Sveti Vlas', bg: 'Открий Свети Влас' },
  'chapters.elenite.action': { en: 'Explore Elenite', bg: 'Открий Елените' },
  'area.sunny-beach': { en: 'Sunny Beach', bg: 'Слънчев бряг' },
  'area.nessebar': { en: 'Nessebar', bg: 'Несебър' },
  'area.sveti-vlas': { en: 'Sveti Vlas', bg: 'Свети Влас' },
  'area.elenite': { en: 'Elenite', bg: 'Елените' },
  'story.label': { en: 'Leave time to wander', bg: 'Остави време за разходка' },
  'story.title': { en: 'Nessebar, on foot.', bg: 'Несебър пеша.' },
  'story.accentWord': { en: 'foot', bg: 'пеша' },
  'story.body': { en: 'Take your time in the old streets: notice the stonework and old houses, pause by a church, then find a view of the waterfront. The walk is the point; choose your own turns.', bg: 'Върви спокойно из старите улици: забележи каменните детайли и къщите, спри край църква, после потърси гледка към брега. Самата разходка е целта; избери своите отклонения.' },
  'story.action': { en: 'Find Nessebar places', bg: 'Намери места в Несебър' },
  'teaser.title': { en: 'Stay for the evening.', bg: 'Остани за вечерта.' },
  'teaser.accentWord': { en: 'evening', bg: 'вечерта' },
  'teaser.intro': { en: 'A beach day can become dinner, a marina walk or a night out. Choose a pace, then keep the way back in mind.', bg: 'Плажният ден може да продължи с вечеря, разходка край марината или нощ навън. Избери своя ритъм и помисли за връщането.' },
  'teaser.action': { en: 'Plan your day', bg: 'Подреди деня си' },
  'footer.signoffLead': { en: 'The Black Sea, ', bg: 'Черно море, ' },
  'footer.signoffAccent': { en: 'up close.', bg: 'отблизо.' },
  'footer.coast': { en: 'Bulgarian Black Sea coast', bg: 'Българско Черноморие' },
}

// ---------- Areas: chapter text and facts verbatim from src/data/areaStories.ts ----------
export const areas = [
  { id: 'sunny-beach', photo: 'coast-day-1200.webp', mobile: 'coast-day-1200.webp', pos: '50% 60%', map: { x: 203, y: 285, side: 'right' },
    chapter: { en: 'Over 6 km of sandy beach make room for swimming, water sports and beach bars. Restaurants and clubs give the resort a livelier evening pace; choose your stretch before planning the rest of the day.', bg: 'Над 6 км пясъчен плаж оставят място за плуване, водни спортове и плажни барове. Ресторантите и клубовете носят по-оживени вечери; избери своята част от курорта, преди да подредиш деня.' },
    facts: [[{ bg: 'над 6 км', en: 'over 6 km' }, { bg: 'плажна ивица', en: 'of beach' }], [{ bg: '1958', en: '1958' }, { bg: 'начало на изграждането', en: 'construction began' }], [{ bg: '1995', en: '1995' }, { bg: 'първи Син флаг в България', en: 'Bulgaria’s first Blue Flag' }]] },
  { id: 'nessebar', photo: 'coast-nessebar-1500.webp', mobile: 'coast-nessebar-1500.webp', pos: '52% 50%', map: { x: 328, y: 512, side: 'below' },
    chapter: { en: 'Walk through a town with over 3,000 years of history. Ancient remains, medieval churches and traditional houses sit beside the sea; the Old Town joined the UNESCO World Heritage List in 1983.', bg: 'Разходи се из град с над 3000 години история. Антични останки, средновековни църкви и традиционни къщи се редят край морето; Старият град е вписан в списъка на ЮНЕСКО през 1983 г.' },
    facts: [[{ bg: 'над 3000', en: 'over 3,000' }, { bg: 'години история', en: 'years of history' }], [{ bg: '1983', en: '1983' }, { bg: 'в списъка на ЮНЕСКО', en: 'UNESCO World Heritage' }], [{ bg: 'около 850 м', en: 'about 850 m' }, { bg: 'дължина на полуострова', en: 'peninsula length' }]] },
  { id: 'sveti-vlas', photo: 'coast-marina-1300.webp', mobile: 'coast-marina-1300.webp', pos: '50% 55%', map: { x: 455, y: 124, side: 'above' },
    chapter: { en: 'Below the Balkan Mountains, Sveti Vlas brings together beaches, holiday complexes and Marina Dinevi. Walk by the boats or find a table with a sea view; ask locally about yacht trips before planning one.', bg: 'Под Стара планина Свети Влас събира плажове, ваканционни комплекси и Марина Диневи. Разходи се край лодките или потърси маса с морска гледка; провери на място възможностите за яхтена разходка.' },
    facts: [[{ bg: '300', en: '300' }, { bg: 'места за яхти', en: 'yacht berths' }], [{ bg: '3', en: '3' }, { bg: 'основни кея', en: 'main piers' }], [{ bg: '5', en: '5' }, { bg: 'плаващи понтона', en: 'floating pontoons' }]] },
  { id: 'elenite', photo: 'coast-elenite-1200.webp', mobile: 'coast-elenite-640.webp', pos: '42% 50%', map: { x: 742, y: 168, side: 'above' },
    chapter: { en: 'Elenite sits on the coast below the southern slopes of the Balkan Mountains. Greenery and holiday development frame a slower day here; check current access and services before making the journey.', bg: 'Елените е на брега под южните склонове на Стара планина. Зеленината и ваканционното застрояване оформят място за по-бавен ден; провери актуалния достъп и услугите, преди да тръгнеш.' },
    facts: [] },
]
const lights = ['var(--light-noon)', 'var(--light-afternoon)', 'var(--light-sunset)', 'var(--light-dusk)']
const rhythms = [
  { id: 'beach', photo: 'coast-beach-1200.webp' },
  { id: 'old-town', photo: 'coast-nessebar-1500.webp' },
  { id: 'sunset', photo: 'coast-marina-1300.webp' },
  { id: 'night', photo: 'coast-night-1300.webp' },
]

// ---------- BayMap geometry: verbatim from src/components/sections/BayMap.tsx ----------
export const geo = {
  frame: { x: 60, y: 0, width: 792, height: 640 },
  coast: ['C820 172 790 180 765 176C745 173 725 166 700 162', 'C670 157 640 146 610 136C585 128 560 126 535 132', 'C510 135 485 126 455 122C420 118 380 108 345 102', 'C318 98 296 104 276 118C250 136 228 168 216 205', 'C206 238 202 270 201 300C200 340 199 380 202 420', 'C205 450 214 470 230 486C242 498 256 504 270 506', 'L296 506C300 498 312 494 328 494C344 494 357 499 360 507', 'C362 516 352 524 334 526C316 528 302 523 296 515L272 516', 'C258 520 246 530 236 542C222 560 204 578 182 592C162 604 140 612 120 618C100 624 80 632 60 638'].join(''),
  sand: 'M276 118C250 136 228 168 216 205C206 238 202 270 201 300C200 340 199 380 202 420C205 450 214 470 230 486',
  marina: 'M510 133L518 147L536 145',
  ridges: ['M300 78C380 64 460 70 540 84S700 112 852 120', 'M330 52C410 38 500 44 580 58S730 84 852 92', 'M370 28C450 16 540 20 620 32S760 56 852 62', 'M430 8C510 -2 600 2 680 12S800 28 852 32'],
  depths: ['M852 232C700 238 580 202 480 198C380 194 300 202 262 252C232 292 234 400 250 452', 'M852 332C740 332 640 302 560 302C460 302 400 362 400 442C400 502 440 562 470 640'],
  segments: ['M203 285C225 345 262 440 328 512', 'M328 512C470 470 520 260 455 124', 'M455 124C520 175 640 195 742 168'],
}
const land = `M60 0H852V166${geo.coast}Z`
const coastline = `M852 166${geo.coast}`

// ---------- helpers ----------
const esc = s => s.replaceAll('&', '&amp;').replaceAll('<', '&lt;')
const L = v => `<span data-l="en">${esc(v.en)}</span><span data-l="bg">${esc(v.bg)}</span>`
const t = key => { if (!copy[key]) throw new Error('Missing copy ' + key); return L(copy[key]) }
const accent = (value, word) => {
  const one = lang => {
    const s = value[lang], w = word[lang], i = s.indexOf(w)
    if (i < 0) throw new Error(`Accent ${w} not in ${s}`)
    return `<span data-l="${lang}">${esc(s.slice(0, i))}<em class="sb-acc">${esc(w)}</em>${esc(s.slice(i + w.length))}</span>`
  }
  return one('en') + one('bg')
}
const ta = (key, wordKey) => accent(copy[key], copy[wordKey])
const arrow = '<svg class="sb-arrow" viewBox="0 0 16 16" aria-hidden="true"><path d="M4 12L12 4M5.5 4H12V10.5" fill="none" stroke="currentColor" stroke-width="1.6"/></svg>'
const arrowRight = '<svg class="sb-arrow" viewBox="0 0 16 16" aria-hidden="true"><path d="M2.5 8H13M9 4L13 8L9 12" fill="none" stroke="currentColor" stroke-width="1.6"/></svg>'
const compassIcon = '<svg viewBox="0 0 34 34" aria-hidden="true"><circle cx="17" cy="17" r="16" fill="none" stroke="#FAF7EF" stroke-opacity=".35"/><circle cx="17" cy="17" r="9" fill="none" stroke="#FAF7EF"/><path d="M17 10L20 17L17 24L14 17Z" fill="#FAF7EF"/></svg>'
const pct = (x, y) => `left:${((x - geo.frame.x) / geo.frame.width * 100).toFixed(2)}%;top:${((y - geo.frame.y) / geo.frame.height * 100).toFixed(2)}%`

// ---------- header and footer ----------
const nav = () => `<header class="sb-nav"><div class="sb-wrap sb-nav__in">
  <span class="sb-nav__brand">${compassIcon}<span class="sb-nav__name">${t('nav.brand')}</span></span>
  <span class="sb-nav__links"><span>${t('nav.discover')}</span><span>${t('nav.plan')}</span></span>
  <span class="sb-nav__lang"><span class="is-bg">BG</span><span class="is-en">EN</span></span>
  <span class="sb-nav__menu" aria-hidden="true"></span></div></header>`
const footer = () => `<footer class="sb-foot"><div class="sb-wrap">
  <p class="sb-foot__sign">${L(copy['footer.signoffLead'])}<em class="sb-acc">${t('footer.signoffAccent')}</em></p>
  <div class="sb-foot__row"><div><strong>${t('nav.brand')}</strong>${t('footer.coast')}</div><small>© 2026 ${t('nav.brand')}</small></div></div></footer>`

// ---------- 01 hero ----------
const hero = (state = 'settled') => `<section class="sb-hero" data-state="${state}" aria-labelledby="sb-hero-title">
  <div class="sb-hero__media">
    <img class="sb-hero__img sb-only-d" src="${img('hero-desktop-1672.webp')}" width="1672" height="941" alt="${esc(copy['hero.imageAlt'].en)}">
    <img class="sb-hero__img sb-only-m" src="${img('hero-mobile-640.webp')}" width="640" height="900" alt="${esc(copy['hero.imageAlt'].en)}">
  </div>
  <div class="sb-hero__shade" aria-hidden="true"></div>
  <div class="sb-hero__content"><div class="sb-wrap">
    <p class="sb-hero__eyebrow">${t('hero.eyebrow')}</p>
    <h1 id="sb-hero-title"><span class="sb-hero__line"><span>${t('hero.title')}</span></span><span class="sb-hero__line"><span>${ta('hero.titleAccent', 'hero.accentWord')}</span></span></h1>
    <p class="sb-hero__body">${t('hero.body')}</p>
    <div class="sb-hero__actions"><a class="sb-btn sb-btn--gold" href="#">${t('hero.explore')} ${arrowRight}</a><a class="sb-btn" href="#">${t('hero.plan')} ${arrowRight}</a></div>
  </div></div>
  <div class="sb-hero__edge" aria-hidden="true"></div>
</section>`

// ---------- 02 rhythm ----------
// Rhythm icons: the SVG of src/components/ui/CoastMark.tsx for these four kinds, verbatim.
const coastMark = kind => `<svg class="coast-mark" viewBox="0 0 120 120" fill="none" stroke="currentColor" stroke-width="1.25" aria-hidden="true" focusable="false"><circle cx="60" cy="60" r="53" opacity=".45"/>${
  kind === 'beach' || kind === 'sunset'
    ? `<path d="M18 70h84M25 81h70M35 92h50"/><path d="${kind === 'sunset' ? 'M39 70a21 21 0 0 1 42 0' : 'M43 47a17 17 0 1 0 34 0 17 17 0 1 0-34 0'}"/><path d="M60 20v7m-30 8 6 4m48 0 6-4"/>`
    : kind === 'night'
      ? '<path d="M76 27a31 31 0 1 0 17 48 31 31 0 0 1-17-48Z"/><path d="m87 28 2 8 8 2-8 2-2 8-2-8-8-2 8-2Z"/><path d="M34 94h52M45 101h30"/>'
      : '<path d="M29 81V49l15-11 16 11v32M44 38V24l18 6-18 6m16 45V56l16-10 15 10v25M38 81V61h13v20m19-15h11m-57 22h72M33 96h54"/><path d="M18 104c7-5 14 5 21 0s14 5 21 0 14 5 21 0 14 5 21 0"/>'
}</svg>`
const rhythm = (active = 'beach') => {
  const current = rhythms.find(r => r.id === active)
  return `<section class="sb-rhythm" aria-labelledby="sb-rhythm-title">
  <div class="sb-rhythm__text sb-wrap">
    <p class="sb-eyebrow">${t('journey.start')}</p>
    <h2 id="sb-rhythm-title">${ta('rhythm.title', 'rhythm.accentWord')}</h2>
    <p class="sb-rhythm__intro">${t('rhythm.intro')}</p>
    <div class="sb-rhythm__photo sb-only-m"><img src="${img(current.photo)}" alt=""></div>
    <ol class="sb-choices">${rhythms.map(r => `<li class="sb-choice" aria-pressed="${r.id === active}"><span class="sb-choice__mark">${coastMark(r.id)}</span><span><strong>${t(`rhythm.${r.id}`)}</strong><small>${t(`rhythm.${r.id}.body`)}</small></span>${arrow}</li>`).join('')}</ol>
    <div class="sb-rhythm__links"><a class="sb-link" href="#">${t('rhythm.places')} ${arrow}</a><a class="sb-link" href="#">${t('rhythm.plan')} ${arrow}</a></div>
  </div>
  <div class="sb-rhythm__photo sb-only-d"><img src="${img(current.photo)}" alt=""></div>
</section>`
}

// ---------- map ----------
const mapSvg = (id, { drawn } = {}) => {
  // drawn: per-segment visibility (CSS expression or number); default follows the scene progress.
  const seg = i => drawn ? drawn[i] : `var(--r${i + 1})`
  return `<svg viewBox="${geo.frame.x} ${geo.frame.y} ${geo.frame.width} ${geo.frame.height}" aria-hidden="true">
  <defs><mask id="${id}" maskUnits="userSpaceOnUse" x="${geo.frame.x}" y="${geo.frame.y}" width="${geo.frame.width}" height="${geo.frame.height}">${geo.segments.map((d, i) => `<path class="sb-map__mask" d="${d}" pathLength="1" style="stroke-dashoffset:calc(1 - ${seg(i)})"/>`).join('')}</mask></defs>
  ${geo.depths.map(d => `<path class="sb-map__depth" d="${d}"/>`).join('')}
  <path class="sb-map__land" d="${land}"/>
  ${geo.ridges.map(d => `<path class="sb-map__ridge" d="${d}"/>`).join('')}
  <path class="sb-map__coast" d="${coastline}"/><path class="sb-map__sand" d="${geo.sand}"/><path class="sb-map__marina" d="${geo.marina}"/>
  ${geo.segments.map(d => `<path class="sb-map__ghost" d="${d}"/>`).join('')}
  <g mask="url(#${id})">${geo.segments.map(d => `<path class="sb-map__route" d="${d}"/>`).join('')}</g>
</svg>`
}
const mapLabels = (on) => `<span class="sb-map__region" style="${pct(700, 40)}">${t('chapters.mountains')}</span>
  <span class="sb-map__region" style="${pct(640, 420)}">${t('chapters.sea')}</span>
  ${areas.map((a, i) => `<span class="sb-map__pt" data-side="${a.map.side}" style="${pct(a.map.x, a.map.y)};--on:${on(i)}"><span class="sb-map__dot"><i></i></span><span class="sb-map__name">${t(`area.${a.id}`)}</span></span>`).join('')}`
const map = (id, opts = {}) => `<div class="sb-map">${mapSvg(id, opts)}${mapLabels(opts.on ?? (i => `var(--v${i})`))}</div>`
// The compass of BayMap, moved from the map's corner into the scene's legend.
const compass = () => '<svg class="sb-compass" viewBox="0 0 52 52" aria-hidden="true"><circle cx="26" cy="26" r="25"/><path class="sb-compass__rose" d="M26 6L32 26L26 46L20 26Z"/><path class="sb-compass__needle" d="M26 6L32 26H20Z"/></svg>'

// ---------- 03 coast scene, desktop stage at progress k ----------
let stageCount = 0
const stage = k => `<div class="sb-stage" ${k === null ? '' : `style="--k:${k}"`}>
  ${map(`sb-route-${++stageCount}`)}
  <div class="sb-stage__title"><p class="sb-eyebrow">${t('journey.coast')}</p><h2>${ta('chapters.title', 'chapters.accentWord')}</h2></div>
  <div class="sb-stage__legend">${compass()}<p>${t('chapters.intro')}</p></div>
  <div class="sb-photo"><div class="sb-photos">${areas.map((a, i) => `<img data-i="${i}" src="${img(a.photo)}" style="object-position:${a.pos}" alt="">`).join('')}</div></div>
  <div class="sb-stage__story">
    <div class="sb-names">${areas.map((a, i) => `<div class="sb-name" data-i="${i}"><h3>${t(`area.${a.id}`)}</h3></div>`).join('')}</div>
    <div class="sb-texts">${areas.map((a, i) => `<div class="sb-text sb-v${i}"><p>${L(a.chapter)}</p>${facts(a)}<a class="sb-link" href="#">${t(`chapters.${a.id}.action`)} ${arrow}</a></div>`).join('')}</div>
  </div>
</div>`
const facts = a => a.facts.length ? `<dl class="sb-facts">${a.facts.map(([v, l]) => `<div><dt>${L(l)}</dt><dd>${L(v)}</dd></div>`).join('')}</dl>` : ''
const sceneDesktop = () => `<section class="sb-scene sb-only-d" aria-labelledby="sb-scene-title">
  <div class="sb-scene__track">${stage(null)}</div>
  <div class="sb-scene__static">${[-0.05, 0.3, 1.3, 2.3, 3.3].map(k => stage(k)).join('')}</div>
</section>`

// ---------- 03 coast scene, mobile ----------
// A small route glyph (a stop on the dashed line), aria-hidden, instead of numbers or mini-maps.
const glyph = '<svg viewBox="0 0 30 14" aria-hidden="true"><path class="sb-glyph-tail" d="M2 7H16"/><circle class="sb-glyph-dot" cx="23" cy="7" r="5"/></svg>'
let mapCount = 0
const chapter = (i, e = 1) => {
  const a = areas[i]
  return `<article class="sb-chapter" style="--field:${lights[i]};--prev:${i ? lights[i - 1] : 'var(--light-noon)'};--e:${e}">
  <div class="sb-chapter__photo"><img src="${img(a.mobile)}" style="object-position:${a.pos}" alt=""></div>
  <div class="sb-wrap"><div class="sb-chapter__head">${glyph}<div class="sb-chapter__name"><h3>${t(`area.${a.id}`)}</h3></div></div>
    <div class="sb-chapter__body"><p>${L(a.chapter)}</p>${facts(a)}<a class="sb-link" href="#">${t(`chapters.${a.id}.action`)} ${arrow}</a></div></div>
</article>`
}
const overview = () => `<div class="sb-coastm__overview sb-wrap">
  <p class="sb-eyebrow">${t('journey.coast')}</p><h2>${ta('chapters.title', 'chapters.accentWord')}</h2>
  ${map(`sb-over-${++mapCount}`, { drawn: [1, 1, 1], on: () => 0 })}
  <div class="sb-stage__legend sb-coastm__legend">${compass()}<p class="sb-coastm__intro">${t('chapters.intro')}</p></div></div>`
const sceneMobile = (from = 0, to = 3, enter = {}) => `<section class="sb-coastm sb-only-m">${from === 0 ? overview() : ''}${areas.map((_, i) => i >= from && i <= to ? chapter(i, enter[i] ?? 1) : '').join('')}</section>`

// ---------- 04 story ----------
// One continuous run of the BayMap coastline (verbatim pieces): the mainland shore, the causeway
// and the Nessebar peninsula, then the southern shore. The peninsula outline encloses the headline.
const storyPaths = {
  north: 'M202 420C205 450 214 470 230 486C242 498 256 504 270 506',
  peninsula: 'M270 506L296 506C300 498 312 494 328 494C344 494 357 499 360 507C362 516 352 524 334 526C316 528 302 523 296 515L272 516',
  south: 'M272 516C258 520 246 530 236 542C222 560 204 578 182 592',
}
const storyMark = `<svg viewBox="182 420 180 172" preserveAspectRatio="none" aria-hidden="true"><path class="sb-story__ground" d="${storyPaths.north}"/><path d="${storyPaths.peninsula}"/><path class="sb-story__ground" d="${storyPaths.south}"/></svg>`
// Headline in two lines (split at the first space); the accent word keeps its italic.
const twoLines = (key, wordKey) => ['en', 'bg'].map(lang => {
  const s = copy[key][lang], w = copy[wordKey][lang], cut = s.indexOf(' ')
  const line = part => { const i = part.indexOf(w); return i < 0 ? esc(part) : `${esc(part.slice(0, i))}<em class="sb-acc">${esc(w)}</em>${esc(part.slice(i + w.length))}` }
  return `<span data-l="${lang}"><span>${line(s.slice(0, cut))}</span><span>${line(s.slice(cut + 1))}</span></span>`
}).join('')
const story = () => `<section class="sb-story" aria-labelledby="sb-story-title">
  <div class="sb-wrap sb-story__head"><p class="sb-eyebrow">${t('story.label')}</p>
    <div class="sb-story__mark">${storyMark}<h2 id="sb-story-title">${twoLines('story.title', 'story.accentWord')}</h2></div></div>
  <div class="sb-wrap sb-story__body"><p>${t('story.body')}</p><a class="sb-link" href="#">${t('story.action')} ${arrow}</a></div>
</section>`

// ---------- 05 evening ----------
const evening = () => `<section class="sb-evening" aria-labelledby="sb-evening-title">
  <div class="sb-evening__photo"><img src="${img('coast-night-1300.webp')}" alt=""></div>
  <div class="sb-evening__copy sb-wrap"><p class="sb-eyebrow">${t('journey.evening')}</p>
    <h2 id="sb-evening-title">${ta('teaser.title', 'teaser.accentWord')}</h2><div class="sb-evening__horizon" aria-hidden="true"></div>
    <p>${t('teaser.intro')}</p><a class="sb-btn sb-btn--gold" href="#">${t('teaser.action')} ${arrowRight}</a></div>
</section>`

// ---------- full page ----------
const fonts = '<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,500;0,600;1,500;1,600&amp;family=Inter:wght@400;500;600;700&amp;family=JetBrains+Mono:wght@500;600&amp;display=swap">'
const homeHtml = () => `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Homepage prototype</title>${fonts}<link rel="stylesheet" href="storyboard.css">
<style>html,body{margin:0;background:#082A3C}</style></head>
<body><i id="bg"></i><i id="en"></i>
<div class="sb-root" data-page>${nav()}<main>${hero()}${rhythm('beach')}${sceneDesktop()}${sceneMobile()}${story()}${evening()}</main>${footer()}</div>
</body></html>`

// ---------- artboards ----------
const tail = (html, px) => `<div class="ab-tail" style="height:${px}px">${html}</div>`
const head = (html, px) => `<div class="ab-head" style="height:${px}px">${html}</div>`
const board = (kind, id, title, body, notes = '') => `<div class="ab${kind === 'm' ? ' ab--m' : ''}" data-frame="${id}" data-title="${esc(title)}"><div class="sb-root">${nav()}<div class="ab__content"><div class="ab__shift">${body}</div>${notes}</div></div></div>`
const note = (label, style) => `<div class="ab-note" style="${style}"><span>${label}</span></div>`

// Each frame has one artboard, or several `parts` (the settled areas shown side by side).
const desktopFrames = [
  { id: 'd1', title: 'Hero, first frame (≈100 ms of 850 ms)', light: 'Morning: photograph on navy', body: hero('first'),
    notes: note('wide horizon band opens to the full frame', 'left:0;right:0;top:190px;height:216px'),
    text: 'The opening now takes 850 ms on every width (was 1,200 ms on desktop) and starts from a wide horizon band, so the first frame already shows the coast instead of a navy screen. The two title lines rise as the band opens.' },
  { id: 'd2', title: 'Hero, settled', light: 'Morning', body: hero(),
    text: 'One photograph, full bleed. The navy shade stays behind the text column and is gone by 75% of the width, so the beach and sea read across the right side. Parallax at most 5%; the title never moves on scroll.' },
  { id: 'd3', title: 'Hand-over: hero to rhythm', light: 'Morning, photo to cream', body: tail(hero(), 300) + rhythm('beach'),
    text: 'A deliberate scale step down: the 136 px title gives way to a 74 px heading, the full-bleed photograph to one half-bleed window. The sand tone of the photograph’s lower edge becomes the cream field (ERA: the next colour is taken from the photograph). No overlap.' },
  { id: 'd4', title: 'Rhythm, “Sunset” selected', light: 'Morning (the field does not change with the choice)', body: rhythm('sunset'),
    text: 'The existing rhythm icons are back, unchanged; no numerals. The duplicate label under the photograph is gone: the selected choice already names it. Choosing crossfades only the photograph (420 ms) and moves the gold rule.' },
  { id: 'd5', title: 'Coast scene, overture (k = −0.45)', light: 'Noon', body: stage(-0.45),
    notes: note('the photograph grows inside its silhouette', 'left:880px;top:60px;width:470px;height:300px'),
    text: 'The map is now the ground of the whole stage: land bleeds off the top and left edges, the sea is the light field. Title and legend sit on the map like a chart’s cartouche and key. The first photograph grows from a framed window into its final silhouette (Son Daven: one image becomes the next field’s window).' },
  { id: 'd6', title: 'Sunny Beach, settled (k = 0.3)', light: 'Noon', body: stage(0.3),
    text: 'Settled state. The photograph bleeds off the top and right; its left edge follows a shoreline curve over the map’s eastern edge, and its lower edge dissolves into the field. The name straddles that dissolve (ERA: giant type crossing image and field); description, facts and action form one group aligned to the name.' },
  { id: 'd7', title: 'Hand-over Sunny Beach → Nessebar (k = 0.88)', light: 'Noon blending into afternoon', body: stage(0.88),
    notes: note('one progress: route, wipe, name, group, light', 'left:20px;top:380px;width:1400px;height:440px'),
    text: 'One progress value drives the hand-over: the route draws to Nessebar, the Nessebar photograph wipes in from the map side inside the same silhouette, the old name has left its mask and the new one is rising, the group has crossfaded at the midpoint, and the field warms.' },
  { id: 'd8', title: 'Settled: Nessebar, Sveti Vlas, Elenite', light: 'Afternoon → sunset → dusk',
    parts: [['d8a', 'Nessebar, afternoon (k = 1.3)', stage(1.3)], ['d8b', 'Sveti Vlas, sunset (k = 2.3)', stage(2.3)], ['d8c', 'Elenite, dusk (k = 3.3)', stage(3.3)]],
    text: 'The final composition of every remaining area. The silhouette, name position and group alignment are identical for all four, so only photograph, words and light change. Dusk is now a muted twilight blue (white, sea-mist and a trace of navy-800/terracotta) instead of grey-sage. Elenite shows only its sourced text and action; there is no invented fact row.' },
  { id: 'd9', title: 'Nessebar pause at late dusk', light: 'Dusk → twilight → night', body: tail(stage(3.3), 90) + story(),
    text: 'Below the scene the light keeps falling: the dusk blue deepens into twilight (navy-800 with sea-mist/terracotta) within 150 px, then into night navy. The Nessebar peninsula from the same map is enlarged until its outline encloses the headline; the causeway and shore run out to the left edge, so the place name sits on its own peninsula.' },
  { id: 'd10', title: 'Evening and final call to action', light: 'Night', body: tail(evening(), 640) + footer(),
    text: 'Unchanged direction: the second full-bleed photograph, the copy on the right over the dark sea, one gold “Plan your day” button, then the footer on the same navy.' },
]
const mobileFrames = [
  { id: 'm1', title: 'Hero, first frame', light: 'Morning: photograph on navy', body: hero('first'),
    text: 'The same 850 ms opening from a wide horizon band.' },
  { id: 'm2', title: 'Hero, settled', light: 'Morning', body: hero(),
    text: 'Less sky: the portrait photograph is anchored at its lower edge and enlarged by 1.26, so the city, the beach curve and the sea fill the frame. The shade sits only behind the compact text block in the lower half.' },
  { id: 'm3', title: 'Rhythm, “Old town” selected', light: 'Morning', body: tail(hero(), 70) + rhythm('old-town'),
    text: 'A crisp edge with a gold hairline after the hero. The photograph sits above the choices; the existing icons mark them.' },
  { id: 'm4', title: 'Coast, overview map', light: 'Noon', body: sceneMobile(0, 0),
    text: 'One large map, wider than the screen so the land bleeds off the left edge, with the whole route drawn once on entry. The compass and the intro line form the legend. This is the only map on mobile.' },
  { id: 'm5', title: 'Coast, Sunny Beach → Nessebar', light: 'Noon to afternoon', body: tail(sceneMobile(0, 0), 230) + sceneMobile(1, 1),
    text: 'Chapters start with the photograph itself: no strip, no mini-map, no numeral. The photo dissolves into the field and the name overlaps that edge, as on desktop. A small aria-hidden route glyph (a stop on the dashed line) marks it as a place on the route above. Settled text, full opacity.' },
  { id: 'm6', title: 'Coast, Sveti Vlas at sunset', light: 'Sunset', body: tail(sceneMobile(1, 1), 90) + sceneMobile(2, 2),
    text: 'The same pattern for every chapter; only the photograph, words and light change. The field changes colour over 96 px between chapters.' },
  { id: 'm7', title: 'Coast, Elenite at dusk → pause', light: 'Dusk to twilight', body: tail(sceneMobile(2, 2), 40) + sceneMobile(3, 3) + story(),
    text: 'Elenite in the twilight-blue dusk, with only its sourced text and action. Below it the light deepens into the Nessebar pause without a band of another colour.' },
  { id: 'm8', title: 'Nessebar pause', light: 'Twilight to night', body: story() + evening(),
    text: 'The peninsula outline encloses the two-line headline; the causeway runs to the left edge. The section ends in navy and continues straight into the night photograph (the cream strip in the previous M8 was a frame artefact: that artboard ended before the next section).' },
  { id: 'm9', title: 'Evening and final call to action', light: 'Night', body: tail(story(), 90) + evening(),
    text: 'The night photograph opens out of the navy; text and a full-width gold button follow on navy, then the footer.' },
]

// ---------- diagrams ----------
const sceneDiagram = () => {
  const W = 1080, x0 = 150, x1 = W - 20, X = k => x0 + (k + 1) / 4.6 * (x1 - x0)
  const rows = ['Stage', 'Photograph', 'Area name', 'Text, facts, action', 'Route on map', 'Map point', 'Compass', 'Light field']
  const rowY = i => 46 + i * 34
  const colors = ['var(--light-noon)', 'var(--light-afternoon)', 'var(--light-sunset)', 'var(--light-dusk)']
  let s = `<svg class="dg" viewBox="0 0 ${W} 340" role="img" aria-label="Coast scene progress diagram"><style>.dg text{font:600 12px Inter,sans-serif;fill:#082A3C}.dg .s{font-weight:500;fill:#123F54}</style>`
  rows.forEach((r, i) => { s += `<text x="0" y="${rowY(i) + 13}">${r}</text><line x1="${x0}" x2="${x1}" y1="${rowY(i) + 9}" y2="${rowY(i) + 9}" stroke="#082A3C" stroke-opacity=".12"/>` })
  s += `<rect x="${X(-1)}" y="${rowY(0)}" width="${X(0) - X(-1)}" height="18" fill="#082A3C" opacity=".25"/><text class="s" x="${X(-1) + 6}" y="${rowY(0) + 13}">overture</text>`
  for (let i = 0; i < 4; i++) {
    s += `<rect x="${X(i)}" y="${rowY(0)}" width="${X(i + .6) - X(i)}" height="18" fill="#082A3C"/><text x="${X(i) + 6}" y="${rowY(0) + 13}" style="fill:#FAF7EF">hold</text>`
    if (i < 3) s += `<rect x="${X(i + .6)}" y="${rowY(0)}" width="${X(i + 1) - X(i + .6)}" height="18" fill="#C5A164"/>`
    const a = i === 0 ? -0.4 : i - .4, b = i === 0 ? 0 : i, at = r => a + (b - a) * r
    s += `<rect x="${X(i === 0 ? -1 : a)}" y="${rowY(1)}" width="${X(b) - X(i === 0 ? -1 : a)}" height="18" fill="#C5A164"/><text class="s" x="${X(i === 0 ? -1 : a) + 4}" y="${rowY(1) + 31}">${i === 0 ? 'grows inside the silhouette' : 'wipe in'}</text>`
    if (i > 0) s += `<rect x="${X(a)}" y="${rowY(2)}" width="${X(at(.35)) - X(a)}" height="18" fill="#79551F" opacity=".35"/>`
    s += `<rect x="${X(at(.35))}" y="${rowY(2)}" width="${X(at(.8)) - X(at(.35))}" height="18" fill="#79551F" opacity=".85"/>`
    s += `<rect x="${X(at(.3))}" y="${rowY(3)}" width="${X(at(.7)) - X(at(.3))}" height="18" fill="#79551F" opacity=".5"/><rect x="${X(at(.49))}" y="${rowY(3)}" width="${X(at(.51)) - X(at(.49))}" height="18" fill="#082A3C"/>`
    if (i > 0) s += `<line x1="${X(a)}" x2="${X(b)}" y1="${rowY(4) + 9}" y2="${rowY(4) + 9}" stroke="#79551F" stroke-width="4" stroke-dasharray="7 5"/>`
    s += `<circle cx="${X(at(.5))}" cy="${rowY(5) + 9}" r="6" fill="#79551F"/>`
    s += `<rect x="${X(a)}" y="${rowY(7)}" width="${X(i === 3 ? 3.6 : i + .6) - X(a)}" height="18" style="fill:${colors[i]}" stroke="#082A3C" stroke-opacity=".2"/>`
  }
  s += `<text class="s" x="${X(0.62)}" y="${rowY(2) + 31}">out 0–35% · in 35–80% of the hand-over</text><text class="s" x="${X(1.62)}" y="${rowY(3) + 31}">out by 50% · in 50–70%</text>`
  s += `<line x1="${X(-1)}" x2="${X(3.6)}" y1="${rowY(6) + 16}" y2="${rowY(6) + 2}" stroke="#79551F" stroke-width="2"/><text class="s" x="${X(-1)}" y="${rowY(6) + 31}">−30° → +30°, linear with progress</text>`
  ;[-1, 0, 1, 2, 3, 3.6].forEach(k => { s += `<text class="s" x="${X(k) - 8}" y="330">${k}</text><line x1="${X(k)}" x2="${X(k)}" y1="40" y2="316" stroke="#082A3C" stroke-opacity=".08"/>` })
  s += `<text class="s" x="0" y="330">k (progress)</text></svg>`
  return s
}
const pageDiagram = () => {
  const d = [['Hero', .92, .92, 'linear-gradient(90deg,#123F54,#3d7da0)', 'morning'], ['Rhythm', .92, 1.09, 'var(--light-morning)', 'morning'],
    ['Coast scene (pinned on desktop)', 4.62, 3.74, 'linear-gradient(90deg,var(--light-noon),var(--light-afternoon),var(--light-sunset),var(--light-dusk))', 'noon → afternoon → sunset → dusk'],
    ['Nessebar pause', .9, .91, 'linear-gradient(90deg,var(--light-dusk),var(--light-twilight) 30%,var(--light-twilight) 75%,var(--navy-950))', 'dusk → twilight → night'],
    ['Evening + CTA', .92, .85, 'var(--navy-950)', 'night'], ['Footer', .22, .27, 'var(--navy-950)', 'night']]
  const row = (idx, label) => {
    const total = d.reduce((s, x) => s + x[idx], 0)
    return `<div class="pd__row"><b>${label} · ${total.toFixed(1)} screens</b><div class="pd__bar">${d.map(s => `<span style="width:${s[idx] / total * 100}%;background:${s[3]}" title="${s[0]}"><em>${s[0]}<small>${s[idx]} vh · ${s[4]}</small></em></span>`).join('')}</div></div>`
  }
  return `<div class="pd">${row(1, 'Desktop 1440')}${row(2, 'Mobile 390')}</div>`
}

const frameHtml = (f, kind) => `<figure class="fr fr--${kind}${f.parts ? ' fr--parts' : ''}" id="${f.id}">
  ${f.parts ? `<div class="fr__parts">${f.parts.map(([id, title, body]) => `<div class="fr__part"><p class="fr__sub">${id.toUpperCase()} · ${title}</p>${board(kind, id, `${f.title}: ${title}`, body)}</div>`).join('')}</div>` : board(kind, f.id, f.title, f.body, f.notes ?? '')}
  <figcaption><span class="fr__n">${f.id.toUpperCase()}</span><h3>${f.title}</h3><p class="fr__light">Light: ${f.light}</p><p>${f.text}</p></figcaption></figure>`

const indexHtml = () => `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Homepage storyboard</title>${fonts}<link rel="stylesheet" href="storyboard.css"><link rel="stylesheet" href="viewer.css"></head>
<body>
<input type="radio" name="lang" id="lang-en" checked><input type="radio" name="lang" id="lang-bg">
<header class="vw-head"><div>
  <p class="vw-kicker">Sunny Beach &amp; Beyond · design proposal, revision 1, for approval · 2026-10-05</p>
  <h1>The homepage as one coastal day</h1>
  <p class="vw-lede">A static prototype of the proposed homepage. It uses only the existing photographs, fonts, colours and unchanged BG/EN copy. Nothing here is implemented in the application. Read with <a href="../HOME-STORYBOARD.md">HOME-STORYBOARD.md</a>.</p>
  <nav class="vw-toc"><a href="#current">Current state</a><a href="#revision">Before / after</a><a href="#sequence">Sequence</a><a href="#desktop">Desktop 1440</a><a href="#mobile">Mobile 390</a><a href="#scene">Coast scene</a><a href="#motion">Motion language</a><a href="#scroll">Scroll it</a><a href="#refs">References</a></nav>
  <div class="vw-lang" role="group" aria-label="Copy language"><label for="lang-en">EN</label><label for="lang-bg">BG</label></div>
</div></header>
<main class="vw">
<section id="current"><h2>1 · Current homepage (production preview, 2026-10-04)</h2>
  <p>Eight evenly spaced frames per width, top to bottom. Read the critique in HOME-STORYBOARD.md §1.</p>
  <div class="vw-sheets"><figure><img src="current/current-home-1440-en.jpg" alt="Current homepage at 1440 px, eight frames"><figcaption>1440 × 900, EN</figcaption></figure><figure><img src="current/current-home-390-bg.jpg" alt="Current homepage at 390 px, eight frames"><figcaption>390 × 844, BG</figcaption></figure></div>
</section>
<section id="revision"><h2>Revision 1 · before (81782e9) and after</h2>
  <p>The owner and reviewer asked for a unified coast scene, a deliberate dusk and Nessebar pause, a simpler mobile sequence, a shorter hero opening, the rhythm icons back and no decorative indices. Left: the 81782e9 frames; right: this revision. Old D8 (Sveti Vlas) pairs with new D8b. The original 81782e9 sheets remain at <code>frames/proposal-*.jpg</code>.</p>
  <div class="vw-sheets vw-sheets--ba"><figure><img src="frames/before-after-1440-en.jpg" alt="Before and after, desktop frames D5 to D9, English"><figcaption>Desktop D5–D9, EN (also <a href="frames/before-after-1440-bg.jpg">BG</a>)</figcaption></figure><figure><img src="frames/before-after-390-bg.jpg" alt="Before and after, mobile frames M4 to M8, Bulgarian"><figcaption>Mobile M4–M8, BG (also <a href="frames/before-after-390-en.jpg">EN</a>)</figcaption></figure></div>
</section>
<section id="sequence"><h2>2 · The sequence and the light cycle</h2>
  <p>One day from first light to night. Widths are proportional to the measured scroll length of home.html in viewport heights (plus the 68 px header). Each section has one main movement; the pauses are the rhythm section and the Nessebar story.</p>
  ${pageDiagram()}
</section>
<section id="desktop"><h2>3 · Desktop 1440 × 900: ten composition states (D8 shows three settled areas)</h2><div class="vw-frames">${desktopFrames.map(f => frameHtml(f, 'd')).join('')}</div></section>
<section id="mobile"><h2>4 · Mobile 390 × 844: nine composition states</h2><p>Designed as its own composition: one overview map, then four chapters that each start with their photograph. No pin, no scrubbing, no numerals or mini-maps; one entrance per chapter.</p><div class="vw-frames vw-frames--m">${mobileFrames.map(f => frameHtml(f, 'm')).join('')}</div></section>
<section id="scene"><h2>5 · Coast scene: one progress drives everything</h2>
  <p>Desktop only (≥ 1024 px wide and ≥ 600 px tall). The stage is pinned with native <code>position: sticky</code>; scroll position gives one progress value <code>k</code> from −1 to 3.6. Holds take 60% of each step, hand-overs 40%. Within a hand-over the old name leaves in the first 35%, the new name rises from 35% to 80%, and the text group switches at 50% so the two never overlap. React state changes only at each text midpoint.</p>
  ${sceneDiagram()}
</section>
<section id="motion"><h2>6 · Motion language</h2>
  <table class="vw-table"><thead><tr><th>Element</th><th>Rule</th></tr></thead><tbody>
  <tr><td>Curves</td><td><b>ease-out</b> cubic-bezier(.22, 1, .36, 1) for anything that enters or settles · <b>reveal</b> cubic-bezier(.76, 0, .24, 1) only for clip/mask openings of photographs · <b>linear</b> for every scroll-linked value (the scroll is the easing).</td></tr>
  <tr><td>Durations</td><td>180 ms micro (hover, focus, pressed) · 420 ms base (crossfades, text swaps) · 700 ms reveal (photo and heading entrances) · 850 ms hero opening on every width (from a wide horizon band). Stagger 90 ms. No sequence longer than 1 s.</td></tr>
  <tr><td>One reveal pattern</td><td>“Rise from the horizon”: heading lines rise from a mask (105% → 0, 700 ms, ease-out); copy fades and rises 12 px (420 ms, +120 ms); photographs open from the bottom edge (clip, 700 ms, reveal curve) while settling from 1.06 to 1. Once, when the top crosses 85% of the viewport. Content is visible without JavaScript.</td></tr>
  <tr><td>Parallax</td><td>At most 5% of the image’s own height, inside its frame: hero and evening photographs only, desktop only. Never on text, maps or controls.</td></tr>
  <tr><td>Never moves</td><td>Header, body text after its reveal, buttons and links, coastline, places and labels on the map (only the route, active point and compass change), facts (no counting), footer. No horizontal page movement, snapping, smooth-scroll library or scroll hijacking.</td></tr>
  <tr><td>Reduced motion</td><td>Everything is in its final state: no pin (the scene becomes five static stages: overture end and four settled areas), no parallax, no entrances; light changes are hard steps.</td></tr>
  </tbody></table>
</section>
<section id="scroll"><h2>7 · Scroll the prototype</h2>
  <p>The windows below load <a href="home.html">home.html</a>, the complete page. In Chrome or Edge the coast scene pins and scrubs with CSS scroll-driven animation (no JavaScript); other browsers and reduced motion show the static fallback. Open <a href="home.html">home.html</a> directly for the full window, or <a href="home.html#bg">home.html#bg</a> in Bulgarian. For 390 px use the browser’s device toolbar.</p>
  <div class="vw-scroll"><div class="vw-win vw-win--d"><iframe src="home.html" title="Prototype at 1440 × 900"></iframe></div><div class="vw-win vw-win--m"><iframe src="home.html#bg" title="Prototype at 390 × 844, Bulgarian"></iframe></div></div>
</section>
<section id="refs"><h2>8 · What the references changed</h2>
  <p>Observations were recorded on 2026-10-04 from a live headless-Chrome study of Son Daven and ERA Residence (scroll steps and timed frames). No new live inspection was made for this revision; the stored study frames were re-examined. Isla Celeste could not be inspected (no URL; documented in VISION §2.10 only).</p>
  <table class="vw-table"><thead><tr><th>Recorded observation</th><th>Decision in revision 1</th></tr></thead><tbody>
  <tr><td>Son Daven: the surrounding geography as line art with labels, at section scale.</td><td>The map becomes the ground of the stage: 855 px wide at 1440, land bleeding off the top and left, title and legend set on it like a chart (D5–D8).</td></tr>
  <tr><td>Son Daven: one photograph becomes a window inside the next field instead of ending at an edge.</td><td>The photograph has one consistent silhouette: it bleeds off the top and right, its shoreline-curved left edge overlaps the map’s eastern edge, and its lower edge dissolves into the field. In the overture it grows from a window into that silhouette (D5, D6).</td></tr>
  <tr><td>Son Daven: two colours in large areas; a text-only chapter as a pause.</td><td>The pause keeps one field and one gold line, now at late dusk, with the peninsula outline enclosing the headline (D9, M8).</td></tr>
  <tr><td>ERA: giant type crossing the boundary between image and field.</td><td>The area name straddles the photograph’s dissolving lower edge, so photograph, name and field read as one composition; the text group aligns under the name (D6–D8).</td></tr>
  <tr><td>ERA: the next section’s colour is taken from the photograph.</td><td>Dusk is a muted twilight blue drawn from the dusk photograph’s sea and sky tones (token mixes only), deepening to twilight and then night navy (D8c, D9).</td></tr>
  <tr><td>ERA: the location as one continuous coastline line with dots.</td><td>The Nessebar pause reuses one continuous run of the bay coastline — shore, causeway, peninsula — as its only graphic (D9).</td></tr>
  <tr><td>Isla Celeste (documented, not inspected): a map with a route and numbered moments.</td><td>Route kept; numbered moments not adopted. No “01 / 04” indices anywhere; on mobile a small route glyph marks each place (M5–M7).</td></tr>
  </tbody></table>
</section>
</main></body></html>`

// Writes only when run directly, so verify.mjs can import the data above.
if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  fs.writeFileSync(path.join(dir, 'home.html'), homeHtml())
  fs.writeFileSync(path.join(dir, 'index.html'), indexHtml())
  console.log('wrote index.html and home.html')
}
