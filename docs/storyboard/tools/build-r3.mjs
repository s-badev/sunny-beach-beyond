// Revision 3: compass over the sea with a crossfade handoff, and the owner-approved type-only Nessebar interlude.
// Generates docs/storyboard/home-r3.html and index-r3.html. Run from the repository root:
//   node docs/storyboard/tools/build-r3.mjs
// Revision-1 and revision-2 files are only read. Everything after the hero is revision 1's generated
// page, except the Nessebar pause, which is rebuilt here. Plain HTML + CSS + inline SVG (no JavaScript).
import fs from 'node:fs'
import path from 'node:path'
import { pathToFileURL } from 'node:url'
import { copy, areas } from './build.mjs'
import { destinations, lucideCompass } from './build-r2.mjs'

const dir = path.join(process.cwd(), 'docs/storyboard')
const img = file => `../../src/assets/optimized/${file}`
const esc = s => s.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('"', '&quot;')
const L = v => `<span data-l="en">${esc(v.en)}</span><span data-l="bg">${esc(v.bg)}</span>`
const t = key => { if (!copy[key]) throw new Error('Missing copy ' + key); return L(copy[key]) }
const ta = (key, wordKey) => ['en', 'bg'].map(lang => {
  const s = copy[key][lang], w = copy[wordKey][lang], i = s.indexOf(w)
  if (i < 0) throw new Error(`Accent ${w} not in ${s}`)
  return `<span data-l="${lang}">${esc(s.slice(0, i))}<em class="sb-acc">${esc(w)}</em>${esc(s.slice(i + w.length))}</span>`
}).join('')
const arrow = '<svg class="sb-arrow" viewBox="0 0 16 16" aria-hidden="true"><path d="M4 12L12 4M5.5 4H12V10.5" fill="none" stroke="currentColor" stroke-width="1.6"/></svg>'
const arrowRight = '<svg class="sb-arrow" viewBox="0 0 16 16" aria-hidden="true"><path d="M2.5 8H13M9 4L13 8L9 12" fill="none" stroke="currentColor" stroke-width="1.6"/></svg>'

// ---------- Group label supplied by the owner (new copy: not yet in src/i18n/copy.ts) ----------
export const groupLabel = { en: 'Choose one of four coastal destinations', bg: 'Избери една от четири крайбрежни дестинации' }
export { destinations }

const lucideSvg = (attrs = '') => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"${attrs}><circle cx="12" cy="12" r="10"/><path d="${lucideCompass.path}"/></svg>`
const nav = () => `<header class="sb-nav"><div class="sb-wrap sb-nav__in">
  <a class="sb-nav__brand cp-brand" href="/"><span class="cp-mark" aria-hidden="true">${lucideSvg(' width="18" height="18"')}</span><span class="sb-nav__name">${t('nav.brand')}</span></a>
  <span class="sb-nav__links"><span>${t('nav.discover')}</span><span>${t('nav.plan')}</span></span>
  <span class="sb-nav__lang"><span class="is-bg">BG</span><span class="is-en">EN</span></span>
  <span class="sb-nav__menu" aria-hidden="true"></span></div></header>`

// ---------- The compass (decorative SVG, 272 × 272 user units) ----------
// Restrained orbital rings, the CoastMark rose and the BayMap needle with a gold north half. No letters,
// no bearings. Revision 2's docked form is gone: there is no flight to the header any more.
const compassSvg = () => `<svg class="cp-svg" viewBox="0 0 272 272" aria-hidden="true" focusable="false">
  <circle class="cp-orbit" cx="136" cy="136" r="134"/>
  <circle class="cp-orbit cp-orbit--dash" cx="136" cy="136" r="123"/>
  <g class="cp-rose" transform="translate(16 16) scale(2)">
    <circle cx="60" cy="60" r="53" opacity=".6"/><circle cx="60" cy="60" r="40" stroke-dasharray="1 8"/>
    <path d="M60 15 68 52 105 60 68 68 60 105 52 68 15 60 52 52Z"/>
    <path d="m31 31 22 22m14 14 22 22M89 31 67 53M53 67 31 89" opacity=".55"/>
  </g>
  <g class="cp-needle"><path class="cp-needle__south" d="M136 52L161 136L136 220L111 136Z"/><path class="cp-needle__north" d="M136 52L161 136H111Z"/><circle class="cp-needle__hub" cx="136" cy="136" r="7"/></g>
</svg>`
const srLabel = id => `<span class="cp-sr" id="${id}">${L(groupLabel)}</span>`
const destLink = (d, cls, demoFocus) => `<a class="${cls}${demoFocus === d.id ? ' is-demo-focus' : ''}" data-dir="${d.dir}" href="${esc(d.href)}">${t(`area.${d.id}`)}</a>`
// The compass group lives inside the hero over the sea: halo, dial, needle and the four real links move
// and fade together. The SVG is aria-hidden; the links are the accessible interaction.
const layer = demoFocus => `<div class="cp-layer">
  <div class="cp-group">
    <div class="cp-compass" aria-hidden="true">${compassSvg()}</div>
    <nav class="cp-dest" aria-labelledby="cp-dest-label">${srLabel('cp-dest-label')}${destinations.map(d => destLink(d, 'cp-label', demoFocus)).join('')}</nav>
  </div>
</div>`
const staticDest = (variant, idSuffix) => `<nav class="cp-dest-static cp-dest-static--${variant}" aria-labelledby="cp-dest-static-${idSuffix}">${srLabel(`cp-dest-static-${idSuffix}`)}
  <span class="cp-dest-static__mark" aria-hidden="true">${lucideSvg(' width="18" height="18"')}</span>${areas.map(a => destLink(destinations.find(d => d.id === a.id), 'cp-chip')).join('')}</nav>`

// ---------- 01 Hero: revision 1's photograph, copy and crop; the 850 ms opening; the compass over the sea ----------
const hero = demoFocus => `<section class="sb-hero cp-hero" aria-labelledby="sb-hero-title">
  <div class="sb-hero__media">
    <img class="sb-hero__img sb-only-d" src="${img('hero-desktop-1672.webp')}" width="1672" height="941" fetchpriority="high" loading="eager" alt="${esc(copy['hero.imageAlt'].en)}">
    <img class="sb-hero__img sb-only-m" src="${img('hero-mobile-640.webp')}" width="640" height="900" fetchpriority="high" loading="eager" alt="${esc(copy['hero.imageAlt'].en)}">
  </div>
  <div class="sb-hero__shade" aria-hidden="true"></div>
  <div class="sb-hero__content"><div class="sb-wrap">
    <p class="sb-hero__eyebrow">${t('hero.eyebrow')}</p>
    <h1 id="sb-hero-title"><span class="sb-hero__line"><span>${t('hero.title')}</span></span><span class="sb-hero__line"><span>${ta('hero.titleAccent', 'hero.accentWord')}</span></span></h1>
    <p class="sb-hero__body">${t('hero.body')}</p>
    <div class="sb-hero__actions"><a class="sb-btn sb-btn--gold" href="/discover">${t('hero.explore')} ${arrowRight}</a><a class="sb-btn" href="/plan">${t('hero.plan')} ${arrowRight}</a></div>
    ${staticDest('hero', 'hero')}
  </div></div>
  ${layer(demoFocus)}
  <div class="sb-hero__edge" aria-hidden="true"></div>
</section>`

// ---------- 04 Nessebar interlude ----------
// Owner-approved 2026-10-05: the live page shows the final TYPE-ONLY interlude. Historically, two attempts at
// a self-contained top-down illustration did not meet the owner's visual criteria (see HOME-STORYBOARD.md
// §0c). The attempts are kept below only to render the rejected evidence frames.
//
// The attempts were original drawings from the owner's local aerial reference (kept outside the
// repository; no third-party pixels, paths, roads, labels, POIs or map styling used; piers, breakwaters
// and small coastal detail omitted): 27 hand-placed anchors for the peninsula and causeway plus a short
// mainland edge, smoothed with a Catmull-Rom spline, drawn at one uniform scale.
const peninsulaAnchors = [[205, 207], [412, 202], [500, 199], [575, 190], [640, 145], [700, 99], [770, 81], [845, 88], [900, 122], [928, 175], [915, 222], [865, 246], [800, 292], [760, 332], [690, 347], [610, 352], [566, 369], [541, 410], [518, 452], [492, 484], [466, 486], [456, 452], [450, 404], [428, 346], [416, 286], [405, 246], [205, 242]]
export const attempts = {
  a1: { mainlandNorth: [[150, 128], [205, 207]], mainlandSouth: [[205, 242], [150, 296]], viewBox: [140, 66, 806, 434], fade: [140, 200], note: 'cool grey land; short mainland edge' },
  a2: { mainlandNorth: [[110, 40], [160, 126], [205, 207]], mainlandSouth: [[205, 242], [140, 262], [60, 292]], viewBox: [40, 30, 906, 476], fade: [40, 175], note: 'warm stone land; wider mainland headland' },
}
// Catmull-Rom (uniform, end points repeated) → cubic Bézier path through the anchors.
const spline = pts => {
  const p = i => pts[Math.max(0, Math.min(pts.length - 1, i))], f = n => Math.round(n * 10) / 10
  let d = `M${pts[0].join(' ')}`
  for (let i = 0; i < pts.length - 1; i++) {
    const [p0, p1, p2, p3] = [p(i - 1), p(i), p(i + 1), p(i + 2)]
    d += `C${f(p1[0] + (p2[0] - p0[0]) / 6)} ${f(p1[1] + (p2[1] - p0[1]) / 6)} ${f(p2[0] - (p3[0] - p1[0]) / 6)} ${f(p2[1] - (p3[1] - p1[1]) / 6)} ${p2.join(' ')}`
  }
  return d
}
// The attempts' shared peninsula path (recorded for the evidence; not on the live page).
export const nessebar = { peninsula: spline(peninsulaAnchors), anchorCount: peninsulaAnchors.length }
export const rejectedNessebar = 'M270 506L296 506C300 498 312 494 328 494C344 494 357 499 360 507C362 516 352 524 334 526C316 528 302 523 296 515L272 516'
const twoLines = (key, wordKey) => ['en', 'bg'].map(lang => {
  const s = copy[key][lang], w = copy[wordKey][lang], cut = s.indexOf(' ')
  const line = part => { const i = part.indexOf(w); return i < 0 ? esc(part) : `${esc(part.slice(0, i))}<em class="sb-acc">${esc(w)}</em>${esc(part.slice(i + w.length))}` }
  return `<span data-l="${lang}"><span>${line(s.slice(0, cut))}</span><span>${line(s.slice(cut + 1))}</span></span>`
}).join('')
const attemptSvg = id => {
  const a = attempts[id], north = spline(a.mainlandNorth), south = spline(a.mainlandSouth), [x0] = a.viewBox
  const mainland = `M${x0 - 40} ${a.mainlandNorth[0][1]}L${a.mainlandNorth[0].join(' ')}${north.slice(north.indexOf('C'))}L205 242${south.slice(south.indexOf('C'))}L${x0 - 40} ${a.mainlandSouth.at(-1)[1]}Z`
  return `<svg class="ns-map ns-map--${id}" viewBox="${a.viewBox.join(' ')}" aria-hidden="true" focusable="false">
  <defs><linearGradient id="ns-fade-${id}" x1="${a.fade[0]}" x2="${a.fade[1]}" y1="0" y2="0" gradientUnits="userSpaceOnUse"><stop offset="0" stop-opacity="0" class="ns-fade-stop"/><stop offset="1" stop-opacity="1" class="ns-fade-stop"/></linearGradient>
  <mask id="ns-mask-${id}" maskUnits="userSpaceOnUse" x="0" y="0" width="240" height="560"><rect x="0" y="0" width="240" height="560" fill="url(#ns-fade-${id})"/></mask></defs>
  <g mask="url(#ns-mask-${id})"><path class="ns-land" d="${mainland}"/><path class="ns-coast" d="${north}"/><path class="ns-coast" d="${south}"/></g>
  <path class="ns-land" d="${nessebar.peninsula}Z"/><path class="ns-coast" d="${nessebar.peninsula}"/>
</svg>`
}
// variant: 'type' (live page: owner-approved composition) or 'a1' / 'a2' (rejected attempts, evidence only).
const story = (variant = 'type') => `<section class="sb-story ns-story ns-story--${variant === 'type' ? 'type' : 'figure'}" aria-labelledby="sb-story-title">
  <div class="ns-text sb-wrap">
    <p class="sb-eyebrow">${t('story.label')}</p>
    <h2 id="sb-story-title" class="ns-title">${twoLines('story.title', 'story.accentWord')}</h2>
  </div>${variant === 'type' ? '' : `
  <figure class="ns-figure" aria-hidden="true">${attemptSvg(variant)}</figure>`}
  <div class="ns-body sb-wrap sb-story__body"><p>${t('story.body')}</p><a class="sb-link" href="#">${t('story.action')} ${arrow}</a></div>
</section>`

// ---------- Full page ----------
const r1 = fs.readFileSync(path.join(dir, 'home.html'), 'utf8')
const cut = (html, from, to) => { const a = html.indexOf(from), b = html.indexOf(to, a); if (a < 0 || b < 0) throw new Error('revision-1 marker missing: ' + from); return html.slice(a, b + to.length) }
const r1Rest = cut(r1, '<section class="sb-rhythm"', '</main>').slice(0, -'</main>'.length)
export const r1Story = cut(r1Rest, '<section class="sb-story"', '</section>')
export const r3Rest = r1Rest.replace(r1Story, story())
export const r1Footer = cut(r1, '<footer class="sb-foot">', '</footer>')
const head = cut(r1, '<link rel="preconnect"', '<link rel="stylesheet" href="storyboard.css">')
const homeHtml = () => `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Homepage prototype, revision 3</title>${head}<link rel="stylesheet" href="storyboard-r3.css">
<style>html,body{margin:0;background:#082A3C}</style></head>
<body><i id="bg"></i><i id="en"></i>
<div class="sb-root" data-page>${nav()}<main>${hero()}${staticDest('strip', 'strip')}${r3Rest}</main>${r1Footer}</div>
</body></html>`

// ---------- Artboards ----------
// --o: the 850 ms opening (0 → 1, time-driven on the page). --h: the header handoff (0 → 1 over the
// first 35 vh of ordinary scrolling on desktop, 30 vh on mobile). A frame at handoff h is shifted up by
// the scroll that produces it, so it shows what the viewport shows.
export const handoffSpan = { d: .35, m: .30 }
const board = (kind, id, title, { o = 1, h = 0, live = true, focus = null, body = null, cls = '', view = 0 } = {}) => {
  const vh = kind === 'd' ? 900 : 844, shift = view || Math.round(h * handoffSpan[kind] * vh)
  return `<div class="ab${kind === 'm' ? ' ab--m' : ''}" data-frame="${id}" data-title="${esc(title)}"><div class="sb-root${live ? ' cp-live' : ''}${cls ? ' ' + cls : ''}" style="--o:${o};--h:${h}">${nav()}<div class="ab__content"><div class="ab__shift"${shift ? ` style="margin-top:-${shift}px"` : ''}>${body ?? hero(focus) + staticDest('strip', `strip-${id}`)}</div></div></div></div>`
}
const frames = {
  d: [
    { id: 'c1', title: 'Initial interactive state: compass over the sea', text: 'After the 850 ms opening. The compass group (halo, dial, needle and the four 44 px links) sits on the right over the calm sea, clear of the hotel tower, the dense hotel area and the umbrella field. The heading enters on the left; the centre of the photograph stays open. The header shows the brand without its mark.' },
    { id: 'c2', title: 'Opening midpoint (≈ 425 ms of 850 ms)', o: .5, text: 'The panorama is visible from the first frame as a wide horizon band and is opening to the full crop; the heading lines are rising on the left while the compass fades in over the sea.' },
    { id: 'c3', title: 'Header handoff overlap (h = 0.58, after ≈ 180 px of scrolling)', h: .58, text: 'Coordinated crossfade, not travel. The compass has risen slightly and scaled down locally with the page, its needle already turned to the header glyph’s north-east angle; it is fading while the header mark fades in. They overlap for about 35 px of scrolling.' },
    { id: 'c4', title: 'Completed: header mark only (h = 1)', h: 1, text: 'The compass group is gone; the header mark is the only compass. The brand name, Discover, Plan and BG/EN never move.' },
    { id: 'c5', title: 'Keyboard focus on a destination', focus: 'sveti-vlas', text: 'Focus on Sveti Vlas: a 3 px gold ring that stays inside the viewport, an emphasised chip and the needle turned toward it. Hover and focus act only in the stable state (opening finished, page at the top).' },
    { id: 'c6', title: 'Reduced motion / initialization failure', live: false, text: 'The completed hero at once with the header mark and the four destinations as a static row of links; no compass group.' },
    { id: 'n1', title: 'Nessebar interlude', body: 'type', text: 'Owner-approved interlude composition (2026-10-05): the existing headline large on the left, the existing paragraph and link on the right, on the twilight field, followed by evening. No drawing. This approval does not extend to the whole homepage or application implementation.' },
    { id: 'n2', title: 'Rejected attempt 2: illustration (warm land, wider mainland)', body: 'a2', text: 'Fully visible, 44% of the width, nothing clipped, no overlap with the text, land and coastline ≥ 3:1. Rejected visually: with the land fill the peninsula reads as a fish or drumstick with the south-western lobe hanging below, and the faded mainland reads as a fan.' },
    { id: 'n3', title: 'Rejected attempt 1: illustration (grey land, short mainland edge)', body: 'a1', text: 'The same peninsula with a short mainland edge: the edge reads as a flared funnel, and the shape as a lump on a stick. Rejected.' },
  ],
  m: [
    { id: 'c1', title: 'Initial interactive state (selected crop A)', text: 'Crop A (selected): the existing portrait photograph presented at 1.6×, anchored to its lower-right corner, so the sea fills the right half behind the compass while the hotel row and the umbrella beach stay on the left and top. The 140 px dial and its four 44 px labels sit over water; the hero copy keeps the lower part.' },
    { id: 'c1b', title: 'Crop option B (comparison, not selected)', cls: 'crop-b', text: 'Crop B: 1.45×, the same anchor. More hotels and city remain, but the dial sits over the shoreline with only about a quarter sea behind it. Not selected.' },
    { id: 'c2', title: 'Opening midpoint', o: .5, text: 'Panorama visible from the first frame; heading rising in the lower half; compass fading in above it.' },
    { id: 'c3', title: 'Header handoff overlap (h = 0.58)', h: .58, text: 'The same crossfade: no journey across the screen; the compass fades in place as the header mark appears.' },
    { id: 'c4', title: 'Completed (h = 1)', h: 1, text: 'Header mark only; the hero copy and actions are complete.' },
    { id: 'c5', title: 'Keyboard focus', focus: 'sunny-beach', text: 'Focus on Sunny Beach; all four targets stay inside 390 px without overlapping.' },
    { id: 'c6', title: 'Reduced motion / initialization failure (view shifted to the hero’s lower edge)', live: false, view: 330, text: 'Completed hero with the header mark and, directly below it, the four destinations as a static strip. The rhythm section follows on the page (the cream below is the end of this artboard).' },
    { id: 'n1', title: 'Nessebar interlude', body: 'type', text: 'Owner-approved interlude composition (2026-10-05): the existing headline, paragraph and link stacked on the twilight field, followed by evening. No drawing. The whole homepage remains awaiting approval.' },
    { id: 'n2', title: 'Rejected attempt 2 (stacked: headline, illustration, paragraph, action)', body: 'a2', text: 'The mobile stack worked (whole tip and causeway, no overflow); the shape did not.' },
  ],
}
const frameHtml = (f, kind) => `<figure class="fr fr--${kind}" id="${kind}-${f.id}">
  ${board(kind, `${kind}-${f.id}`, f.title, { ...f, body: f.body ? story(f.body) : null })}
  <figcaption><span class="fr__n">${(kind === 'd' ? 'D' : 'M') + '-' + f.id.toUpperCase()}</span><h3>${f.title}</h3><p>${f.text}</p></figcaption></figure>`

const indexHtml = () => `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Homepage storyboard, revision 3</title>${head}<link rel="stylesheet" href="storyboard-r3.css"><link rel="stylesheet" href="viewer.css"><link rel="stylesheet" href="viewer-r2.css"></head>
<body>
<input type="radio" name="lang" id="lang-en" checked><input type="radio" name="lang" id="lang-bg">
<header class="vw-head"><div>
  <p class="vw-kicker">Sunny Beach &amp; Beyond · design proposal, revision 3 (with 3b and 3c corrections), for visual approval · 2026-10-05</p>
  <h1>Compass over the sea · Nessebar interlude</h1>
  <p class="vw-lede">Revision 3 corrects two parts of revision 2 and leaves the rest of the page unchanged. Static HTML/CSS/SVG; nothing is implemented in the application. Read with <a href="../HOME-STORYBOARD.md">HOME-STORYBOARD.md</a> §0b and §0c (Nessebar interlude: type-only composition approved by the owner on 2026-10-05; whole homepage not approved). Earlier viewers: <a href="index-r2.html">revision 2</a>, <a href="index.html">revision 1</a>.</p>
  <nav class="vw-toc"><a href="#desktop">Desktop 1440</a><a href="#mobile">Mobile 390</a><a href="#evidence">Evidence</a><a href="#scroll">Scroll it</a></nav>
  <div class="vw-lang" role="group" aria-label="Copy language"><label for="lang-en">EN</label><label for="lang-bg">BG</label></div>
</div></header>
<main class="vw">
<section id="desktop"><h2>Desktop 1440 × 900</h2><div class="vw-frames">${frames.d.map(f => frameHtml(f, 'd')).join('')}</div></section>
<section id="mobile"><h2>Mobile 390 × 844</h2><div class="vw-frames vw-frames--m">${frames.m.map(f => frameHtml(f, 'm')).join('')}</div></section>
<section id="evidence"><h2>Evidence (rendered from the live pages)</h2>
  <div class="vw-sheets"><figure><img src="frames/revision-3-compass-handoff-1440-en.jpg" alt="Desktop handoff sequence while scrolling, English"><figcaption>Desktop handoff, EN</figcaption></figure><figure><img src="frames/revision-3-compass-handoff-390-en.jpg" alt="Mobile handoff sequence while scrolling, English"><figcaption>Mobile handoff, EN (rendered at 34720ad, before the 3b crop; the crossfade is unchanged)</figcaption></figure></div>
  <div class="vw-sheets"><figure><img src="frames/revision-3c-nessebar-comparison-1440.jpg" alt="Revision 3b, attempt 1, attempt 2 and the type-only fallback at 1440 px"><figcaption>Nessebar 1440: 3b (rejected) → attempt 1 → attempt 2 (both rejected) → type-only composition (approved 2026-10-05; historical captures, also <a href="frames/revision-3c-nessebar-comparison-390.jpg">390</a>)</figcaption></figure><figure><img src="frames/revision-3b-nessebar-before-after.jpg" alt="Rejected rounded Nessebar outline beside the revision-3b outline"><figcaption>Earlier: rounded outline → revision 3b outline (both rejected)</figcaption></figure></div>
  <div class="vw-sheets"><figure><img src="frames/revision-3b-compass-390-crop-options.jpg" alt="Mobile crop options A and B"><figcaption>Mobile crop A (selected) and B</figcaption></figure></div>
  <div class="vw-sheets"><figure><img src="frames/revision-3c-nessebar-fallback-1440-en.jpg" alt="Type-only Nessebar pause at 1440 px, English"><figcaption>Nessebar interlude, 1440 EN (historical capture) · <a href="frames/revision-3c-nessebar-fallback-1440-bg.jpg">BG</a></figcaption></figure><figure><img src="frames/revision-3c-nessebar-fallback-390-bg.jpg" alt="Type-only Nessebar pause at 390 px, Bulgarian"><figcaption>Nessebar interlude, 390 BG (historical capture) · <a href="frames/revision-3c-nessebar-fallback-390-en.jpg">EN</a> · <a href="frames/revision-3b-compass-390-bg.jpg">mobile compass, crop A</a></figcaption></figure></div>
  <p>Revision 3b Nessebar frames (rejected composition): <a href="frames/revision-3b-nessebar-1440-bg.jpg">1440 BG</a>, <a href="frames/revision-3b-nessebar-shape-only-1440.jpg">shape only</a>, <a href="frames/revision-3b-nessebar-390-bg.jpg">390 BG</a>.</p>
</section>
<section id="scroll"><h2>Scroll the prototype</h2>
  <p><a href="home-r3.html">home-r3.html</a> (Chrome or Edge; <a href="home-r3.html#bg">#bg</a> for Bulgarian). Reload to replay the 850 ms opening; scroll to see the handoff. Destination links point at application routes and are not wired in the prototype.</p>
  <div class="vw-scroll"><div class="vw-win vw-win--d"><iframe src="home-r3.html" title="Revision 3 prototype at 1440 × 900"></iframe></div><div class="vw-win vw-win--m"><iframe src="home-r3.html#bg" title="Revision 3 prototype at 390 × 844, Bulgarian"></iframe></div></div>
</section>
</main></body></html>`

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  fs.writeFileSync(path.join(dir, 'home-r3.html'), homeHtml())
  fs.writeFileSync(path.join(dir, 'index-r3.html'), indexHtml())
  console.log('wrote index-r3.html and home-r3.html')
}
