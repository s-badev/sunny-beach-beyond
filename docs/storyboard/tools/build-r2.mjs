// Revision 2: the compass-led opening. Generates docs/storyboard/home-r2.html and index-r2.html.
// Run from the repository root after build.mjs: node docs/storyboard/tools/build-r2.mjs
// Revision-1 files are only read, never written: everything after the hero (rhythm, coast scene,
// Nessebar pause, evening, footer) is copied verbatim from the generated home.html, and the copy and
// map data are imported from build.mjs. The pages remain plain HTML + CSS + inline SVG (no JavaScript).
import fs from 'node:fs'
import path from 'node:path'
import { pathToFileURL } from 'node:url'
import { copy, areas, geo } from './build.mjs'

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
const arrowRight = '<svg class="sb-arrow" viewBox="0 0 16 16" aria-hidden="true"><path d="M2.5 8H13M9 4L13 8L9 12" fill="none" stroke="currentColor" stroke-width="1.6"/></svg>'

// ---------- Proposed new copy (not in src/i18n/copy.ts; needs owner approval and translation review) ----------
export const proposedCopy = {
  'intro.compassLabel': { en: 'Compass illustration: choose one of four coastal destinations', bg: 'Илюстрация с компас: избери една от четирите крайбрежни дестинации' },
}

// ---------- Destinations: the existing Discover area-detail state, unchanged ----------
// DiscoverPage opens `?detail=<entry id>` within `view=areas`; the entry ids are those of
// src/lib/guideContent.ts. A direct link opens the detail with its local reveal and closing
// replaces the entry (existing history rule), so no new navigation rule is introduced.
// Emblematic placement around the compass, not bearings: top, right, bottom, left.
export const destinations = [
  { id: 'elenite', dir: 'top', angle: 0 },
  { id: 'sveti-vlas', dir: 'right', angle: 90 },
  { id: 'nessebar', dir: 'bottom', angle: 180 },
  { id: 'sunny-beach', dir: 'left', angle: -90 },
].map(d => ({ ...d, href: `/discover?view=areas&detail=area-${d.id}` }))

// ---------- Header mark: the existing header logo, geometry unchanged ----------
// src/components/layout/Nav.tsx renders lucide-react's Compass (size 18, stroke 2) inside the 40 px
// ringed `.coast-nav__mark`. The glyph below is lucide-react 1.17.0's icon node, verbatim.
export const lucideCompass = { circle: { cx: 12, cy: 12, r: 10 }, path: 'm16.24 7.76-1.804 5.411a2 2 0 0 1-1.265 1.265L7.76 16.24l1.804-5.411a2 2 0 0 1 1.265-1.265z' }
const lucideSvg = (attrs = '') => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"${attrs}><circle cx="12" cy="12" r="10"/><path d="${lucideCompass.path}"/></svg>`
const nav = () => `<header class="sb-nav"><div class="sb-wrap sb-nav__in">
  <a class="sb-nav__brand cp-brand" href="/"><span class="cp-mark" aria-hidden="true">${lucideSvg(' width="18" height="18"')}</span><span class="sb-nav__name">${t('nav.brand')}</span></a>
  <span class="sb-nav__links"><span>${t('nav.discover')}</span><span>${t('nav.plan')}</span></span>
  <span class="sb-nav__lang"><span class="is-bg">BG</span><span class="is-en">EN</span></span>
  <span class="sb-nav__menu" aria-hidden="true"></span></div></header>`

// ---------- The intro compass (one SVG, 272 × 272 user units) ----------
// Detail form: restrained orbital rings, a faint fragment of the existing northern coastline (verbatim
// BayMap pieces, Elenite → Sveti Vlas), the CoastMark compass rose, and the BayMap needle (gold north
// half). Docked form: the header mark drawn at its final scale, so the last frames of the flight have
// the header's bounds (40 px ring), line weight (1 px ring, 1.5 px glyph) and orientation.
// No letters or bearings: the four destinations are placed emblematically around the dial.
const coastFragment = 'M852 166' + geo.coast.slice(0, geo.coast.indexOf('C420 118')) // Elenite → Sveti Vlas
const F = 40 / 272 // final scale: 40 px header mark from the 272-unit compass
export const compassGeometry = { units: 272, ringR: (39 / 2) / F, ringStroke: 1 / F, glyphSize: 18 / F }
const compassSvg = () => {
  const g = compassGeometry, c = 136, gx = c - g.glyphSize / 2
  return `<svg class="cp-svg" viewBox="0 0 272 272" aria-hidden="true" focusable="false">
  <g class="cp-detail">
    <circle class="cp-orbit" cx="136" cy="136" r="134"/>
    <circle class="cp-orbit cp-orbit--dash" cx="136" cy="136" r="123"/>
    <path class="cp-coast" d="${coastFragment}" transform="translate(-147 107) scale(.433)"/>
    <g class="cp-rose" transform="translate(16 16) scale(2)">
      <circle cx="60" cy="60" r="53" opacity=".55"/><circle cx="60" cy="60" r="40" stroke-dasharray="1 8"/>
      <path d="M60 15 68 52 105 60 68 68 60 105 52 68 15 60 52 52Z"/>
      <path d="m31 31 22 22m14 14 22 22M89 31 67 53M53 67 31 89" opacity=".5"/>
    </g>
    <g class="cp-needle"><path class="cp-needle__south" d="M136 52L161 136L136 220L111 136Z"/><path class="cp-needle__north" d="M136 52L161 136H111Z"/><circle class="cp-needle__hub" cx="136" cy="136" r="7"/></g>
  </g>
  <g class="cp-docked">
    <circle cx="136" cy="136" r="${g.ringR.toFixed(2)}" stroke-width="${g.ringStroke.toFixed(2)}"/>
    <svg x="${gx.toFixed(2)}" y="${gx.toFixed(2)}" width="${g.glyphSize.toFixed(2)}" height="${g.glyphSize.toFixed(2)}" viewBox="0 0 24 24" overflow="visible"><g transform="rotate(-45 12 12)" fill="none" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="${lucideCompass.path}"/></g></svg>
  </g>
</svg>`
}
const srLabel = id => `<span class="cp-sr" id="${id}">${L(proposedCopy['intro.compassLabel'])}</span>`
const destLink = (d, cls, demoFocus) => `<a class="${cls}${demoFocus === d.id ? ' is-demo-focus' : ''}" data-dir="${d.dir}" href="${esc(d.href)}">${t(`area.${d.id}`)}</a>`

// The interactive layer: the travelling compass (aria-hidden) and the four real destination links.
const layer = (demoFocus) => `<div class="cp-layer">
  <nav class="cp-dest" aria-labelledby="cp-dest-label">${srLabel('cp-dest-label')}${destinations.map(d => destLink(d, 'cp-label', demoFocus)).join('')}</nav>
  <div class="cp-compass" aria-hidden="true">${compassSvg()}</div>
</div>`
// Static form of the same four links (reduced motion, unsupported browsers, initialization failure).
const staticDest = (variant, idSuffix) => `<nav class="cp-dest-static cp-dest-static--${variant}" aria-labelledby="cp-dest-static-${idSuffix}">${srLabel(`cp-dest-static-${idSuffix}`)}
  <span class="cp-dest-static__mark" aria-hidden="true">${lucideSvg(' width="18" height="18"')}</span>${areas.map(a => destLink(destinations.find(d => d.id === a.id), 'cp-chip')).join('')}</nav>`

// ---------- 01 Hero inside the compass scene ----------
// Same photograph, copy, accent, actions and crop principles as revision 1; the panorama is
// eager and high priority, and is never hidden: the scrim only dims it.
const hero = () => `<section class="sb-hero cp-hero" aria-labelledby="sb-hero-title">
  <div class="sb-hero__media">
    <img class="sb-hero__img sb-only-d" src="${img('hero-desktop-1672.webp')}" width="1672" height="941" fetchpriority="high" loading="eager" alt="${esc(copy['hero.imageAlt'].en)}">
    <img class="sb-hero__img sb-only-m" src="${img('hero-mobile-640.webp')}" width="640" height="900" fetchpriority="high" loading="eager" alt="${esc(copy['hero.imageAlt'].en)}">
  </div>
  <div class="cp-scrim" aria-hidden="true"></div>
  <div class="sb-hero__shade" aria-hidden="true"></div>
  <div class="sb-hero__content"><div class="sb-wrap">
    <p class="sb-hero__eyebrow">${t('hero.eyebrow')}</p>
    <h1 id="sb-hero-title"><span class="sb-hero__line"><span>${t('hero.title')}</span></span><span class="sb-hero__line"><span>${ta('hero.titleAccent', 'hero.accentWord')}</span></span></h1>
    <p class="sb-hero__body">${t('hero.body')}</p>
    <div class="sb-hero__actions"><a class="sb-btn sb-btn--gold" href="/discover">${t('hero.explore')} ${arrowRight}</a><a class="sb-btn" href="/plan">${t('hero.plan')} ${arrowRight}</a></div>
    ${staticDest('hero', 'hero')}
  </div></div>
  <div class="sb-hero__edge" aria-hidden="true"></div>
</section>`
const scene = () => `<div class="cp-scene">${layer()}${hero()}${staticDest('strip', 'strip')}</div>`

// ---------- Full page: revision 1 after the hero, verbatim ----------
const r1 = fs.readFileSync(path.join(dir, 'home.html'), 'utf8')
const cut = (html, from, to) => { const a = html.indexOf(from), b = html.indexOf(to, a); if (a < 0 || b < 0) throw new Error('revision-1 marker missing: ' + from); return html.slice(a, b + to.length) }
export const r1Rest = cut(r1, '<section class="sb-rhythm"', '</main>').slice(0, -'</main>'.length)
export const r1Footer = cut(r1, '<footer class="sb-foot">', '</footer>')
const head = cut(r1, '<link rel="preconnect"', '<link rel="stylesheet" href="storyboard.css">')
const homeHtml = () => `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Homepage prototype, revision 2</title>${head}<link rel="stylesheet" href="storyboard-r2.css">
<style>html,body{margin:0;background:#082A3C}</style></head>
<body><i id="bg"></i><i id="en"></i>
<div class="sb-root" data-page>${nav()}<main>${scene()}${r1Rest}</main>${r1Footer}</div>
</body></html>`

// ---------- Artboards ----------
// --p is the one progress of the opening (0 = initial compass, 1 = completed hero). In home-r2.html a
// scroll timeline drives it; here it is fixed per frame. `cp-live` = the motion-enabled composition;
// without it the board shows the static state used for reduced motion and initialization failure.
const board = (kind, id, title, { p = 1, live = true, focus = null, notes = '', shift = 0 } = {}) =>
  `<div class="ab${kind === 'm' ? ' ab--m' : ''}" data-frame="${id}" data-title="${esc(title)}"><div class="sb-root${live ? ' cp-live' : ''}" style="--p:${p}">${nav()}<div class="ab__content"><div class="ab__shift"${shift ? ` style="margin-top:-${shift}px"` : ''}>${hero()}${staticDest('strip', `strip-${id}`)}</div>${notes}</div>${live ? layer(focus) : ''}</div></div>`
const note = (label, style) => `<div class="ab-note" style="${style}"><span>${label}</span></div>`

const desktopFrames = [
  { id: 'c1', title: 'Initial compass (p = 0)', p: 0,
    text: 'First rendered frame: the Sunny Beach panorama is already painted beneath a navy scrim that is lighter in a band around the compass. The 272 px compass sits at 44% of the hero height; the four destinations are real links on navy chips around it. The header shows the brand without its mark, because the compass is that mark. The heading is in the document but still below its horizon mask.' },
  { id: 'c2', title: '≈ 50% progress (p = 0.5)', p: 0.5,
    text: 'The scrim has lifted from the horizon outward and the photograph is settling from 1.06 to 1. The labels have faded after moving outward by 6 px. The compass has risen first and is now gliding left while it shrinks; its needle has settled to north. The heading has risen and the subtitle is entering. The actions come last.' },
  { id: 'c3', title: 'Handoff (p = 0.9): header mark established beneath the compass', p: 0.9,
    text: 'The travelling compass has arrived at the header mark’s exact bounds (40 px ring, 1 px line, 1.5 px glyph, same orientation) and has already simplified into the docked form. The header mark fades in underneath it between p = 0.86 and 0.92. Only then does the compass fade (0.92 → 0.97). Both occupy the same pixels, so one mark is perceived.' },
  { id: 'c4', title: 'Completed hero (p = 1)', p: 1,
    text: 'The revision-1 hero, unchanged in content and crop: panorama, eyebrow, heading with the gold italic accent, subtitle and both actions. The header mark is the only compass. The page continues into the rhythm section and the approved revision-1 sequence.' },
  { id: 'c5', title: 'Keyboard focus on a destination (p = 0)', p: 0, focus: 'nessebar',
    text: 'Keyboard focus on Nessebar: a 3 px gold focus ring, an emphasised chip, and the needle turned toward the label (420 ms). Focus stays on the link and nothing navigates until it is activated. On blur the needle returns to the state for the current progress.' },
  { id: 'c6', title: 'Reduced motion / initialization failure: static complete state', p: 1, live: false,
    text: 'The completed hero at once: the header mark is visible, there is no travelling compass and no pin, and the four destinations appear as a static row of links under the actions. Browsers without scroll-driven animation, and any failed motion start, show exactly this.' },
]
const mobileFrames = [
  { id: 'c1', title: 'Initial compass (p = 0)', p: 0,
    text: 'A separate composition: a 160 px compass at 36% of the hero height over the city and the beach curve, with 13 px labels on 44 px chips. The portrait crop of revision 1 keeps the beach and city present. The shade is a halo behind the compass and labels only.' },
  { id: 'c2', title: '≈ 50% progress (p = 0.5)', p: 0.5,
    text: 'The compass rises along the centre line, away from the hero copy, and turns toward the brand corner while shrinking. The heading block rises in the lower half under its own shade. Labels have faded.' },
  { id: 'c3', title: 'Handoff (p = 0.9)', p: 0.9,
    text: 'Tested against the mobile header: the brand mark is at the far left, the language controls and menu button at the right, so the final approach crosses no control and no hero copy (verified for every sampled frame). The full docking is therefore kept on mobile with its own shorter path, rather than the crossfade fallback.' },
  { id: 'c4', title: 'Completed hero (p = 1)', p: 1,
    text: 'The revision-1 mobile hero: copy and two full-width actions in the lower half under the shade, the gold horizon line at the edge. The header mark is the only compass.' },
  { id: 'c5', title: 'Keyboard focus on a destination (p = 0)', p: 0, focus: 'sunny-beach',
    text: 'Focus on Sunny Beach (left): ring, emphasis and needle pointing west on the dial. All four 44 px targets fit at 390 px without overlapping each other or the header controls.' },
  { id: 'c6', title: 'Reduced motion / initialization failure (view shifted to the hero’s lower edge)', p: 1, live: false, shift: 330,
    text: 'The completed mobile hero with the header mark, followed immediately by a navy strip with the four destination links in two rows. The rhythm section follows on the page (the cream below the strip is the end of this artboard).' },
]

// ---------- Motion diagram ----------
// Mirrors the phase variables in storyboard-r2.css (verify-r2.mjs checks them against the CSS).
export const phases = {
  labels: [0, .24], needle: [.04, .34], move: [.08, .86], turn: [.5, .86], form: [.66, .82], mark: [.86, .92], fade: [.92, .97],
  open: [0, .7], shade: [.14, .34], heading: [.3, .64], body: [.5, .72], actions: [.62, .84],
}
const motionDiagram = () => {
  const W = 1080, x0 = 190, x1 = W - 24, X = p => x0 + p * (x1 - x0)
  const rows = [
    ['Compass position + scale', [['move', 'rise first, then glide left; 272 → 40 px', '#082A3C']]],
    ['Compass turn', [['turn', '+45° to the header glyph’s angle', '#123F54']]],
    ['Needle (owner)', [['needle', 'scroll takes over → north', '#79551F']], 'hover/focus owns it before 0.04'],
    ['Compass detail → docked form', [['form', 'rings, rose, gold needle → ring + glyph', '#123F54']]],
    ['Four labels', [['labels', 'out 6 px + fade; hidden after', '#C5A164']]],
    ['Scrim / horizon band', [['open', 'lifts from the horizon outward', '#708D96']]],
    ['Panorama', [['open', 'always visible; 1.06 → 1', '#708D96']]],
    ['Text shade', [['shade', '', '#123F54']]],
    ['Heading (eyebrow, 2 lines)', [['heading', 'rises from its mask', '#79551F']]],
    ['Subtitle', [['body', '', '#79551F']]],
    ['Actions', [['actions', 'last', '#79551F']]],
    ['Header mark', [['mark', 'fades in under the compass', '#082A3C']]],
    ['Travelling compass opacity', [['fade', 'fades after the mark is set', '#A75D46']]],
  ]
  const rowY = i => 30 + i * 30
  let s = `<svg class="dg" viewBox="0 0 ${W} ${rowY(rows.length) + 40}" role="img" aria-label="Compass opening progress diagram"><style>.dg text{font:600 12px Inter,sans-serif;fill:#082A3C}.dg .s{font-weight:500;fill:#123F54}</style>`
  rows.forEach(([label, bars, extra], i) => {
    s += `<text x="0" y="${rowY(i) + 13}">${label}</text><line x1="${x0}" x2="${x1}" y1="${rowY(i) + 9}" y2="${rowY(i) + 9}" stroke="#082A3C" stroke-opacity=".12"/>`
    for (const [key, text, color] of bars) {
      const [a, b] = phases[key]
      // Annotation after the bar; inside it (cream) when it would run past the right edge; else before it.
      const w = text.length * 6.6, after = X(b) + 6 + w <= x1, inside = !after && X(b) - X(a) >= w + 16
      const at = after ? `x="${X(b) + 6}"` : inside ? `x="${X(a) + 8}" style="fill:#FAF7EF"` : `x="${X(a) - 6}" text-anchor="end"`
      s += `<rect x="${X(a)}" y="${rowY(i)}" width="${X(b) - X(a)}" height="18" fill="${color}" opacity=".85"/>${text ? `<text class="s" ${at} y="${rowY(i) + 13}">${text}</text>` : ''}`
    }
    if (extra) s += `<text class="s" x="${X(0) + 2}" y="${rowY(i) + 31}" style="font-size:11px">${extra}</text>`
  })
  for (const p of [0, .1, .2, .3, .4, .5, .6, .7, .8, .9, 1]) s += `<line x1="${X(p)}" x2="${X(p)}" y1="24" y2="${rowY(rows.length)}" stroke="#082A3C" stroke-opacity=".08"/><text class="s" x="${X(p) - 8}" y="${rowY(rows.length) + 16}">${p}</text>`
  s += `<rect x="${X(.86)}" y="18" width="${X(.97) - X(.86)}" height="${rowY(rows.length) - 18}" fill="#C5A164" opacity=".14"/><text class="s" x="${X(.86) - 84}" y="14">handoff window (0.86–0.97)</text>`
  s += `<text class="s" x="0" y="${rowY(rows.length) + 16}">p (scroll progress)</text></svg>`
  return s
}

const frameHtml = (f, kind) => `<figure class="fr fr--${kind}" id="${kind}-${f.id}">
  ${board(kind, `${kind}-${f.id}`, f.title, f)}
  <figcaption><span class="fr__n">${(kind === 'd' ? 'D0' : 'M0') + f.id.slice(1)}</span><h3>${f.title}</h3><p>${f.text}</p></figcaption></figure>`

const indexHtml = () => `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Homepage storyboard, revision 2</title>${head}<link rel="stylesheet" href="storyboard-r2.css"><link rel="stylesheet" href="viewer.css"><link rel="stylesheet" href="viewer-r2.css"></head>
<body>
<input type="radio" name="lang" id="lang-en" checked><input type="radio" name="lang" id="lang-bg">
<header class="vw-head"><div>
  <p class="vw-kicker">Sunny Beach &amp; Beyond · design proposal, revision 2: compass opening, for approval · 2026-10-05</p>
  <h1>The compass opening</h1>
  <p class="vw-lede">Revision 2 adds one scene before the approved revision-1 page: a large compass over the Sunny Beach panorama hands over to the header logo as you scroll, and the hero enters. Everything after the hero is revision 1, unchanged. Static HTML/CSS/SVG; nothing is implemented in the application. Read with <a href="../HOME-STORYBOARD.md">HOME-STORYBOARD.md</a> §0a; the revision-1 viewer is <a href="index.html">index.html</a>.</p>
  <nav class="vw-toc"><a href="#compare">Revision 1 → 2</a><a href="#desktop">Desktop 1440</a><a href="#mobile">Mobile 390</a><a href="#handoff">Handoff frames</a><a href="#motion">Motion and ownership</a><a href="#scroll">Scroll it</a></nav>
  <div class="vw-lang" role="group" aria-label="Copy language"><label for="lang-en">EN</label><label for="lang-bg">BG</label></div>
</div></header>
<main class="vw">
<section id="compare"><h2>Revision 1 → revision 2: the opening</h2>
  <p>Left: revision 1 (e19f2c6), which opens directly on the panoramic hero. Right: revision 2, which opens on the compass and ends on the same hero. The emblem places four destinations around a dial; it is not a map. The corrected BayMap later on the page remains the geographic representation.</p>
  <div class="vw-sheets vw-sheets--ba"><figure><img src="frames/r1-vs-r2-1440-en.jpg" alt="Revision 1 and revision 2 openings at 1440 px, English"><figcaption>Desktop, EN (also <a href="frames/r1-vs-r2-1440-bg.jpg">BG</a>)</figcaption></figure><figure><img src="frames/r1-vs-r2-390-bg.jpg" alt="Revision 1 and revision 2 openings at 390 px, Bulgarian"><figcaption>Mobile, BG (also <a href="frames/r1-vs-r2-390-en.jpg">EN</a>)</figcaption></figure></div>
</section>
<section id="desktop"><h2>Desktop 1440 × 900</h2><p>About 85 vh of added native scrolling while the hero is pinned under the header; no snapping, no wheel control, no horizontal movement.</p><div class="vw-frames">${desktopFrames.map(f => frameHtml(f, 'd')).join('')}</div></section>
<section id="mobile"><h2>Mobile 390 × 844</h2><p>Its own composition and about 60 vh of added scrolling.</p><div class="vw-frames vw-frames--m">${mobileFrames.map(f => frameHtml(f, 'm')).join('')}</div></section>
<section id="handoff"><h2>Handoff, frame by frame (rendered from home-r2.html)</h2>
  <p>The header corner of the live page, sampled while scrolling from p = 0.80 to 1. The travelling compass reaches the header mark’s bounds at p = 0.86, the mark fades in beneath it until 0.92, and only then does the compass fade. This is a <b>coordinated crossfade at identical bounds</b>, not a morph: the shapes already match, so one mark is perceived throughout.</p>
  <div class="vw-sheets"><figure><img src="frames/revision-2-handoff-1440.jpg" alt="Header corner during the handoff at 1440 px"><figcaption>1440 × 900</figcaption></figure><figure><img src="frames/revision-2-handoff-390.jpg" alt="Header corner during the handoff at 390 px"><figcaption>390 × 844</figcaption></figure></div>
</section>
<section id="motion"><h2>One progress, one owner per property</h2>
  <p>Every value below is a function of one scroll progress <code>p</code> (0 → 1, linear with native scroll). The needle is the only element with three possible inputs; one rule decides which input owns it at any moment.</p>
  ${motionDiagram()}
  <table class="vw-table"><thead><tr><th>Needle rotation: priority</th><th>Rule</th></tr></thead><tbody>
  <tr><td>1 · Before meaningful scroll (p &lt; 0.04)</td><td>Hover or keyboard focus on a destination owns the needle: it turns toward that label (420 ms). The one restrained idle swing (once, after load) is suspended while pointing.</td></tr>
  <tr><td>2 · On blur / pointer leave</td><td>The needle returns to the angle for the current progress: idle rest before scrolling, otherwise the scroll-owned angle.</td></tr>
  <tr><td>3 · Docking has begun (p ≥ 0.04)</td><td>Scroll owns the needle: any pointing angle is scaled out to north by p = 0.34. The labels fade at the same time and are hidden (not focusable) after 0.24.</td></tr>
  <tr><td>4 · Docking complete</td><td>The needle stays at north on the dial; interactive rotation has no effect. The whole compass turns 45° with it so that the docked glyph has the header glyph’s orientation.</td></tr>
  <tr><td>5 · Reduced motion</td><td>No idle swing, no pointing, no docking: the completed hero and the static destination row.</td></tr>
  </tbody></table>
  <p>In the prototype this is one CSS declaration for the needle’s <code>rotate</code>, computed from three inputs that each have one writer (idle keyframes, the hover/focus transition, the scroll timeline). In the application it becomes one writer per property in <code>src/motion/</code>, fed by the existing native-scroll reader with no React state update per scroll frame.</p>
</section>
<section id="scroll"><h2>Scroll the prototype</h2>
  <p>The windows load <a href="home-r2.html">home-r2.html</a>, the complete revision-2 page (Chrome or Edge for scroll-driven animation; other browsers and reduced motion show the static complete state). <a href="home-r2.html#bg">home-r2.html#bg</a> is Bulgarian. The destination links point at the application routes and are not wired in the prototype.</p>
  <div class="vw-scroll"><div class="vw-win vw-win--d"><iframe src="home-r2.html" title="Revision 2 prototype at 1440 × 900"></iframe></div><div class="vw-win vw-win--m"><iframe src="home-r2.html#bg" title="Revision 2 prototype at 390 × 844, Bulgarian"></iframe></div></div>
</section>
</main></body></html>`

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  fs.writeFileSync(path.join(dir, 'home-r2.html'), homeHtml())
  fs.writeFileSync(path.join(dir, 'index-r2.html'), indexHtml())
  console.log('wrote index-r2.html and home-r2.html')
}
