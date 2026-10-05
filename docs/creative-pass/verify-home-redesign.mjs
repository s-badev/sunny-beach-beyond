// Whole-homepage verification for the redesign (hero compass → rhythm → coast scene → Nessebar
// pause → evening → footer) against the production preview at 127.0.0.1:4173.
// Usage: node docs/creative-pass/verify-home-redesign.mjs [frameDir]
// Optional: BEFORE_BASE=http://127.0.0.1:4174 (a preview of the pre-task build) for the lab LCP/CLS
// comparison. Writes docs/creative-pass/home-redesign/verification.json and contact sheets.
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { pathToFileURL } from 'node:url'
import { browser, sleep } from './browser.mjs'

const root = process.cwd()
// OUT_DIR keeps a later regression run from overwriting this task's committed evidence.
const outDir = path.join(root, process.env.OUT_DIR || 'docs/creative-pass/home-redesign')
const frameDir = process.argv[2] || fs.mkdtempSync(path.join(os.tmpdir(), 'home-redesign-frames-'))
fs.mkdirSync(outDir, { recursive: true })
fs.mkdirSync(frameDir, { recursive: true })
const BASE = 'http://127.0.0.1:4173'
const BEFORE = process.env.BEFORE_BASE
const prototypeUrl = pathToFileURL(path.join(root, 'docs/storyboard/home-r3.html')).href
const viewerUrl = pathToFileURL(path.join(root, 'docs/storyboard/index-r3.html')).href

const results = []
const data = {}
const sheets = {}
const check = (group, name, pass, detail) => { results.push({ group, name, pass: !!pass, detail }); if (!pass) console.log('FAIL', group, name, JSON.stringify(detail)) }
const b = await browser()
const { send } = b
const evaluate = async e => { try { return await b.evaluate(e) } catch (err) { throw new Error(err.message + ' in: ' + e.slice(0, 160)) } }

// Helpers available in every document (error capture, geometry, coast state).
const helpers = String.raw`
window.__errors = [];
addEventListener('error', e => __errors.push(String(e.message)));
addEventListener('unhandledrejection', e => __errors.push(String(e.reason)));
{ const ce = console.error; console.error = (...a) => { __errors.push(a.map(String).join(' ').slice(0, 200)); ce(...a) } }
window.__q = (s, r = document) => r.querySelector(s);
window.__r = el => { if (typeof el === 'string') el = document.querySelector(el); if (!el) return null; const q = el.getBoundingClientRect(); return { x: q.x, y: q.y, w: q.width, h: q.height, r: q.right, b: q.bottom } };
window.__inter = (a, b) => a && b ? Math.max(0, Math.min(a.r, b.r) - Math.max(a.x, b.x)) * Math.max(0, Math.min(a.b, b.b) - Math.max(a.y, b.y)) : 0;
window.__to = y => scrollTo({ top: y, behavior: 'instant' });
window.__goK = k => { const t = __q('.coast-route__track'), s = __q('.coast-route__stage'); const top = parseFloat(getComputedStyle(s).top) || 0; const d = t.offsetHeight - s.offsetHeight; __to(t.getBoundingClientRect().top + scrollY - top + (k / 3.6) * d) };
window.__coast = () => {
  const sec = __q('.coast-route'), st = __q('.coast-route__stage');
  const k = st ? parseFloat(getComputedStyle(st).getPropertyValue('--k')) || 0 : null;
  const groups = [...document.querySelectorAll('.coast-route__group')].map(g => ({ op: +getComputedStyle(g).opacity, inert: g.inert }));
  const names = [...document.querySelectorAll('.coast-route__name')].map(n => { const h = n.querySelector('h3'); return { ty: new DOMMatrix(getComputedStyle(h).transform).m42, op: +getComputedStyle(h).opacity, h: h.offsetHeight, inert: n.inert, text: h.textContent } });
  const segs = [...document.querySelectorAll('[data-route-segment]')].map(p => +(p.style.strokeDashoffset || 0));
  const points = [...document.querySelectorAll('.coast-route .bay-map__point')];
  return { mode: sec.dataset.mode, light: sec.dataset.light, k, groups, names, segs, active: points.findIndex(p => p.dataset.active === 'true'), maps: sec.querySelectorAll('.bay-map').length };
};
window.__overflow = () => ({ sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth, iw: innerWidth });
`
await send('Page.addScriptToEvaluateOnNewDocument', { source: helpers })

let visit = 0
let langScript = null
let extraScript = null
async function fresh(width, height, { mobile = width < 768, lang = 'en', reduced = false, blocked = [], script = null, route = '/', wait = true, base = BASE } = {}) {
  await send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile })
  await send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: reduced ? 'reduce' : 'no-preference' }] })
  await send('Network.setBlockedURLs', { urls: blocked })
  if (langScript) await send('Page.removeScriptToEvaluateOnNewDocument', { identifier: langScript })
  langScript = (await send('Page.addScriptToEvaluateOnNewDocument', { source: `try{localStorage.setItem('sunny-beach-language','${lang}')}catch{}` })).identifier
  if (extraScript) { await send('Page.removeScriptToEvaluateOnNewDocument', { identifier: extraScript }); extraScript = null }
  if (script) extraScript = (await send('Page.addScriptToEvaluateOnNewDocument', { source: script })).identifier
  await send('Page.navigate', { url: 'about:blank' })
  await sleep(150)
  const sep = route.includes('?') ? '&' : '?'
  await send('Page.navigate', { url: base + route + sep + 'v=' + (++visit) })
  if (wait) { await b.wait("document.querySelector('h1') && !document.querySelector('.app-loading')", 15000); await sleep(1100) }
}
const errors = () => evaluate('window.__errors || []')
const frame = async (name, label, sheet, clip) => {
  const file = path.join(frameDir, name + '.jpg')
  const params = { format: 'jpeg', quality: 72 }
  if (clip) params.clip = { ...clip, scale: 1 }
  const r = await send('Page.captureScreenshot', params)
  fs.writeFileSync(file, Buffer.from(r.data, 'base64'))
  if (sheet) (sheets[sheet] ||= []).push({ file, label })
  return file
}
const shotPng = async clip => (await send('Page.captureScreenshot', { format: 'png', clip: { ...clip, scale: 1 } })).data
// Pixel statistics in the page: luminance spread, or contrast of a text colour against each pixel.
const pixelStats = (png, color) => evaluate(`(async () => {
  const blob = await (await fetch('data:image/png;base64,${png}')).blob();
  const bmp = await createImageBitmap(blob); const c = new OffscreenCanvas(bmp.width, bmp.height); const g = c.getContext('2d'); g.drawImage(bmp, 0, 0);
  const d = g.getImageData(0, 0, bmp.width, bmp.height).data;
  const lin = v => { v /= 255; return v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4 };
  const L = (r, g, b) => .2126 * lin(r) + .7152 * lin(g) + .0722 * lin(b);
  const text = ${color ? JSON.stringify(color) : 'null'};
  const vals = [];
  for (let i = 0; i < d.length; i += 4) {
    const l = L(d[i], d[i + 1], d[i + 2]);
    if (text) { const t = L(...text); vals.push((Math.max(t, l) + .05) / (Math.min(t, l) + .05)) } else vals.push(l);
  }
  vals.sort((a, b) => a - b);
  const mean = vals.reduce((a, b) => a + b, 0) / vals.length;
  const sd = Math.sqrt(vals.reduce((a, b) => a + (b - mean) ** 2, 0) / vals.length);
  const at = p => vals[Math.min(vals.length - 1, Math.floor(p * vals.length))];
  return { n: vals.length, min: vals[0], p05: at(.05), p50: at(.5), max: vals[vals.length - 1], mean, sd };
})()`)
const column = (png) => evaluate(`(async () => {
  const bmp = await createImageBitmap(await (await fetch('data:image/png;base64,${png}')).blob());
  const c = new OffscreenCanvas(bmp.width, bmp.height); const g = c.getContext('2d'); g.drawImage(bmp, 0, 0);
  const d = g.getImageData(0, 0, 1, bmp.height).data; const lin = v => { v /= 255; return v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4 };
  const out = []; for (let i = 0; i < d.length; i += 4) out.push(.2126 * lin(d[i]) + .7152 * lin(d[i + 1]) + .0722 * lin(d[i + 2])); return out;
})()`)
const mouse = async (x, y, type = 'mouseMoved') => send('Input.dispatchMouseEvent', { type, x, y, button: type === 'mouseMoved' ? 'none' : 'left', clickCount: type === 'mouseMoved' ? 0 : 1 })
const click = async sel => { const r = await evaluate(`__r(${JSON.stringify(sel)})`); if (!r) throw new Error('No element ' + sel); const x = r.x + r.w / 2, y = r.y + r.h / 2; await mouse(x, y); await mouse(x, y, 'mousePressed'); await mouse(x, y, 'mouseReleased') }
const settleScroll = async () => { let last = -1; for (let i = 0; i < 60; i++) { const y = await evaluate('scrollY'); if (Math.abs(y - last) < .5) return y; last = y; await sleep(80) } return last }
const v = (k, i) => { const r = j => Math.min(1, Math.max(0, (k - (j - .4)) / .4)); const c = x => Math.min(1, Math.max(0, x)); if (i === 0) return c((.5 - r(1)) * 5); if (i === 3) return c((r(3) - .5) * 5); return c(Math.min(r(i) - .5, .5 - r(i + 1)) * 5) }
const activeAt = k => { let a = 0; for (let i = 1; i < 4; i++) if (Math.min(1, Math.max(0, (k - (i - .4)) / .4)) >= .5) a = i; return a }
const ids = ['sunny-beach', 'nessebar', 'sveti-vlas', 'elenite']
const lights = ['noon', 'afternoon', 'sunset', 'dusk']

// ---------------------------------------------------------------- 1. Entrance (timed sampling)
for (const [w, h, lang] of [[1440, 900, 'en'], [390, 844, 'bg'], [1440, 900, 'bg'], [390, 844, 'en']]) {
  const tag = `${lang}-${w}`
  await fresh(w, h, { lang, wait: false })
  const t0 = Date.now(); const samples = []; let firstHero = null; let sheetCount = 0
  while (Date.now() - t0 < 4000) {
    const s = await evaluate(`(() => { const h = __q('.coast-hero'); if (!h) return { hero: false, loading: !!__q('.app-loading'), t: performance.now() }; const img = __q('.coast-hero__media img'); return { hero: true, t: performance.now(), compass: h.dataset.compass, ready: h.dataset.ready, clip: getComputedStyle(__q('.coast-hero__media')).clipPath, imgComplete: img?.complete && img.naturalWidth > 0, h1op: +getComputedStyle(__q('.coast-hero h1')).opacity } })()`).catch(() => null)
    if (!s) { await sleep(20); continue }
    samples.push(s)
    if (s.hero && !firstHero) {
      firstHero = s
      const m = await evaluate(`__r('.coast-hero__media')`)
      const st = await pixelStats(await shotPng({ x: m.x, y: m.y, width: m.w, height: Math.min(m.h, h - m.y) }))
      data[`firstFrame-${tag}`] = { ...s, luminanceSd: st.sd, luminanceMean: st.mean }
      check('entrance', `first hero frame is photographic, not a flat navy frame (${tag})`, st.sd > .03, { sd: st.sd, mean: st.mean, clip: s.clip, imgComplete: s.imgComplete })
    }
    if (s.hero && w >= 390 && lang !== 'bg' || (s.hero && lang === 'bg' && w === 390)) {
      if (sheetCount < 8 && (sheetCount === 0 || s.t - samples.find(x => x.hero).t > sheetCount * 120)) { await frame(`entrance-${tag}-${sheetCount}`, `${Math.round(s.t - firstHero.t)} ms after hero mount${s.ready === 'true' ? ' · ready' : ''}`, `entrance-${tag}`); sheetCount++ }
    }
    if (s.ready === 'true' && sheetCount >= 7) break
    await sleep(10)
  }
  const live = samples.find(s => s.compass === 'live'); const ready = samples.find(s => s.ready === 'true')
  data[`entrance-${tag}`] = { heroMountMs: firstHero?.t, liveAt: live?.t, readyAt: ready?.t, openingMs: ready && firstHero ? ready.t - firstHero.t : null, appLoadingSeen: samples.some(s => s.loading) }
  check('entrance', `opening settles in about 850 ms (${tag})`, ready && firstHero && ready.t - firstHero.t < 1300, data[`entrance-${tag}`])
  check('entrance', `h1 present from the first hero frame (${tag})`, firstHero && firstHero.hero, firstHero)
}
// Scroll is available during the opening.
{
  await fresh(1440, 900, { wait: false })
  await b.wait("!!document.querySelector('.coast-hero')", 15000)
  await sleep(120)
  const before = await evaluate(`({ ready: __q('.coast-hero').dataset.ready, y: scrollY })`)
  await evaluate('__to(240)'); await sleep(120)
  const after = await evaluate(`({ y: scrollY, h: getComputedStyle(__q('.coast-hero')).getPropertyValue('--h'), ready: __q('.coast-hero').dataset.ready })`)
  check('entrance', 'page scrolls during the opening and the handoff follows', after.y === 240 && parseFloat(after.h) > 0, { before, after })
  await sleep(1200)
  check('entrance', 'opening completes after an early scroll', await evaluate(`__q('.coast-hero').dataset.ready === 'true'`), null)
}

// ---------------------------------------------------------------- 2. Hero compass, handoff, links, header
for (const lang of ['en', 'bg']) for (const [w, h] of [[1440, 900], [390, 844], [768, 1024], [360, 740], [1920, 1080]]) {
  const tag = `${lang}-${w}`
  await fresh(w, h, { lang })
  const hero = await evaluate(`(() => {
    const labels = [...document.querySelectorAll('.coast-compass__label')].map(a => ({ text: a.textContent.trim(), href: a.getAttribute('href'), dir: a.dataset.dir, r: __r(a) }));
    const nav = __q('.coast-compass__destinations');
    const groupR = __r('.coast-compass__enter'), copy = ['.coast-hero h1', '.coast-hero__eyebrow', '.coast-hero__body', '.coast-hero__actions'].map(s => ({ s, r: __r(s) }));
    const header = __q('.coast-nav');
    return { compass: __q('.coast-hero').dataset.compass, label: nav?.getAttribute('aria-label'), labels, groupR, copy,
      overlaps: copy.map(c => ({ s: c.s, area: __inter(groupR, c.r) })), labelOverlaps: labels.map(l => copy.map(c => __inter(l.r, c.r)).reduce((a, b) => a + b, 0)),
      headerBg: getComputedStyle(header).backgroundColor, headerLinks: header.querySelectorAll('a[href*="detail=area-"]').length,
      mark: +getComputedStyle(__q('.coast-nav__mark')).opacity, staticRow: getComputedStyle(__q('.coast-hero__destinations')).display, vw: document.documentElement.clientWidth };
  })()`)
  data[`hero-${tag}`] = hero
  check('hero', `compass is live with four destination links (${tag})`, hero.compass === 'live' && hero.labels.length === 4, hero.labels.map(l => l.text))
  check('hero', `links go to the Discover area details (${tag})`, hero.labels.every(l => ids.some(id => l.href === `/discover?view=areas&detail=area-${id}`)) && new Set(hero.labels.map(l => l.href)).size === 4, hero.labels.map(l => l.href))
  check('hero', `targets at least 44 px and inside the viewport (${tag})`, hero.labels.every(l => l.r.w >= 44 && l.r.h >= 44 && l.r.x >= 0 && l.r.r <= hero.vw), hero.labels.map(l => [Math.round(l.r.w), Math.round(l.r.h), Math.round(l.r.x), Math.round(l.r.r)]))
  check('hero', `group described as a choice of four destinations (${tag})`, hero.label === (lang === 'en' ? 'Choose one of four coastal destinations' : 'Избери една от четири крайбрежни дестинации'), hero.label)
  check('hero', `compass and labels do not cover headline, copy or actions (${tag})`, hero.overlaps.every(o => o.area === 0) && hero.labelOverlaps.every(a => a === 0), { overlaps: hero.overlaps, labelOverlaps: hero.labelOverlaps })
  check('hero', `header solid navy, no compass links in header, mark hidden while compass shows (${tag})`, hero.headerBg === 'rgb(8, 42, 60)' && hero.headerLinks === 0 && hero.mark < .05, { bg: hero.headerBg, links: hero.headerLinks, mark: hero.mark })
  check('hero', `static destination row hidden while live (${tag})`, hero.staticRow === 'none', hero.staticRow)
  await frame(`hero-${tag}`, `${lang.toUpperCase()} ${w} settled`, `hero-settled`)

  // Handoff sampled by scroll.
  const samples = []
  const doHandoffSheet = (w === 1440 || w === 390)
  for (const s of [0, .04, .08, .12, .15, .17, .19, .21, .23, .26, .3, .4]) {
    await evaluate(`__to(innerHeight * ${s})`); await sleep(140)
    const st = await evaluate(`(() => { const g = __q('.coast-compass__group'), e = __r('.coast-compass__enter'), hd = __r('.coast-nav'), nav = [...document.querySelectorAll('.coast-nav a, .coast-nav button')].map(__r);
      const op = +getComputedStyle(g).opacity; return { y: scrollY, h: parseFloat(getComputedStyle(__q('.coast-hero')).getPropertyValue('--h')) || 0, group: op, mark: +getComputedStyle(__q('.coast-nav__mark')).opacity,
      inert: __q('.coast-compass__destinations').inert, headerOverlap: op > .02 ? __inter(e, hd) : 0, navOverlap: op > .02 ? nav.map(n => __inter(e, n)).reduce((a, b) => a + b, 0) : 0, headerBg: getComputedStyle(__q('.coast-nav')).backgroundColor } })()`)
    samples.push(st)
    if (doHandoffSheet && [0, .12, .17, .19, .21, .26, .4].includes(s)) await frame(`handoff-${tag}-${s}`, `h=${st.h.toFixed(2)} compass ${st.group.toFixed(2)} · mark ${st.mark.toFixed(2)}`, `handoff-${tag}`)
  }
  data[`handoff-${tag}`] = samples
  check('handoff', `no frame without a mark: max(compass, header mark) ≥ 0.45 (${tag})`, samples.every(s => Math.max(s.group, s.mark) >= .45), samples.map(s => [s.h.toFixed(2), s.group.toFixed(2), s.mark.toFixed(2)]))
  check('handoff', `compass never overlaps header or its navigation (${tag})`, samples.every(s => s.headerOverlap === 0 && s.navOverlap === 0), samples.map(s => s.headerOverlap))
  check('handoff', `handoff completes: compass gone, mark 1 (${tag})`, samples.at(-1).group < .01 && samples.at(-1).mark > .99, samples.at(-1))
  check('handoff', `labels leave the tab order once the handoff is under way (${tag})`, samples.filter(s => s.h >= .3).every(s => s.inert) && samples.filter(s => s.h < .3).every(s => !s.inert), samples.map(s => [s.h.toFixed(2), s.inert]))
  check('handoff', `header stays solid navy throughout (${tag})`, samples.every(s => s.headerBg === 'rgb(8, 42, 60)'), [...new Set(samples.map(s => s.headerBg))])
}

// Hover/focus turns the needle; focus ring; keyboard order; mobile home link name.
for (const [w, h] of [[1440, 900], [390, 844]]) {
  await fresh(w, h)
  const turns = []
  for (const dir of ['top', 'right', 'bottom', 'left']) {
    const r = await evaluate(`__r('.coast-compass__label[data-dir="${dir}"]')`)
    await mouse(r.x + r.w / 2, r.y + r.h / 2); await sleep(700)
    turns.push({ dir, rotate: await evaluate(`getComputedStyle(__q('.coast-compass__needle')).rotate`) })
  }
  await mouse(2, h - 2); await sleep(200)
  const expected = { top: 0, right: 90, bottom: 180, left: -90 }
  check('hero', `hover turns the needle to each destination (${w})`, turns.every(t => Math.abs((parseFloat(t.rotate) || 0) - expected[t.dir]) < 2), turns)
  // Keyboard order from the top of the page.
  const order = []
  for (let i = 0; i < 40; i++) {
    await b.key('Tab'); await sleep(60)
    order.push(await evaluate(`(() => { const a = document.activeElement; return { tag: a.tagName, cls: String(a.className).split(' ').find(c => c.startsWith('coast') || c.startsWith('rhythm') || c.startsWith('bay') || c.startsWith('place') || c.startsWith('plan')) || '', text: (a.textContent || '').trim().slice(0, 28), href: a.getAttribute('href'), fv: a.matches(':focus-visible'), outline: getComputedStyle(a).outlineStyle + ' ' + getComputedStyle(a).outlineWidth, r: __r(a), vh: innerHeight } })()`))
    const last = order.at(-1)
    if (last.cls === 'coast-compass__label' && !order.slice(0, -1).some(o => o.cls === 'coast-compass__label')) await frame(`focus-${w}`, `Keyboard focus on ${last.text} (${w})`, 'focus')
    if (last.cls.startsWith('rhythm')) break
  }
  data[`tabOrder-${w}`] = order
  const compassIdx = order.map((o, i) => o.cls === 'coast-compass__label' ? i : -1).filter(i => i >= 0)
  check('keyboard', `four compass links in sequence, after the hero actions (${w})`, compassIdx.length === 4 && compassIdx[3] - compassIdx[0] === 3 && order.findIndex(o => o.cls.includes('coast-hero__action')) < compassIdx[0], order.map(o => o.cls || o.tag + ':' + o.text))
  const labelFocus = order.filter(o => o.cls === 'coast-compass__label')
  check('keyboard', `compass focus visible (3 px ring) and inside the viewport (${w})`, labelFocus.every(o => o.fv && o.outline.startsWith('solid 3px') && o.r.x >= 0 && o.r.b <= o.vh), labelFocus.map(o => [o.text, o.outline]))
  check('keyboard', `the compass links are focusable only once (header has none) (${w})`, order.filter(o => o.href?.includes('detail=area-')).length === 4, order.filter(o => o.href?.includes('detail=area-')).map(o => o.cls))
  if (w === 390) {
    const doc = await send('DOM.getDocument', { depth: 0 })
    const node = await send('DOM.querySelector', { nodeId: doc.root.nodeId, selector: '.coast-nav__brand' })
    const ax = await send('Accessibility.getPartialAXTree', { nodeId: node.nodeId, fetchRelatives: false })
    const name = ax.nodes.find(n => n.role?.value === 'link')?.name?.value
    check('header', 'mobile home link has an accessible name', !!name && name.length > 3, name)
  }
}
// Compass link → Discover area detail → Back.
{
  await fresh(1440, 900)
  await click('.coast-compass__label[data-dir="right"]')
  await b.wait(`location.pathname === '/discover'`, 8000); await sleep(900)
  const at = await evaluate(`({ url: location.pathname + location.search, dialog: !!document.querySelector('[role=dialog], dialog[open]'), h: [...document.querySelectorAll('h1,h2,h3')].map(x => x.textContent.trim()).filter(t => /Sveti Vlas|Свети Влас/.test(t)).length })`)
  check('hero', 'compass link opens the Discover area detail (Sveti Vlas)', at.url === '/discover?view=areas&detail=area-sveti-vlas' && (at.dialog || at.h > 0), at)
  await evaluate('history.back()'); await b.wait(`location.pathname === '/' && !!document.querySelector('.coast-hero')`, 8000); await sleep(900)
  const back = await evaluate(`({ compass: __q('.coast-hero').dataset.compass, ready: __q('.coast-hero').dataset.ready, mark: +getComputedStyle(__q('.coast-nav__mark')).opacity, labels: document.querySelectorAll('.coast-compass__label').length, y: scrollY })`)
  check('hero', 'Back returns to a complete hero with the compass', back.ready === 'true' && back.labels === 4, back)
  // Header mark on other routes is the normal mark.
  await click('.coast-nav__desktop a[href="/plan"]'); await b.wait(`location.pathname === '/plan'`, 8000); await sleep(600)
  const plan = await evaluate(`({ mark: +getComputedStyle(__q('.coast-nav__mark')).opacity, prop: document.documentElement.style.getPropertyValue('--home-mark') })`)
  check('header', 'route change clears the handoff: normal mark on /plan', plan.mark === 1 && plan.prop === '', plan)
}

// ---------------------------------------------------------------- 3. Rhythm
for (const [w, h] of [[1440, 900], [390, 844]]) for (const lang of ['en', 'bg']) {
  await fresh(w, h, { lang })
  await evaluate(`__q('.rhythm-picker').scrollIntoView({ block: 'start', behavior: 'instant' })`); await sleep(500)
  const base = await evaluate(`({ choices: [...document.querySelectorAll('.rhythm-picker__choice')].map(c => ({ t: c.textContent.trim().slice(0, 30), p: c.getAttribute('aria-pressed'), r: __r(c) })), links: [...document.querySelectorAll('.rhythm-picker__actions a')].map(a => a.getAttribute('href')), visualText: __q('.rhythm-picker__visual').innerText.trim(), img: __q('.rhythm-picker__visual img')?.currentSrc })`)
  check('rhythm', `four choices, both links, no duplicate photo label (${lang}-${w})`, base.choices.length === 4 && base.links.length === 2 && base.visualText === '', { links: base.links, visualText: base.visualText })
  check('rhythm', `choices are at least 44 px tall (${lang}-${w})`, base.choices.every(c => c.r.h >= 44), base.choices.map(c => Math.round(c.r.h)))
  const seen = []
  for (let i = 0; i < 4; i++) {
    await evaluate(`document.querySelectorAll('.rhythm-picker__choice')[${i}].scrollIntoView({ block: 'center', behavior: 'instant' })`); await sleep(150)
    await click(`.rhythm-picker__choice:nth-of-type(${i + 1})`); await sleep(650)
    seen.push(await evaluate(`({ pressed: [...document.querySelectorAll('.rhythm-picker__choice')].map(c => c.getAttribute('aria-pressed')).join(','), img: [...document.querySelectorAll('.rhythm-picker__visual img')].find(i => i.style.zIndex === '1' && +getComputedStyle(i).opacity > .99)?.currentSrc?.split('/').pop() })`))
  }
  check('rhythm', `each choice selects itself and changes the photo (${lang}-${w})`, seen.every((s, i) => s.pressed.split(',')[i] === 'true') && new Set(seen.map(s => s.img)).size === 4, seen)
  await evaluate(`__q('.rhythm-picker__choice').focus()`); await b.key('ArrowRight', 'ArrowRight', 39); await sleep(400)
  const arrow = await evaluate(`({ focus: [...document.querySelectorAll('.rhythm-picker__choice')].indexOf(document.activeElement), pressed: [...document.querySelectorAll('.rhythm-picker__choice')].map(c => c.getAttribute('aria-pressed')).join(',') })`)
  check('rhythm', `ArrowRight moves focus and selection (${lang}-${w})`, arrow.focus === 1 && arrow.pressed.split(',')[1] === 'true', arrow)
  if (lang === 'en') await frame(`rhythm-${w}`, `Rhythm ${w}`, 'rhythm')
}

// ---------------------------------------------------------------- 4. Coast scene: pinned desktop
for (const lang of ['en', 'bg']) for (const [w, h] of [[1440, 900], [1920, 1080], [1024, 768], [1366, 768], [1280, 720]]) {
  const tag = `${lang}-${w}x${h}`
  await fresh(w, h, { lang })
  const mode = await evaluate(`__q('.coast-route').dataset.mode`)
  check('coast', `pinned stage on desktop (${tag})`, mode === 'pinned', mode)
  if (mode !== 'pinned') continue
  for (let i = 0; i < 4; i++) {
    await evaluate(`__goK(${i + .3})`); await sleep(220)
    const s = await evaluate('__coast()')
    const geo = await evaluate(`(() => { const st = __r('.coast-route__stage'), g = __r(document.querySelectorAll('.coast-route__group')[${i}]), n = __r(document.querySelectorAll('.coast-route__name h3')[${i}]), lg = __r('.coast-route__stage .coast-route__legend'), tt = __r('.coast-route__title'), pts = [...document.querySelectorAll('.coast-route .bay-map__point')].map(__r), act = document.querySelectorAll('.coast-route__group')[${i}].querySelector('a');
      return { st, g, n, lg, tt, clipped: g.b > st.b - 4 || n.r > st.r || g.r > st.r, legendHit: __inter(lg, g) + __inter(lg, n) + pts.reduce((a, p) => a + __inter(lg, p), 0), titleHit: pts.reduce((a, p) => a + __inter(tt, p), 0) + __inter(tt, n), action: act.getAttribute('href'), facts: document.querySelectorAll('.coast-route__group')[${i}].querySelectorAll('dl div').length, minFont: Math.min(...[...__q('.coast-route__stage').querySelectorAll('p,dt,dd,a,.bay-map__label')].map(e => parseFloat(getComputedStyle(e).fontSize))) } })()`)
    const ok = s.active === i && s.light === lights[i] && s.groups.every((g, j) => j === i ? g.op > .99 && !g.inert : g.op < .01 && g.inert) && s.names.every((n, j) => j === i ? n.op > .99 : n.op < .01) && s.segs.every((o, j) => j < i ? o < .001 : o > .999) && s.maps === 1
    check('coast', `settled ${ids[i]} (${tag}): name, group, light, route, map point`, ok, { k: s.k, active: s.active, light: s.light, groups: s.groups.map(g => g.op.toFixed(2)), segs: s.segs })
    check('coast', `settled ${ids[i]} (${tag}): nothing clipped or overlapping, ≥12 px text`, !geo.clipped && geo.legendHit === 0 && geo.titleHit === 0 && geo.minFont >= 12, { clipped: geo.clipped, legendHit: geo.legendHit, titleHit: geo.titleHit, g: geo.g, st: geo.st, minFont: geo.minFont })
    check('coast', `settled ${ids[i]} (${tag}): Discover action and up to 3 facts (Elenite none)`, geo.action === `/discover?view=areas&area=${ids[i]}` && (i === 3 ? geo.facts === 0 : geo.facts > 0 && geo.facts <= 3), { action: geo.action, facts: geo.facts })
    if (tag === 'en-1440x900' || tag === 'bg-1440x900' || tag === 'en-1280x720') {
      const pr = await evaluate(`({ ...__r('.coast-route__photo'), sy: scrollY })`)
      const st = await pixelStats(await shotPng({ x: pr.x + pr.w * .3, y: pr.y + pr.sy + 4, width: pr.w * .6, height: pr.h * .45 }))
      check('coast', `photo surface shows a photograph (${ids[i]}, ${tag})`, st.sd > .03, st)
      await frame(`coast-${tag}-settled-${i}`, `${tag} settled ${ids[i]} (k=${s.k.toFixed(2)})`, `coast-${tag}`)
    }
  }
  if (tag !== 'en-1440x900' && tag !== 'bg-1440x900') continue
  // Forward and reverse, checking every 0.1 of k against the progress model.
  const trace = []
  const sweep = async (from, to, dir) => {
    for (let k = from; dir > 0 ? k <= to + 1e-9 : k >= to - 1e-9; k += dir * .1) {
      await evaluate(`__goK(${k})`); await sleep(90)
      const s = await evaluate('__coast()')
      const exp = [0, 1, 2, 3].map(i => v(s.k, i))
      const okGroups = s.groups.every((g, i) => Math.abs(g.op - exp[i]) < .03)
      // Exactly at a hand-over midpoint either neighbour is correct.
      const boundary = [1, 2, 3].some(i => Math.abs((s.k - (i - .4)) / .4 - .5) < .03)
      trace.push({ dir, k: +s.k.toFixed(3), active: s.active, expected: activeAt(s.k), okGroups, boundary })
      if (lang === 'en' && [0.7, 0.8, 0.9, 1.7, 1.8, 2.7, 2.8].some(x => Math.abs(x - k) < .01)) await frame(`coast-${tag}-${dir > 0 ? 'fwd' : 'rev'}-${k.toFixed(1)}`, `${dir > 0 ? 'forward' : 'reverse'} k=${s.k.toFixed(2)} (active ${ids[s.active]})`, `coast-handover-${dir > 0 ? 'fwd' : 'rev'}`)
    }
  }
  await sweep(0, 3.6, 1); await sweep(3.6, 0, -1)
  data[`coastTrace-${tag}`] = trace
  check('coast', `forward and reverse: active area and text groups follow the progress model (${tag})`, trace.every(t => (t.active === t.expected || t.boundary) && t.okGroups), trace.filter(t => !((t.active === t.expected || t.boundary) && t.okGroups)))
  // Map selection (mouse), focus retention, rapid selection (latest wins).
  await evaluate('__goK(.3)'); await sleep(250)
  await click('.coast-route .bay-map__point:nth-of-type(3)'); const y1 = await settleScroll(); await sleep(150)
  const sel = await evaluate(`({ s: __coast(), focus: document.activeElement.classList.contains('bay-map__point') && [...document.querySelectorAll('.coast-route .bay-map__point')].indexOf(document.activeElement) })`)
  check('coast', `map selection scrolls to the chosen area and keeps focus on the map (${tag})`, sel.s.active === 2 && Math.abs(sel.s.k - 2.3) < .06 && sel.focus === 2, { k: sel.s.k, active: sel.s.active, focus: sel.focus, y: y1 })
  await evaluate('__goK(.3)'); await sleep(250)
  const pts = await evaluate(`[...document.querySelectorAll('.coast-route .bay-map__point')].map(__r)`)
  const press = async p => { const x = p.x + p.w / 2, y = p.y + p.h / 2; await mouse(x, y); await mouse(x, y, 'mousePressed'); await mouse(x, y, 'mouseReleased') }
  await press(pts[3]); await sleep(60); await press(pts[1]); await sleep(60); await press(pts[2])
  const during = []
  for (let i = 0; i < 30; i++) { during.push(await evaluate(`__q('.coast-route').dataset.light`)); await sleep(45) }
  await settleScroll(); await sleep(200)
  const rapid = await evaluate('__coast()')
  check('coast', `rapid selections: latest wins, no intermediate area shown (${tag})`, rapid.active === 2 && Math.abs(rapid.k - 2.3) < .06 && during.every(l => l === 'sunset'), { during: [...new Set(during)], k: rapid.k, active: rapid.active })
  // Arrow keys on the map select in pinned mode.
  await evaluate(`document.querySelectorAll('.coast-route .bay-map__point')[0].focus()`); await sleep(50)
  await b.key('ArrowRight', 'ArrowRight', 39); await settleScroll(); await sleep(200)
  const arrow = await evaluate('__coast()')
  check('coast', `ArrowRight on the map selects the next area (${tag})`, arrow.active === 1, { active: arrow.active, k: arrow.k })
  // Tab reaches only the active action; then Discover and Back.
  await evaluate('__goK(1.3)'); await sleep(250)
  await evaluate(`document.querySelectorAll('.coast-route .bay-map__point')[3].focus()`)
  await b.key('Tab'); await sleep(80)
  const tabbed = await evaluate(`({ cls: document.activeElement.className, href: document.activeElement.getAttribute('href') })`)
  check('coast', `Tab from the map reaches only the active area's action (${tag})`, tabbed.href === '/discover?view=areas&area=nessebar', tabbed)
  const yBefore = await evaluate('scrollY')
  await b.key('Enter'); await b.wait(`location.pathname === '/discover'`, 8000); await sleep(800)
  const disc = await evaluate('location.pathname + location.search')
  await evaluate('history.back()'); await b.wait(`location.pathname === '/' && !!document.querySelector('.coast-route')`, 8000); await sleep(1200)
  const backState = await evaluate(`({ y: scrollY, s: __coast() })`)
  check('coast', `area action opens Discover and Back returns to the scene (${tag})`, disc === '/discover?view=areas&area=nessebar' && backState.s.mode === 'pinned', { disc, yBefore, yAfter: backState.y, active: backState.s.active })
  data[`coastBack-${tag}`] = { yBefore, yAfter: backState.y, activeAfter: backState.s.active }
  // Language switch keeps the scene working.
  await evaluate('__goK(1.3)'); await sleep(250)
  await b.lang(lang === 'en' ? 'bg' : 'en'); await sleep(500)
  const afterLang = await evaluate('__coast()')
  await evaluate('__goK(2.3)'); await sleep(250)
  const afterLang2 = await evaluate('__coast()')
  check('coast', `language switch keeps the stage live (${tag})`, afterLang.mode === 'pinned' && afterLang.active === 1 && afterLang2.active === 2 && afterLang2.groups[2].op > .99, { names: afterLang.names.map(n => n.text), a1: afterLang.active, a2: afterLang2.active })
  await b.lang(lang)
}

// ---------------------------------------------------------------- 5. Coast scene: flow (mobile, tablet, short)
for (const lang of ['en', 'bg']) for (const [w, h, mobile] of [[390, 844, true], [360, 740, true], [768, 1024, true], [1440, 640, false], [1280, 600, false]]) {
  const tag = `${lang}-${w}x${h}`
  await fresh(w, h, { lang, mobile })
  const st0 = await evaluate('__coast()')
  check('coast-flow', `normal-flow chapters with one overview map (${tag})`, st0.mode === 'flow' && st0.maps === 1 && (await evaluate(`document.querySelectorAll('[data-chapter]').length`)) === 4, { mode: st0.mode, maps: st0.maps })
  await evaluate(`__q('.coast-route__overview .coast-route__map').scrollIntoView({ block: 'center', behavior: 'instant' })`); await sleep(1900)
  const drawn = await evaluate(`({ drawn: __q('.coast-route').dataset.routeDrawn, segs: __coast().segs })`)
  check('coast-flow', `route draws once when the overview is seen (${tag})`, drawn.drawn === 'true' && drawn.segs.every(s => s === 0), drawn)
  if (w === 390) await frame(`flow-${tag}-overview`, `${tag} overview map`, `coast-flow-${lang}`)
  const chapters = []
  for (let i = 0; i < 4; i++) {
    await evaluate(`(() => { const c = document.querySelectorAll('[data-chapter]')[${i}]; __to(c.getBoundingClientRect().top + scrollY - 68 - 10) })()`); await sleep(950)
    chapters.push(await evaluate(`(() => { const c = document.querySelectorAll('[data-chapter]')[${i}]; return { entered: c.dataset.entered, facts: c.querySelectorAll('dl div').length, action: c.querySelector('.coast-route__action').getAttribute('href'), name: c.querySelector('h3').textContent, bodyOp: +getComputedStyle(c.querySelector('.coast-route__chapter-body')).opacity, minFont: Math.min(...[...c.querySelectorAll('p,dt,dd,a')].map(e => parseFloat(getComputedStyle(e).fontSize))), actionH: __r(c.querySelector('.coast-route__action')).h, active: __coast().active } })()`))
    if (w === 390) await frame(`flow-${tag}-${i}`, `${tag} ${ids[i]}`, `coast-flow-${lang}`)
  }
  check('coast-flow', `each chapter enters once and shows its text, facts (Elenite none) and action (${tag})`, chapters.every((c, i) => c.entered === 'true' && c.bodyOp > .99 && c.action === `/discover?view=areas&area=${ids[i]}` && (i === 3 ? c.facts === 0 : c.facts > 0 && c.facts <= 3) && c.minFont >= 12 && c.actionH >= 44), chapters)
  check('coast-flow', `active area follows scrolling (${tag})`, chapters.map(c => c.active).join() === '0,1,2,3', chapters.map(c => c.active))
  // Map selection → chapter heading focused below the header.
  await evaluate(`__q('.coast-route__overview .coast-route__map').scrollIntoView({ block: 'center', behavior: 'instant' })`); await sleep(400)
  await click('.coast-route .bay-map__point:nth-of-type(3)'); await settleScroll(); await sleep(250)
  const sel = await evaluate(`({ focus: document.activeElement.id, top: __r(document.activeElement).y, header: __r('.coast-nav').b, active: __coast().active })`)
  check('coast-flow', `map selection moves to the chapter and focuses its heading below the header (${tag})`, sel.focus === 'coast-route-sveti-vlas' && sel.top >= sel.header && sel.active === 2, sel)
}

// ---------------------------------------------------------------- 6. Light, Nessebar pause, evening, footer
for (const lang of ['en', 'bg']) for (const [w, h, mobile] of [[1440, 900, false], [390, 844, true], [768, 1024, true], [1920, 1080, false]]) {
  const tag = `${lang}-${w}`
  await fresh(w, h, { lang, mobile })
  const geo = await evaluate(`(() => { const p = __q('.place-story'), e = __q('.plan-teaser'), f = __q('footer'); return { p: __r(p), pTop: p.getBoundingClientRect().top + scrollY, pH: p.offsetHeight, e: e.getBoundingClientRect().top + scrollY, f: f.getBoundingClientRect().top + scrollY, pauseText: p.innerText.replace(/\\s+/g, ' ').trim(), links: [...p.querySelectorAll('a')].map(a => a.getAttribute('href')), eveningLinks: [...e.querySelectorAll('a')].map(a => a.getAttribute('href')), images: p.querySelectorAll('img,svg').length, fallbackLabel: /fallback|candidate/i.test(p.innerText) } })()`)
  check('evening', `Nessebar pause is type only, existing link, no candidate label (${tag})`, geo.images === 1 && geo.links.length === 1 && geo.links[0] === '/discover?view=places&area=nessebar' && !geo.fallbackLabel, { images: geo.images, links: geo.links, text: geo.pauseText.slice(0, 80) })
  check('evening', `evening links to Plan (${tag})`, geo.eveningLinks.length === 1 && geo.eveningLinks[0] === '/plan', geo.eveningLinks)
  // Luminance down the page edge from the end of the coast scene to the footer: no light band.
  // Columns in the side gutters: clear of text, the scrollbar and the back-to-top button.
  const cw = await evaluate('document.documentElement.clientWidth')
  const xs = [6, cw - 6]
  const lum = []
  for (let y = geo.pTop - 260; y < geo.f + 40; y += h - 120) {
    await evaluate(`__to(${y})`); await sleep(300)
    const sy = await evaluate('scrollY')
    for (const x of xs) {
      const col = await column(await shotPng({ x, y: sy + 70, width: 1, height: h - 70 }))
      col.forEach((l, i) => { const docY = sy + 70 + i; if (docY >= geo.pTop - 40 && docY <= geo.pTop + geo.pH + 60) lum.push({ x, y: docY, l }) })
    }
  }
  const start = lum.filter(s => s.y < geo.pTop).map(s => s.l)
  const startL = start.length ? Math.max(...start) : null
  const maxAfter = Math.max(...lum.filter(s => s.y > geo.pTop + 20).map(s => s.l))
  const endL = Math.max(...lum.filter(s => s.y > geo.pTop + geo.pH - 6 && s.y <= geo.pTop + geo.pH).map(s => s.l))
  data[`band-${tag}`] = { startL, maxAfter, endL, samples: lum.length }
  check('evening', `dusk → twilight → night without a light band (${tag})`, startL !== null && maxAfter <= startL + .02 && endL < .05, data[`band-${tag}`])
  for (const [name, y] of [['dusk', geo.pTop - h * .5], ['pause', geo.pTop + geo.pH / 2 - h / 2], ['evening', geo.e - 68], ['footer', 1e7]]) {
    await evaluate(`__to(${y})`); await sleep(500)
    if (w === 1440 || w === 390) await frame(`end-${tag}-${name}`, `${tag} ${name}`, `end-${lang}`)
  }
  // Evening composition: desktop text on the right over the sea; mobile photo then text.
  const ev = await evaluate(`(() => { const s = __r('.plan-teaser'), c = __r('.plan-teaser__copy'), ph = __r('.plan-teaser__photo'); return { s, c, ph, full: Math.abs(ph.w - document.documentElement.clientWidth) < 1 } })()`)
  if (w >= 1024) check('evening', `full-bleed photo, text on the right over the sea (${tag})`, ev.full && ev.c.x >= ev.s.w * .5 && ev.ph.h >= ev.s.h - 1, { cx: ev.c.x, sw: ev.s.w, full: ev.full })
  else check('evening', `mobile/tablet: full-bleed photo, then text below it (${tag})`, ev.full && ev.c.y >= ev.ph.b - 12, { full: ev.full, photoBottom: ev.ph.b, copyTop: ev.c.y })
}

// ---------------------------------------------------------------- 7. Rendered contrast on the photographs
const contrastTargets = {
  hero: [['eyebrow', '.coast-hero__eyebrow', 4.5], ['headline', '.coast-hero h1', 3], ['gold word', '.coast-hero h1 em', 3], ['body', '.coast-hero__body', 4.5]],
  evening: [['eyebrow', '.plan-teaser .home-eyebrow', 4.5], ['headline', '.plan-teaser h2', 3], ['gold word', '.plan-teaser h2 em', 3], ['paragraph', '.plan-teaser__copy > p:not(.home-eyebrow)', 4.5]],
}
const contrast = []
for (const lang of ['en', 'bg']) for (const [w, h, mobile] of [[390, 844, true], [768, 1024, true], [1440, 900, false], [1920, 1080, false]]) {
  await fresh(w, h, { lang, mobile })
  await sleep(400)
  for (const [area, targets] of Object.entries(contrastTargets)) {
    if (area === 'evening') { await evaluate(`__to(__q('.plan-teaser').getBoundingClientRect().top + scrollY - (innerWidth >= 1024 ? 68 : 0))`); await sleep(900) } else { await evaluate('__to(0)'); await sleep(500) }
    for (const [name, sel, min] of targets) {
      const info = await evaluate(`(() => { const el = __q(${JSON.stringify(sel)}); if (!el) return null; const rg = document.createRange(); rg.selectNodeContents(el); const rects = [...rg.getClientRects()].filter(r => r.width > 2 && r.height > 2 && r.bottom > 0 && r.top < innerHeight).map(r => ({ x: r.x, y: r.y, w: r.width, h: r.height })); const c = getComputedStyle(el).color.match(/\\d+(\\.\\d+)?/g).slice(0, 3).map(Number); (el.closest('h1, h2, p') || el).setAttribute('data-cx-hide', ''); if (!__q('#cx-style')) { const s = document.createElement('style'); s.id = 'cx-style'; s.textContent = '[data-cx-hide], [data-cx-hide] * { color: transparent !important; -webkit-text-fill-color: transparent !important; text-shadow: none !important; transition: none !important; }'; document.head.append(s) } return { rects, color: c, sy: scrollY } })()`)
      if (!info || !info.rects.length) { contrast.push({ lang, w, area, name, missing: true }); continue }
      await sleep(80)
      let worst = null
      for (const r of info.rects) {
        const st = await pixelStats(await shotPng({ x: r.x, y: r.y + info.sy, width: r.w, height: r.h }), info.color)
        if (!worst || st.min < worst.min) worst = { ...st, p05w: st.p05 }
        worst.p05 = Math.min(worst.p05 ?? st.p05, st.p05)
      }
      await evaluate(`document.querySelectorAll('[data-cx-hide]').forEach(e => e.removeAttribute('data-cx-hide'))`)
      contrast.push({ lang, w, area, name, threshold: min, min: +worst.min.toFixed(2), p05: +worst.p05.toFixed(2), p50: +worst.p50.toFixed(2), color: info.color })
    }
  }
}
data.contrast = contrast
for (const c of contrast.filter(c => !c.missing)) check('contrast', `${c.area} ${c.name} ${c.lang}-${c.w}: 5th-percentile pixel ≥ ${c.threshold}:1`, c.p05 >= c.threshold, c)
data.contrastLowest = Object.fromEntries(['hero', 'evening'].map(a => [a, contrast.filter(c => c.area === a && !c.missing).sort((x, y) => x.min - y.min).slice(0, 3)]))

// ---------------------------------------------------------------- 8. Overflow
const overflow = []
for (const lang of ['en', 'bg']) for (const [w, h, mobile] of [[360, 740, true], [390, 844, true], [768, 1024, true], [360, 740, false], [390, 844, false], [768, 1024, false], [1024, 768, false], [1440, 900, false], [1920, 1080, false], [1440, 640, false]]) {
  await fresh(w, h, { lang, mobile })
  let worst = { sw: 0, cw: 0, iw: 0 }
  const total = await evaluate('document.documentElement.scrollHeight')
  for (let y = 0; y <= total; y += Math.round(h * .85)) {
    await evaluate(`__to(${y})`); await sleep(120)
    const o = await evaluate('__overflow()')
    if (o.sw - o.cw > worst.sw - worst.cw || worst.sw === 0) worst = { ...o, y }
  }
  overflow.push({ lang, w, h, mobile, ...worst })
  check('overflow', `scrollWidth ≤ clientWidth (${lang}-${w}x${h}${mobile ? ' mobile' : ''})`, worst.sw <= worst.cw + 1 && (!mobile || worst.iw === w), worst)
}
data.overflow = overflow

// ---------------------------------------------------------------- 9. Reduced motion (live), setup failures, image failure, resize
{
  await fresh(1440, 900)
  await evaluate('__goK(1.3)'); await sleep(250)
  await send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] }); await sleep(600)
  const rm = await evaluate(`({ compass: __q('.coast-hero').dataset.compass, mark: +getComputedStyle(__q('.coast-nav__mark')).opacity, staticLinks: [...document.querySelectorAll('.coast-hero__destinations a')].map(a => a.getAttribute('href')), staticVisible: getComputedStyle(__q('.coast-hero__destinations')).display !== 'none', coast: __coast().mode, running: document.getAnimations().filter(a => a.playState === 'running').length, chaptersVisible: [...document.querySelectorAll('[data-chapter] .coast-route__chapter-body')].every(b => +getComputedStyle(b).opacity === 1) })`)
  check('reduced-motion', 'live change to reduce: static hero, normal mark, static links, static coast, no running animations', rm.compass === 'static' && rm.mark === 1 && rm.staticLinks.length === 4 && rm.staticVisible && rm.coast === 'static' && rm.running === 0 && rm.chaptersVisible, rm)
  await evaluate('__to(0)'); await sleep(300)
  await frame('reduced-1440', 'Reduced motion 1440: completed hero, static destinations, header mark', 'states')
  await evaluate(`__q('.coast-route').scrollIntoView({ behavior: 'instant' })`); await sleep(300)
  await frame('reduced-coast-1440', 'Reduced motion 1440: coast as static chapters', 'states')
  await send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'no-preference' }] }); await sleep(700)
  await evaluate('__to(0)'); await sleep(400)
  const back = await evaluate(`({ compass: __q('.coast-hero').dataset.compass, mark: +getComputedStyle(__q('.coast-nav__mark')).opacity, coast: __coast().mode, ready: __q('.coast-hero').dataset.ready })`)
  check('reduced-motion', 'live change back: compass live (no replay), pinned coast', back.compass === 'live' && back.coast === 'pinned' && back.ready === 'true' && back.mark < .05, back)
  // Reduced from the start, mobile.
  await fresh(390, 844, { reduced: true })
  const rm2 = await evaluate(`({ compass: __q('.coast-hero').dataset.compass, links: document.querySelectorAll('.coast-hero__destinations a').length, coast: __coast().mode, mark: +getComputedStyle(__q('.coast-nav__mark')).opacity })`)
  check('reduced-motion', 'reduced from load at 390: static hero links, static coast, normal mark', rm2.compass === 'static' && rm2.links === 4 && rm2.coast === 'static' && rm2.mark === 1, rm2)
  await frame('reduced-390', 'Reduced motion 390: hero with static destination row', 'states')
}
{
  await fresh(1440, 900, { script: `Element.prototype.animate = function () { throw new Error('forced animate failure') }` })
  const f = await evaluate(`({ compass: __q('.coast-hero').dataset.compass, ready: __q('.coast-hero').dataset.ready, h1: +getComputedStyle(__q('.coast-hero h1')).opacity, links: document.querySelectorAll('.coast-hero__destinations a').length, mark: +getComputedStyle(__q('.coast-nav__mark')).opacity, errors: __errors.length })`)
  check('failure', 'hero setup failure leaves the completed hero, static links and the normal mark', f.compass === 'static' && f.ready === 'true' && f.h1 === 1 && f.links === 4 && f.mark === 1, f)
  await frame('failure-hero-1440', 'Forced WAAPI failure 1440: completed static hero', 'states')
  await fresh(1440, 900, { script: `{ const q = Element.prototype.querySelectorAll; Element.prototype.querySelectorAll = function (s) { return s === '[data-route-segment]' ? q.call(this, '.never-matches') : q.call(this, s) } }` })
  const c = await evaluate(`({ coast: __coast().mode, chapters: document.querySelectorAll('[data-chapter]').length, visible: [...document.querySelectorAll('[data-chapter] .coast-route__chapter-body')].every(b => +getComputedStyle(b).opacity === 1) })`)
  check('failure', 'coast setup failure on desktop falls back to the complete static scene', c.coast === 'static' && c.chapters === 4 && c.visible, c)
  await fresh(390, 844, { script: `delete window.IntersectionObserver` })
  const c2 = await evaluate(`({ coast: __coast().mode, visible: [...document.querySelectorAll('[data-chapter] .coast-route__chapter-photo')].every(p => getComputedStyle(p).clipPath === 'none') })`)
  check('failure', 'coast setup failure on mobile falls back to the complete static scene', c2.coast === 'static' && c2.visible, c2)
}
{
  await fresh(1440, 900, { blocked: ['*.webp', '*.jpg', '*.avif'] })
  const imgFail = await evaluate(`({ ready: __q('.coast-hero').dataset.ready, h1: +getComputedStyle(__q('.coast-hero h1')).opacity, labels: document.querySelectorAll('.coast-compass__label').length, compass: +getComputedStyle(__q('.coast-compass__group')).opacity })`)
  await frame('images-blocked-hero-1440', 'All photographs blocked 1440: hero text and compass complete', 'states')
  await evaluate('__goK(2.3)'); await sleep(300)
  const coastFail = await evaluate(`({ s: __coast(), text: document.querySelectorAll('.coast-route__group')[2].innerText.length })`)
  await frame('images-blocked-coast-1440', 'All photographs blocked 1440: coast text complete', 'states')
  check('images', 'blocked photographs: hero, compass and coast text remain complete', imgFail.ready === 'true' && imgFail.h1 === 1 && imgFail.labels === 4 && imgFail.compass === 1 && coastFail.s.groups[2].op > .99 && coastFail.text > 50, { imgFail, coast: { active: coastFail.s.active, text: coastFail.text } })
  await fresh(390, 844, { blocked: ['*.webp'] })
  await evaluate(`document.querySelectorAll('[data-chapter]')[1].scrollIntoView({ behavior: 'instant' })`); await sleep(900)
  const mFail = await evaluate(`({ entered: document.querySelectorAll('[data-chapter]')[1].dataset.entered, op: +getComputedStyle(document.querySelectorAll('[data-chapter] .coast-route__chapter-body')[1]).opacity })`)
  check('images', 'blocked photographs on mobile: chapters still enter and show text', mFail.entered === 'true' && mFail.op === 1, mFail)
  await send('Network.setBlockedURLs', { urls: [] })
}
{
  await fresh(1440, 900)
  await evaluate('__goK(2.3)'); await sleep(250)
  await send('Emulation.setDeviceMetricsOverride', { width: 768, height: 1024, deviceScaleFactor: 1, mobile: false }); await sleep(700)
  const mid = await evaluate(`({ mode: __coast().mode, stageProp: __q('.coast-route__stage') ? 'stage' : 'none', mark: document.documentElement.style.getPropertyValue('--home-mark') })`)
  await send('Emulation.setDeviceMetricsOverride', { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false }); await sleep(700)
  await evaluate('__goK(1.3)'); await sleep(250)
  const end = await evaluate('__coast()')
  check('resize', 'resize 1440 → 768 → 1440 switches flow ↔ pinned and keeps the scene live', mid.mode === 'flow' && mid.stageProp === 'none' && end.mode === 'pinned' && end.active === 1, { mid, end: { mode: end.mode, active: end.active, k: end.k } })
}
data.consoleErrorsNormalRun = await errors()

// ---------------------------------------------------------------- 10. Lab LCP / CLS (mobile, throttled)
const perfScript = `window.__perf = { lcp: [], cls: 0, shifts: [] };
new PerformanceObserver(l => { for (const e of l.getEntries()) __perf.lcp.push({ t: e.startTime, el: e.element ? (e.element.tagName + '.' + String(e.element.className).split(' ')[0]) : e.url }) }).observe({ type: 'largest-contentful-paint', buffered: true });
new PerformanceObserver(l => { for (const e of l.getEntries()) if (!e.hadRecentInput) { __perf.cls += e.value; __perf.shifts.push({ t: e.startTime, v: e.value }) } }).observe({ type: 'layout-shift', buffered: true });`
async function lab(base) {
  const runs = []
  for (let i = 0; i < 3; i++) {
    await send('Network.setCacheDisabled', { cacheDisabled: true })
    await send('Network.emulateNetworkConditions', { offline: false, latency: 150, downloadThroughput: 1638.4 * 1024 / 8, uploadThroughput: 675 * 1024 / 8 })
    await send('Emulation.setCPUThrottlingRate', { rate: 4 })
    await send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 2, mobile: true })
    const id = (await send('Page.addScriptToEvaluateOnNewDocument', { source: perfScript })).identifier
    await fresh(390, 844, { base, wait: false })
    await send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 2, mobile: true })
    await b.wait("document.querySelector('h1') && !document.querySelector('.app-loading')", 60000)
    await sleep(7000)
    const load = await evaluate('JSON.parse(JSON.stringify(window.__perf))')
    // Scroll through the page in steps; CLS while scrolling is reported separately.
    const total = await evaluate('document.documentElement.scrollHeight')
    for (let y = 0; y < total; y += 600) { await evaluate(`__to(${y})`); await sleep(250) }
    const scrolled = await evaluate('window.__perf.cls')
    runs.push({ lcp: load.lcp.at(-1), cls: +load.cls.toFixed(4), clsAfterScroll: +scrolled.toFixed(4) })
    await send('Page.removeScriptToEvaluateOnNewDocument', { identifier: id })
  }
  await send('Emulation.setCPUThrottlingRate', { rate: 1 })
  await send('Network.emulateNetworkConditions', { offline: false, latency: 0, downloadThroughput: -1, uploadThroughput: -1 })
  await send('Network.setCacheDisabled', { cacheDisabled: false })
  const sorted = [...runs].sort((a, b) => a.lcp.t - b.lcp.t)
  return { runs, medianLcp: Math.round(sorted[1].lcp.t), lcpElement: sorted[1].lcp.el, maxCls: Math.max(...runs.map(r => r.cls)), maxClsAfterScroll: Math.max(...runs.map(r => r.clsAfterScroll)) }
}
data.labPerf = { method: 'Chrome DevTools emulation (not Lighthouse): 390×844 DPR 2, CPU 4×, 150 ms latency, 1.6 Mbps down / 675 kbps up, cache disabled, 3 runs, median LCP; CLS from layout-shift entries without recent input', after: await lab(BASE) }
if (BEFORE) data.labPerf.before = await lab(BEFORE)
check('performance', 'lab load CLS is good (< 0.1) and not worse than before', data.labPerf.after.maxCls < .1 && (!data.labPerf.before || data.labPerf.after.maxCls <= data.labPerf.before.maxCls + .005), { after: data.labPerf.after.maxCls, before: data.labPerf.before?.maxCls })

// ---------------------------------------------------------------- 11. Approved prototype states for comparison
async function protoFrames() {
  await send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'no-preference' }] })
  await send('Emulation.setDeviceMetricsOverride', { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false })
  await send('Page.navigate', { url: prototypeUrl }); await sleep(2500)
  await evaluate(`(() => { const s = document.createElement('style'); s.textContent = '.sb-scene__track .sb-stage { animation: none !important }'; document.head.append(s) })()`)
  for (const k of [.3, .8, 1.3, 2.3, 3.3]) {
    await evaluate(`(() => { const t = document.querySelector('.sb-scene__track'), s = t.querySelector('.sb-stage'); s.style.setProperty('--k', ${k}); scrollTo({ top: t.getBoundingClientRect().top + scrollY - parseFloat(getComputedStyle(s).top), behavior: 'instant' }) })()`); await sleep(500)
    await frame(`proto-coast-${k}`, `Approved prototype k=${k}`, 'compare-coast')
    const app = sheets['coast-en-1440x900']?.find(f => f.label.includes(`k=${k.toFixed(2)}`)) || (sheets['coast-handover-fwd'] || []).find(f => f.label.includes(`k=${k.toFixed(2)}`))
    if (app) sheets['compare-coast'].push({ file: app.file, label: 'App ' + app.label })
  }
  await send('Emulation.setDeviceMetricsOverride', { width: 1700, height: 1000, deviceScaleFactor: 1, mobile: false })
  await send('Page.navigate', { url: viewerUrl }); await sleep(2500)
  for (const id of ['d-c1', 'd-c3', 'd-c5', 'd-c6', 'd-n1', 'm-c1', 'm-c3', 'm-c5', 'm-n1']) {
    const r = await evaluate(`(() => { const e = document.querySelector('[data-frame="${id}"]'); e.scrollIntoView({ block: 'start', behavior: 'instant' }); const q = e.getBoundingClientRect(); return { x: q.x, y: q.y + scrollY, width: Math.min(q.width, 1700), height: Math.min(q.height, 1000) } })()`)
    await sleep(300)
    await frame(`proto-${id}`, `Approved ${id}`, id.startsWith('d') ? 'compare-hero-desktop' : 'compare-hero-mobile', r)
  }
}
await protoFrames()
for (const [sheet, pairs] of [['compare-hero-desktop', [['hero-en-1440', 'App 1440 settled'], ['handoff-en-1440-0.19', 'App 1440 handoff'], ['focus-1440', 'App 1440 focus'], ['reduced-1440', 'App 1440 reduced motion'], ['end-en-1440-pause', 'App 1440 Nessebar pause']]], ['compare-hero-mobile', [['hero-bg-390', 'App 390 BG settled'], ['handoff-en-390-0.19', 'App 390 handoff'], ['focus-390', 'App 390 focus'], ['end-en-390-pause', 'App 390 Nessebar pause']]]]) {
  for (const [name, label] of pairs) { const file = path.join(frameDir, name + '.jpg'); if (fs.existsSync(file)) sheets[sheet].push({ file, label }) }
}

// ---------------------------------------------------------------- Contact sheets
async function sheet(name, items, cols, thumb) {
  if (!items?.length) return null
  const html = `<!doctype html><meta charset="utf-8"><style>body{margin:0;padding:16px;background:#f1e9d9;font:13px Inter,system-ui,sans-serif;color:#082a3c}h1{font:600 18px Georgia,serif;margin:0 0 12px}.g{display:grid;grid-template-columns:repeat(${cols},${thumb}px);gap:12px}figure{margin:0}img{display:block;width:${thumb}px;height:auto;border:1px solid #0002}figcaption{margin-top:4px}</style><h1>${name}</h1><div class="g">${items.map(i => `<figure><img src="${pathToFileURL(i.file).href}"><figcaption>${i.label}</figcaption></figure>`).join('')}</div>`
  const file = path.join(frameDir, `sheet-${name}.html`)
  fs.writeFileSync(file, html)
  await send('Emulation.setDeviceMetricsOverride', { width: cols * (thumb + 12) + 32, height: 800, deviceScaleFactor: 1, mobile: false })
  await send('Page.navigate', { url: pathToFileURL(file).href }); await sleep(1200)
  const size = await evaluate('({ w: document.documentElement.scrollWidth, h: document.documentElement.scrollHeight })')
  const r = await send('Page.captureScreenshot', { format: 'jpeg', quality: 70, captureBeyondViewport: true, clip: { x: 0, y: 0, width: size.w, height: size.h, scale: 1 } })
  const out = path.join(outDir, `${name}.jpg`)
  fs.writeFileSync(out, Buffer.from(r.data, 'base64'))
  return path.relative(root, out).replaceAll('\\', '/')
}
const sheetFiles = {}
const layout = { 'compare-coast': [2, 560], 'compare-hero-desktop': [3, 460], 'compare-hero-mobile': [4, 300] }
for (const [name, items] of Object.entries(sheets)) {
  const [cols, thumb] = layout[name] || (/-(390|360)|flow|mobile/.test(name) ? [7, 190] : name === 'hero-settled' || name === 'states' || name === 'rhythm' || name === 'focus' ? [4, 360] : [4, 340])
  sheetFiles[name] = await sheet(name, items, cols, thumb)
}

const summary = { passed: results.filter(r => r.pass).length, total: results.length }
fs.writeFileSync(path.join(outDir, 'verification.json'), JSON.stringify({ date: new Date().toISOString(), chrome: (await send('Browser.getVersion')).product, base: BASE, summary, results, data, sheets: sheetFiles, notes: 'Frame sampling only; smoothness was not verified by video (no capture tool available).' }, null, 1))
console.log(JSON.stringify(summary), 'sheets:', Object.keys(sheetFiles).length)
b.close()
