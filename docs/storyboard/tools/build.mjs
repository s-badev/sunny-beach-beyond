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
const rhythm = (active = 'beach') => {
  const current = rhythms.find(r => r.id === active)
  return `<section class="sb-rhythm" aria-labelledby="sb-rhythm-title">
  <div class="sb-rhythm__text sb-wrap">
    <p class="sb-eyebrow">${t('journey.start')}</p>
    <h2 id="sb-rhythm-title">${ta('rhythm.title', 'rhythm.accentWord')}</h2>
    <p class="sb-rhythm__intro">${t('rhythm.intro')}</p>
    <div class="sb-rhythm__photo sb-only-m"><img src="${img(current.photo)}" alt=""></div>
    <ol class="sb-choices">${rhythms.map((r, i) => `<li class="sb-choice" aria-pressed="${r.id === active}"><span class="sb-mono">0${i + 1}</span><span><strong>${t(`rhythm.${r.id}`)}</strong><small>${t(`rhythm.${r.id}.body`)}</small></span>${arrow}</li>`).join('')}</ol>
    <div class="sb-rhythm__links"><a class="sb-link" href="#">${t('rhythm.places')} ${arrow}</a><a class="sb-link" href="#">${t('rhythm.plan')} ${arrow}</a></div>
  </div>
  <div class="sb-rhythm__photo sb-only-d"><img src="${img(current.photo)}" alt=""></div>
</section>`
}

// ---------- map ----------
const mapSvg = (id, { compass = true, drawn } = {}) => {
  // drawn: array of segment visibility expressions (CSS) or numbers.
  const seg = i => drawn ? drawn[i] : `var(--r${i + 1})`
  return `<svg viewBox="${geo.frame.x} ${geo.frame.y} ${geo.frame.width} ${geo.frame.height}" aria-hidden="true">
  <defs><mask id="${id}" maskUnits="userSpaceOnUse" x="${geo.frame.x}" y="${geo.frame.y}" width="${geo.frame.width}" height="${geo.frame.height}">${geo.segments.map((d, i) => `<path class="sb-map__mask" d="${d}" pathLength="1" style="stroke-dashoffset:calc(1 - ${seg(i)})"/>`).join('')}</mask></defs>
  ${geo.depths.map(d => `<path class="sb-map__depth" d="${d}"/>`).join('')}
  <path class="sb-map__land" d="${land}"/>
  ${geo.ridges.map(d => `<path class="sb-map__ridge" d="${d}"/>`).join('')}
  <path class="sb-map__coast" d="${coastline}"/><path class="sb-map__sand" d="${geo.sand}"/><path class="sb-map__marina" d="${geo.marina}"/>
  ${compass ? `<g class="sb-map__compass"><circle cx="800" cy="580" r="26"/><path class="sb-map__rose" d="M800 560L806 580L800 600L794 580Z"/><path class="sb-map__needle" d="M800 558L807 580H793Z" style="transform:rotate(calc(-30deg + (var(--k, 3.6) + 1) / 4.6 * 60deg))"/></g>` : ''}
  ${geo.segments.map(d => `<path class="sb-map__ghost" d="${d}"/>`).join('')}
  <g mask="url(#${id})">${geo.segments.map(d => `<path class="sb-map__route" d="${d}"/>`).join('')}</g>
</svg>`
}
const mapLabels = (on) => `<span class="sb-map__region" style="${pct(700, 40)}">${t('chapters.mountains')}</span>
  <span class="sb-map__region" style="${pct(640, 420)}">${t('chapters.sea')}</span>
  ${areas.map((a, i) => `<span class="sb-map__pt" data-side="${a.map.side}" style="${pct(a.map.x, a.map.y)};--on:${on(i)}"><span class="sb-map__dot"><i></i></span><span class="sb-map__name">${t(`area.${a.id}`)}</span></span>`).join('')}`
const map = (id, opts = {}) => `<div class="sb-map">${mapSvg(id, opts)}${mapLabels(opts.on ?? (i => `var(--v${i})`))}</div>`

// ---------- 03 coast scene, desktop stage at progress k ----------
let stageCount = 0
const stage = (k, { note } = {}) => {
  const id = `sb-route-${++stageCount}`
  return `<div class="sb-stage" ${k === null ? '' : `style="--k:${k}"`}>
  <div class="sb-stage__plate">
    <div class="sb-stage__top"><p class="sb-eyebrow">${t('journey.coast')}</p><span class="sb-index sb-mono">${areas.map((_, i) => `<span class="sb-v${i}">0${i + 1} / 04</span>`).join('')}</span></div>
    <h2>${ta('chapters.title', 'chapters.accentWord')}</h2>
    <p class="sb-stage__intro">${t('chapters.intro')}</p>
    ${map(id)}
  </div>
  <div class="sb-stage__view">
    <div class="sb-photos">${areas.map((a, i) => `<img data-i="${i}" src="${img(a.photo)}" style="object-position:${a.pos}" alt="">`).join('')}</div>
    <div class="sb-names">${areas.map((a, i) => `<div class="sb-name" data-i="${i}"><h3>${t(`area.${a.id}`)}</h3></div>`).join('')}</div>
    <div class="sb-texts">${areas.map((a, i) => `<div class="sb-text sb-v${i}"><p>${L(a.chapter)}</p><a class="sb-link" href="#">${t(`chapters.${a.id}.action`)} ${arrow}</a>${a.facts.length ? `<dl class="sb-facts">${a.facts.map(([v, l]) => `<div><dt>${L(l)}</dt><dd>${L(v)}</dd></div>`).join('')}</dl>` : ''}</div>`).join('')}</div>
  </div>${note ?? ''}
</div>`
}
const sceneDesktop = () => `<section class="sb-scene sb-only-d" aria-labelledby="sb-scene-title">
  <div class="sb-scene__track">${stage(null)}</div>
  <div class="sb-scene__static">${[-0.05, 0.3, 1.3, 2.3, 3.3].map(k => stage(k)).join('')}</div>
</section>`

// ---------- 03 coast scene, mobile ----------
let miniCount = 0
const mini = (i, e) => {
  const id = `sb-mini-${++miniCount}`
  const drawn = geo.segments.map((_, s) => (s < i - 1 ? 1 : s === i - 1 ? `var(--e)` : 0))
  return `<svg viewBox="${geo.frame.x} ${geo.frame.y} ${geo.frame.width} ${geo.frame.height}" aria-hidden="true">
    <defs><mask id="${id}" maskUnits="userSpaceOnUse" x="${geo.frame.x}" y="${geo.frame.y}" width="${geo.frame.width}" height="${geo.frame.height}">${geo.segments.map((d, s) => `<path class="sb-map__mask" d="${d}" pathLength="1" style="stroke-dashoffset:calc(1 - ${drawn[s]})"/>`).join('')}</mask></defs>
    <path class="sb-map__land" d="${land}"/><path class="sb-map__coast" d="${coastline}"/>
    <g mask="url(#${id})">${geo.segments.map(d => `<path class="sb-map__route" d="${d}"/>`).join('')}</g>
    ${areas.map((a, j) => `<circle cx="${a.map.x}" cy="${a.map.y}" r="${j === i ? 22 : 14}" class="${j === i ? 'is-on' : ''}"/>`).join('')}
  </svg>`
}
const chapter = (i, e = 1) => {
  const a = areas[i]
  return `<article class="sb-chapter" style="--field:${lights[i]};--prev:${i ? lights[i - 1] : 'var(--light-noon)'};--e:${e}">
  <div class="sb-wrap sb-ribbon"><span class="sb-mono">0${i + 1} / 04</span>${mini(i, e)}</div>
  <div class="sb-chapter__photo"><img src="${img(a.mobile)}" style="object-position:${a.pos}" alt=""></div>
  <div class="sb-wrap"><div class="sb-chapter__name"><h3>${t(`area.${a.id}`)}</h3></div>
    <div class="sb-chapter__body"><p>${L(a.chapter)}</p>${a.facts.length ? `<dl class="sb-facts">${a.facts.map(([v, l]) => `<div><dt>${L(l)}</dt><dd>${L(v)}</dd></div>`).join('')}</dl>` : ''}<a class="sb-link" href="#">${t(`chapters.${a.id}.action`)} ${arrow}</a></div></div>
</article>`
}
const overview = () => `<div class="sb-coastm__overview sb-wrap">
  <p class="sb-eyebrow">${t('journey.coast')}</p><h2>${ta('chapters.title', 'chapters.accentWord')}</h2><p class="sb-coastm__intro">${t('chapters.intro')}</p>
  ${map(`sb-over-${++miniCount}`, { compass: true, drawn: [1, 1, 1], on: () => 0 })}</div>`
const sceneMobile = (from = 0, to = 3, enter = {}) => `<section class="sb-coastm sb-only-m">${from === 0 ? overview() : ''}${areas.map((_, i) => i >= from && i <= to ? chapter(i, enter[i] ?? 1) : '').join('')}</section>`

// ---------- 04 story ----------
const peninsula = `<svg class="sb-story__drawing" viewBox="214 470 170 70" aria-hidden="true" preserveAspectRatio="xMidYMid meet">
  <path class="sb-story__ground" d="M214 476C222 484 236 496 252 503C260 506 266 506 270 506"/>
  <path d="M270 506L296 506C300 498 312 494 328 494C344 494 357 499 360 507C362 516 352 524 334 526C316 528 302 523 296 515L272 516"/>
  <path class="sb-story__ground" d="M272 516C258 520 246 530 236 542"/>
  <circle cx="328" cy="510" r="3.2"/>
</svg>`
const story = () => `<section class="sb-story" aria-labelledby="sb-story-title">${peninsula}
  <div class="sb-wrap sb-story__copy"><p class="sb-eyebrow">${t('story.label')}</p><h2 id="sb-story-title">${ta('story.title', 'story.accentWord')}</h2></div>
  <div class="sb-wrap"><p>${t('story.body')}</p><a class="sb-link" href="#">${t('story.action')} ${arrow}</a></div>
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
const board = (kind, body, notes = '') => `<div class="ab${kind === 'm' ? ' ab--m' : ''}"><div class="sb-root">${nav()}<div class="ab__content"><div class="ab__shift">${body}</div>${notes}</div></div></div>`
const note = (label, style) => `<div class="ab-note" style="${style}"><span>${label}</span></div>`

const desktopFrames = [
  { id: 'd1', title: 'Hero, first frame (≈150 ms)', light: 'Morning: photograph on navy', body: hero('first'),
    notes: note('horizon band opens to full frame', 'left:0;right:0;top:236px;height:62px'),
    text: 'The accepted E02 opening stays. The photograph appears as a thin band at the horizon and opens to the full frame (1,200 ms, reveal curve) while it settles from 1.09 to 1. The two title lines are still below their masks.' },
  { id: 'd2', title: 'Hero, settled', light: 'Morning', body: hero(),
    text: 'One photograph, full bleed. The navy shade now stays behind the text column and is gone by 75% of the width, so the beach and sea read across the right side. Parallax at most 5%; the title never moves on scroll. The bottom 112 px dissolve into the morning cream of the next section.' },
  { id: 'd3', title: 'Hand-over: hero to rhythm', light: 'Morning, photo to cream', body: tail(hero(), 300) + rhythm('beach'),
    text: 'A deliberate scale step down: the 136 px title gives way to a 74 px heading, and the full-bleed photograph to one half-bleed window. The sand tone of the photo’s edge becomes the cream field. No overlap, no sticky sheet (owner decision 2026-10-03).' },
  { id: 'd4', title: 'Rhythm, “Sunset” selected', light: 'Morning (the field does not change with the choice)', body: rhythm('sunset'),
    text: 'The photograph bleeds to the right edge at 600 px high (the largest size the current sources fill without upscaling). Choosing a rhythm crossfades only the photo (420 ms) and moves the gold rule; the two links follow the active rhythm. Numerals replace the small icons.' },
  { id: 'd5', title: 'Coast scene, overture (k = −0.45)', light: 'Noon', body: stage(-0.45),
    notes: note('photo window grows from the map side', 'left:610px;top:40px;width:560px;height:320px'),
    text: 'The scene pins under the header. Title and line-art map share one light field. The Sunny Beach photograph grows from a framed window to its edge-bleeding size (ERA principle: small image becomes the stage), the map stays still.' },
  { id: 'd6', title: 'Coast scene, Sunny Beach held (k = 0.3)', light: 'Noon', body: stage(0.3),
    text: 'Photograph, name, text, facts, map point and compass all show area 01. Nothing moves during a hold except native scrolling. The name sits on the light field, not on the photo, so its contrast does not depend on the image.' },
  { id: 'd7', title: 'Coast scene, hand-over Sunny Beach → Nessebar (k = 0.88)', light: 'Noon blending into afternoon', body: stage(0.88),
    notes: note('one progress: route, wipe, name, text, light', 'left:20px;top:436px;width:1400px;height:390px'),
    text: 'A shared transition, not a swap: the route draws from Sunny Beach to Nessebar, the Nessebar photograph wipes in from the map side at the same rate, the old name leaves its mask as the new one rises, the text crossfades at the midpoint and the field warms. All values come from one scroll progress.' },
  { id: 'd8', title: 'Coast scene, Sveti Vlas: light at sunset (k = 2.3)', light: 'Sunset', body: stage(2.3),
    text: 'The field takes the sunset tone of the marina photograph. Text on this field measures at least 5:1; the eyebrow switches from gold to navy because gold-700 would fall to about 4.1:1 here (calculated).' },
  { id: 'd9', title: 'Nessebar story: the pause', light: 'Dusk, falling to night at the bottom', body: tail(stage(3.3), 120) + story(),
    text: 'After the busiest scene, a deliberate rest: no photograph, the largest type after the hero, and the Nessebar peninsula enlarged from the same map as a single gold line. The field darkens to navy only below the text, handing over to the night photograph.' },
  { id: 'd10', title: 'Evening and final call to action', light: 'Night', body: tail(evening(), 640) + footer(),
    text: 'The second full-bleed photograph. The navy of the previous field continues into the night sky; the headline, a short gold horizon line and the single gold “Plan your day” button close the story, and the footer sign-off follows on the same navy.' },
]
const mobileFrames = [
  { id: 'm1', title: 'Hero, first frame', light: 'Morning: photograph on navy', body: hero('first'),
    text: 'Same opening, shorter (850 ms): the horizon band opens to full height.' },
  { id: 'm2', title: 'Hero, settled', light: 'Morning', body: hero(),
    text: 'The portrait photograph is visible again: the shade only rises from the bottom (text zone) instead of covering the frame. Two full-width buttons stay within thumb reach.' },
  { id: 'm3', title: 'Rhythm, “Old town” selected', light: 'Morning', body: tail(hero(), 70) + rhythm('old-town'),
    text: 'A crisp edge with a gold hairline replaces the muddy navy-to-cream fade. The photo sits above the choices, edge to edge, so the reaction to a tap is visible without scrolling.' },
  { id: 'm4', title: 'Coast, overview map', light: 'Noon', body: sceneMobile(0, 0),
    text: 'The full bay as line art, edge to edge, with the whole connection drawn once on entry. This is the mobile overture: no pin and no scrubbing below 1024 px.' },
  { id: 'm5', title: 'Coast, Nessebar entering', light: 'Noon to afternoon', body: tail(sceneMobile(0, 0), 150) + sceneMobile(1, 1, { 1: 0.7 }),
    notes: note('route segment and photo share the entrance', 'left:8px;top:150px;width:374px;height:380px'),
    text: 'Each chapter has a small “where am I” ribbon. As the chapter enters, its route segment draws while the photograph opens from the bottom and the name rises: one 700 ms entrance, played once.' },
  { id: 'm6', title: 'Coast, Sveti Vlas at sunset', light: 'Sunset', body: tail(sceneMobile(1, 1), 60) + sceneMobile(2, 2),
    text: 'Full-width 4:3 photograph (the landscape sources hold this size), name on the field, facts in two columns, the action at the end. The field colour changes with a 72 px gradient between chapters.' },
  { id: 'm7', title: 'Coast, Elenite at dusk', light: 'Dusk', body: tail(sceneMobile(2, 2), 40) + sceneMobile(3, 3) + story(),
    text: 'The last chapter. Elenite has no sourced facts, so it shows only text and action; the composition does not invent a fact row.' },
  { id: 'm8', title: 'Nessebar story, the pause', light: 'Dusk to night', body: story(),
    text: 'Type and one gold line only. The peninsula drawing spans the top; the body text keeps a 36-character measure.' },
  { id: 'm9', title: 'Evening and final call to action', light: 'Night', body: tail(story(), 90) + evening(),
    text: 'The night photograph opens out of the navy; text and a full-width gold button follow on navy, then the footer.' },
]

// ---------- diagrams ----------
const sceneDiagram = () => {
  const W = 1080, x0 = 150, x1 = W - 20, X = k => x0 + (k + 1) / 4.6 * (x1 - x0)
  const rows = ['Stage', 'Photograph', 'Area name', 'Text and facts', 'Route on map', 'Map point', 'Compass', 'Light field']
  const rowY = i => 46 + i * 34
  const colors = ['#F1E9D9', 'color-mix(in srgb,#F1E9D9 82%,#C5A164)', 'color-mix(in srgb,#F1E9D9 74%,#A75D46)', 'color-mix(in srgb,#F1E9D9 58%,#708D96)']
  let s = `<svg class="dg" viewBox="0 0 ${W} 340" role="img" aria-label="Coast scene progress diagram"><style>.dg text{font:600 12px Inter,sans-serif;fill:#082A3C}.dg .s{font-weight:500;fill:#123F54}</style>`
  rows.forEach((r, i) => { s += `<text x="0" y="${rowY(i) + 13}">${r}</text><line x1="${x0}" x2="${x1}" y1="${rowY(i) + 9}" y2="${rowY(i) + 9}" stroke="#082A3C" stroke-opacity=".12"/>` })
  s += `<rect x="${X(-1)}" y="${rowY(0)}" width="${X(0) - X(-1)}" height="18" fill="#082A3C" opacity=".25"/><text class="s" x="${X(-1) + 6}" y="${rowY(0) + 13}">overture</text>`
  for (let i = 0; i < 4; i++) {
    s += `<rect x="${X(i)}" y="${rowY(0)}" width="${X(i + .6) - X(i)}" height="18" fill="#082A3C"/><text x="${X(i) + 6}" y="${rowY(0) + 13}" style="fill:#FAF7EF">hold 0${i + 1}</text>`
    if (i < 3) s += `<rect x="${X(i + .6)}" y="${rowY(0)}" width="${X(i + 1) - X(i + .6)}" height="18" fill="#C5A164"/>`
    const a = i === 0 ? -0.4 : i - .4, b = i === 0 ? 0 : i
    s += `<rect x="${X(a)}" y="${rowY(1)}" width="${X(b) - X(a)}" height="18" fill="#C5A164"/><text class="s" x="${X(a) + 4}" y="${rowY(1) + 31}">${i === 0 ? 'window grows' : 'wipe in'}</text>`
    s += `<rect x="${X(a)}" y="${rowY(2)}" width="${X(b) - X(a)}" height="18" fill="#79551F" opacity=".75"/>`
    s += `<rect x="${X((a + b) / 2 - .04)}" y="${rowY(3)}" width="${X((a + b) / 2 + .04) - X((a + b) / 2 - .04)}" height="18" fill="#79551F"/>`
    if (i > 0) s += `<line x1="${X(a)}" x2="${X(b)}" y1="${rowY(4) + 9}" y2="${rowY(4) + 9}" stroke="#79551F" stroke-width="4" stroke-dasharray="7 5"/>`
    s += `<circle cx="${X((a + b) / 2)}" cy="${rowY(5) + 9}" r="6" fill="#79551F"/>`
    s += `<rect x="${X(a)}" y="${rowY(7)}" width="${X(i === 3 ? 3.6 : i + .6) - X(a)}" height="18" fill="${colors[i]}" stroke="#082A3C" stroke-opacity=".2"/>`
  }
  s += `<line x1="${X(-1)}" x2="${X(3.6)}" y1="${rowY(6) + 16}" y2="${rowY(6) + 2}" stroke="#79551F" stroke-width="2"/><text class="s" x="${X(-1)}" y="${rowY(6) + 31}">−30° → +30°, linear with progress</text>`
  ;[-1, 0, 1, 2, 3, 3.6].forEach(k => { s += `<text class="s" x="${X(k) - 8}" y="330">${k}</text><line x1="${X(k)}" x2="${X(k)}" y1="40" y2="316" stroke="#082A3C" stroke-opacity=".08"/>` })
  s += `<text class="s" x="0" y="330">k (progress)</text></svg>`
  return s
}
const pageDiagram = () => {
  const d = [['Hero', .92, .92, 'linear-gradient(90deg,#123F54,#3d7da0)', 'morning'], ['Rhythm', .92, 1.09, '#FAF7EF', 'morning'], ['Coast scene (pinned on desktop)', 4.62, 4.17, 'linear-gradient(90deg,#F1E9D9,color-mix(in srgb,#F1E9D9 82%,#C5A164),color-mix(in srgb,#F1E9D9 74%,#A75D46),color-mix(in srgb,#F1E9D9 58%,#708D96))', 'noon → afternoon → sunset → dusk'], ['Nessebar story', .83, .85, 'linear-gradient(90deg,color-mix(in srgb,#F1E9D9 58%,#708D96) 70%,#082A3C)', 'dusk → night'], ['Evening + CTA', .92, .85, '#082A3C', 'night'], ['Footer', .22, .23, '#082A3C', 'night']]
  const row = (idx, label) => {
    const total = d.reduce((s, x) => s + x[idx], 0)
    let x = 0
    return `<div class="pd__row"><b>${label} · ${total.toFixed(1)} screens</b><div class="pd__bar">${d.map(s => { const w = s[idx] / total * 100; const out = `<span style="width:${w}%;background:${s[3]}" title="${s[0]}"><em>${s[0]}<small>${s[idx]} vh · ${s[4]}</small></em></span>`; x += w; return out }).join('')}</div></div>`
  }
  return `<div class="pd">${row(1, 'Desktop 1440')}${row(2, 'Mobile 390')}</div>`
}

const frameHtml = (f, kind) => `<figure class="fr fr--${kind}" id="${f.id}">
  ${board(kind, f.body, f.notes ?? '')}
  <figcaption><span class="fr__n">${f.id.toUpperCase()}</span><h3>${f.title}</h3><p class="fr__light">Light: ${f.light}</p><p>${f.text}</p></figcaption></figure>`

const indexHtml = () => `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Homepage storyboard</title>${fonts}<link rel="stylesheet" href="storyboard.css"><link rel="stylesheet" href="viewer.css"></head>
<body>
<input type="radio" name="lang" id="lang-en" checked><input type="radio" name="lang" id="lang-bg">
<header class="vw-head"><div>
  <p class="vw-kicker">Sunny Beach &amp; Beyond · design proposal for approval · 2026-10-04</p>
  <h1>The homepage as one coastal day</h1>
  <p class="vw-lede">A static prototype of the proposed homepage. It uses only the existing photographs, fonts, colours and unchanged BG/EN copy. Nothing here is implemented in the application. Read with <a href="../HOME-STORYBOARD.md">HOME-STORYBOARD.md</a>.</p>
  <nav class="vw-toc"><a href="#current">Current state</a><a href="#sequence">Sequence</a><a href="#desktop">Desktop 1440</a><a href="#mobile">Mobile 390</a><a href="#scene">Coast scene</a><a href="#motion">Motion language</a><a href="#scroll">Scroll it</a><a href="#refs">References</a></nav>
  <div class="vw-lang" role="group" aria-label="Copy language"><label for="lang-en">EN</label><label for="lang-bg">BG</label></div>
</div></header>
<main class="vw">
<section id="current"><h2>1 · Current homepage (production preview, 2026-10-04)</h2>
  <p>Eight evenly spaced frames per width, top to bottom. Read the critique in HOME-STORYBOARD.md §1.</p>
  <div class="vw-sheets"><figure><img src="current/current-home-1440-en.jpg" alt="Current homepage at 1440 px, eight frames"><figcaption>1440 × 900, EN</figcaption></figure><figure><img src="current/current-home-390-bg.jpg" alt="Current homepage at 390 px, eight frames"><figcaption>390 × 844, BG</figcaption></figure></div>
</section>
<section id="sequence"><h2>2 · The sequence and the light cycle</h2>
  <p>One day from first light to night. Widths are proportional to the measured scroll length of home.html in viewport heights (plus the 68 px header). Each section has one main movement; the pauses are the rhythm section and the Nessebar story.</p>
  ${pageDiagram()}
</section>
<section id="desktop"><h2>3 · Desktop 1440 × 900: ten composition states</h2><div class="vw-frames">${desktopFrames.map(f => frameHtml(f, 'd')).join('')}</div></section>
<section id="mobile"><h2>4 · Mobile 390 × 844: nine composition states</h2><p>Designed as its own composition: no pin, no scrubbing, normal flow, one entrance per chapter.</p><div class="vw-frames vw-frames--m">${mobileFrames.map(f => frameHtml(f, 'm')).join('')}</div></section>
<section id="scene"><h2>5 · Coast scene: one progress drives everything</h2>
  <p>Desktop only (≥ 1024 px wide and ≥ 600 px tall). The stage is pinned with native <code>position: sticky</code>; scroll position gives one progress value <code>k</code> from −1 to 3.6. Holds take 60% of each step, hand-overs 40%. React state changes only at each text midpoint.</p>
  ${sceneDiagram()}
</section>
<section id="motion"><h2>6 · Motion language</h2>
  <table class="vw-table"><thead><tr><th>Element</th><th>Rule</th></tr></thead><tbody>
  <tr><td>Curves</td><td><b>ease-out</b> cubic-bezier(.22, 1, .36, 1) for anything that enters or settles · <b>reveal</b> cubic-bezier(.76, 0, .24, 1) only for clip/mask openings of photographs · <b>linear</b> for every scroll-linked value (the scroll is the easing).</td></tr>
  <tr><td>Durations</td><td>180 ms micro (hover, focus, pressed) · 420 ms base (crossfades, text swaps) · 700 ms reveal (photo and heading entrances) · 850–1,200 ms hero opening only. Stagger 90 ms. No sequence longer than 1.2 s.</td></tr>
  <tr><td>One reveal pattern</td><td>“Rise from the horizon”: heading lines rise from a mask (105% → 0, 700 ms, ease-out); copy fades and rises 12 px (420 ms, +120 ms); photographs open from the bottom edge (clip, 700 ms, reveal curve) while settling from 1.06 to 1. Once, when the top crosses 85% of the viewport. Content is visible without JavaScript.</td></tr>
  <tr><td>Parallax</td><td>At most 5% of the image’s own height, inside its frame: hero and evening photographs only, desktop only. Never on text, maps or controls.</td></tr>
  <tr><td>Never moves</td><td>Header, body text after its reveal, buttons and links, coastline, places and labels on the map (only the route, active point and compass change), facts (no counting), footer. No horizontal page movement, snapping, smooth-scroll library or scroll hijacking.</td></tr>
  <tr><td>Reduced motion</td><td>Everything is in its final state: no pin (the scene becomes four static stages), no parallax, no entrances; light changes are hard steps.</td></tr>
  </tbody></table>
</section>
<section id="scroll"><h2>7 · Scroll the prototype</h2>
  <p>The windows below load <a href="home.html">home.html</a>, the complete page. In Chrome or Edge the coast scene pins and scrubs with CSS scroll-driven animation (no JavaScript); other browsers and reduced motion show the static fallback. Open <a href="home.html">home.html</a> directly for the full window, or <a href="home.html#bg">home.html#bg</a> in Bulgarian. For 390 px use the browser’s device toolbar.</p>
  <div class="vw-scroll"><div class="vw-win vw-win--d"><iframe src="home.html" title="Prototype at 1440 × 900"></iframe></div><div class="vw-win vw-win--m"><iframe src="home.html#bg" title="Prototype at 390 × 844, Bulgarian"></iframe></div></div>
</section>
<section id="refs"><h2>8 · What the references changed</h2>
  <table class="vw-table"><thead><tr><th>Observation</th><th>Decision in this prototype</th></tr></thead><tbody>
  <tr><td>Son Daven: one photograph becomes an inset window inside the next field instead of ending at an edge.</td><td>Coast-scene overture: the first photograph grows from a framed window to its full size (D5).</td></tr>
  <tr><td>Son Daven: two colours in large areas; a text-only chapter as a pause.</td><td>Light fields instead of boxed panels; the Nessebar story becomes a type-only pause (D9, M8).</td></tr>
  <tr><td>Son Daven: the surrounding geography as line art with labels, at section scale.</td><td>The bay map loses its navy box and becomes line art on the light field (D6–D8).</td></tr>
  <tr><td>ERA: the hero photograph holds the screen longer than its text; the next field takes its colour from the photo.</td><td>Hero title fades first; the hero’s sand edge becomes the cream field (D3).</td></tr>
  <tr><td>ERA: giant type and a small photograph that grows; type crossing image and field.</td><td>Area names at 95 px on the field directly under their photographs, entering through masks at the same progress as the photo wipe (D7).</td></tr>
  <tr><td>ERA: the location shown as one continuous coastline line with dots.</td><td>The route is the only moving line; the coast, places and labels never move.</td></tr>
  <tr><td>Isla Celeste (documented in VISION §2.10, not inspected): a map with a route and numbered moments.</td><td>Numbered areas “01 / 04”; the route connects them in story order and is labelled as editorial, not a path.</td></tr>
  </tbody></table>
</section>
</main></body></html>`

// Writes only when run directly, so verify.mjs can import the data above.
if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  fs.writeFileSync(path.join(dir, 'home.html'), homeHtml())
  fs.writeFileSync(path.join(dir, 'index.html'), indexHtml())
  console.log('wrote index.html and home.html')
}
