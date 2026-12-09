// Page-level checks for the /discover composition (production preview, 127.0.0.1:4173).
// Usage: node docs/creative-pass/verify-discover-composition.mjs <frameDir> [beforeBase]
// Writes docs/creative-pass/discover-composition/verification.json. Count fixtures are temporary
// DOM clones of the page's own result buttons, discarded by reloading; no data is changed.
import fs from 'node:fs'
import path from 'node:path'
import { browser, sleep } from './browser.mjs'

const BASE = 'http://127.0.0.1:4173'
const [frameDir, BEFORE] = process.argv.slice(2)
const outDir = path.join(process.cwd(), 'docs/creative-pass/discover-composition')
fs.mkdirSync(outDir, { recursive: true }); fs.mkdirSync(frameDir, { recursive: true })
const b = await browser()
const { send } = b
const evaluate = async e => { try { return await b.evaluate(e) } catch (err) { throw new Error(err.message + ' in: ' + e.slice(0, 160)) } }
const results = []
const data = {}
const check = (group, name, pass, detail) => { results.push({ group, name, pass: !!pass, detail }); if (!pass) console.log('FAIL', group, name, JSON.stringify(detail).slice(0, 500)) }
const views = ['areas', 'beaches', 'places', 'night']
await send('Page.addScriptToEvaluateOnNewDocument', { source: String.raw`
window.__errors = []; addEventListener('error', e => __errors.push(String(e.message)));
window.__r = el => { if (typeof el === 'string') el = document.querySelector(el); if (!el) return null; const q = el.getBoundingClientRect(); return { x: q.x, y: q.y, w: q.width, h: q.height, r: q.right, b: q.bottom } };
// Computed colours are rgb()/rgba() (0-255) or, for color-mix(), color(srgb r g b / a) with 0-1 channels.
window.__rgba = c => { const n = c.match(/[\d.]+/g).map(Number); if (c.startsWith('color(')) return [n[0] * 255, n[1] * 255, n[2] * 255, c.includes('/') ? n[3] : 1]; return [n[0], n[1], n[2], n.length > 3 ? n[3] : 1] };
window.__lum = c => { const m = __rgba(c); const f = v => { v /= 255; return v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4 }; return .2126 * f(m[0]) + .7152 * f(m[1]) + .0722 * f(m[2]) };
window.__bg = el => { for (let e = el; e; e = e.parentElement) { const s = getComputedStyle(e); if (s.backgroundImage !== 'none' && !e.classList.contains('discover-intro')) return null; const c = s.backgroundColor; if (__rgba(c)[3] > .95) return c } return 'rgb(255,255,255)' };
// Every visible text run: size, contrast against its solid background (photographs excluded).
window.__texts = () => { const out = []; const walker = document.createTreeWalker(document.querySelector('.guide-page--discover'), NodeFilter.SHOW_TEXT);
  for (let n; (n = walker.nextNode());) { if (!n.textContent.trim()) continue; const el = n.parentElement; const r = el.getBoundingClientRect(); if (!r.width || el.closest('dialog, .discover-sr-only, .media-slot__placeholder')) continue; const s = getComputedStyle(el); if (s.visibility === 'hidden' || +s.opacity === 0) continue;
    const bg = __bg(el); const size = parseFloat(s.fontSize); const bold = +s.fontWeight >= 700; let ratio = null;
    if (bg) { const a = __lum(s.color), c = __lum(bg); ratio = (Math.max(a, c) + .05) / (Math.min(a, c) + .05) }
    out.push({ text: n.textContent.trim().slice(0, 30), cls: String(el.className).split(' ')[0], size, large: size >= 24 || (bold && size >= 18.66), ratio }) } return out };
` })
let visit = 0
async function open(width, height, lang, route, { mobile = width < 768, reduced = false } = {}) {
  await send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile })
  await send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: reduced ? 'reduce' : 'no-preference' }] })
  const id = (await send('Page.addScriptToEvaluateOnNewDocument', { source: `try{localStorage.setItem('sunny-beach-language','${lang}')}catch{}` })).identifier
  await send('Page.navigate', { url: 'about:blank' }); await sleep(100)
  await send('Page.navigate', { url: `${BASE}${route}${route.includes('?') ? '&' : '?'}vc=${++visit}` })
  await b.wait("document.querySelector('h1') && !document.querySelector('.app-loading')", 15000)
  await send('Page.removeScriptToEvaluateOnNewDocument', { identifier: id })
  await sleep(700)
}
const frame = async (name, full = false) => {
  const p = { format: 'jpeg', quality: 72 }
  if (full) { const m = await send('Page.getLayoutMetrics'); p.captureBeyondViewport = true; p.clip = { x: 0, y: 0, width: m.cssContentSize.width, height: Math.min(m.cssContentSize.height, 9000), scale: 1 } }
  const r = await send('Page.captureScreenshot', p)
  fs.writeFileSync(path.join(frameDir, name + '.jpg'), Buffer.from(r.data, 'base64'))
}
const loadAll = async h => { const total = await evaluate('document.documentElement.scrollHeight'); for (let y = 0; y < total; y += h * .8) { await evaluate(`scrollTo({ top: ${y}, behavior: 'instant' })`); await sleep(150) } await evaluate(`scrollTo({ top: 0, behavior: 'instant' })`); await sleep(300) }

// ---------------------------------------------------------------- Records unchanged (before vs after)
const records = async () => evaluate(`[...document.querySelectorAll('.discover-result')].map(c => { const i = c.querySelector('.media-slot > img'); return { id: c.id, aria: c.getAttribute('aria-label'), title: c.querySelector('.discover-result__title').textContent, summary: c.querySelector('.discover-result__summary').textContent, label: c.querySelector('.discover-result__label')?.textContent ?? null, slot: c.querySelector('.media-slot').dataset.slotId, kind: c.querySelector('.media-slot__kind')?.textContent ?? null, alt: i?.getAttribute('alt') ?? null, src: i?.getAttribute('src')?.split('/').pop() ?? null, srcset: i?.getAttribute('srcset')?.split(', ').map(s => s.split('/').pop()).join(', ') ?? null } })`)
if (BEFORE) {
  const diffs = []
  for (const lang of ['en', 'bg']) for (const view of views) for (const area of ['', '&area=nessebar']) {
    const route = `/discover?view=${view}${area}`
    await open(1440, 900, lang, route); const after = await records()
    const save = BASE
    await send('Page.navigate', { url: 'about:blank' })
    const id = (await send('Page.addScriptToEvaluateOnNewDocument', { source: `try{localStorage.setItem('sunny-beach-language','${lang}')}catch{}` })).identifier
    await send('Page.navigate', { url: `${BEFORE}${route}&vc=${++visit}` }); await b.wait("document.querySelector('h1') && !document.querySelector('.app-loading')", 15000); await sleep(600)
    await send('Page.removeScriptToEvaluateOnNewDocument', { identifier: id })
    const before = await records()
    void save
    for (const [i, a] of after.entries()) {
      const o = before[i]
      for (const k of Object.keys(a)) if (JSON.stringify(a[k]) !== JSON.stringify(o?.[k])) diffs.push({ lang, route, id: a.id, field: k, before: o?.[k], after: a[k] })
    }
    if (after.length !== before.length) diffs.push({ lang, route, field: 'count', before: before.length, after: after.length })
  }
  data.recordDiffs = diffs
  // The only intended difference: the area label that repeated each area's own name is not shown in Areas.
  const unexpected = diffs.filter(d => !(d.field === 'label' && d.route.includes('view=areas') && d.after === null))
  check('integrity', 'records, titles, summaries, accessible names, slots, labels, alt text and image sources unchanged', unexpected.length === 0, { unexpected: unexpected.slice(0, 6), intended: diffs.length - unexpected.length })
}

// ---------------------------------------------------------------- Per view: composition, first screen, cues, text
const fields = {}
for (const lang of ['en', 'bg']) for (const [w, h] of [[1440, 900], [390, 844]]) for (const view of views) {
  const tag = `${lang}-${w}-${view}`
  await open(w, h, lang, `/discover?view=${view}`)
  const first = await evaluate(`(() => { const tabs = __r('.discover-views'), field = __r('.discover-field'), res = document.querySelector('.discover-result'); return { tabsBottom: tabs.b, fieldTop: field.y, firstResultTop: res ? __r(res).y : null, vh: innerHeight, h1: parseFloat(getComputedStyle(document.querySelector('h1')).fontSize) } })()`)
  await frame(`after-${tag}-first`)
  check('first-screen', `controls visible and the view's field starts on the first screen (${tag})`, first.tabsBottom <= first.vh && first.fieldTop < first.vh - 24, first)
  const cues = await evaluate(`(() => { const a = document.querySelector('.discover-view[aria-current]'); const others = [...document.querySelectorAll('.discover-view:not([aria-current])')]; const after = el => getComputedStyle(el, '::after').transform; const weight = el => getComputedStyle(el.querySelector('span')).fontWeight;
    return { href: a.getAttribute('href'), bar: after(a), barOthers: others.map(after), weight: weight(a), weightOthers: others.map(weight), notch: getComputedStyle(a, '::before').borderTopWidth, notchOthers: others.map(o => getComputedStyle(o, '::before').content), bgActive: getComputedStyle(a).backgroundColor, bgOther: getComputedStyle(others[0]).backgroundColor } })()`)
  check('active-view', `active view marked by bar, weight and notch, not colour alone (${tag})`, cues.href.includes(`view=${view}`) && (cues.bar === 'none' || cues.bar.startsWith('matrix(1,')) && cues.barOthers.every(t => t.startsWith('matrix(0,')) && +cues.weight > +cues.weightOthers[0] && cues.notch === '7px' && cues.notchOthers.every(c => c === 'none'), cues)
  await loadAll(h)
  await frame(`after-${tag}-full`, true)
  const comp = await evaluate(`(() => { const cards = [...document.querySelectorAll('.discover-result')]; const media = cards.map(c => __r(c.querySelector('.media-slot'))); const field = getComputedStyle(document.querySelector('.discover-field')).backgroundColor;
    return { field, n: cards.length, media: media.map(m => ({ x: Math.round(m.x), w: Math.round(m.w), h: Math.round(m.h) })), cw: document.documentElement.clientWidth } })()`)
  fields[`${lang}-${w}-${view}`] = comp.field
  if (w === 1440) {
    const area = m => m.w * m.h
    if (view === 'areas') check('composition', `Areas: four chapters, the lead photograph larger, sides alternating (${tag})`, comp.n === 4 && comp.media.slice(1).every(m => area(comp.media[0]) > area(m) * 1.15) && comp.media[1].x > comp.media[2].x && comp.media[3].x > comp.media[2].x, comp.media)
    if (view === 'beaches') check('composition', `Beaches: the lead photograph clearly the largest (${tag})`, comp.media.slice(1).every(m => area(comp.media[0]) >= area(m) * 2), comp.media)
    if (view === 'places') check('composition', `Places: one ruled index column (${tag})`, new Set(comp.media.map(m => m.x)).size === 1 && comp.media.every(m => m.w <= 240), comp.media)
    if (view === 'night') check('composition', `Evening: lead beside the programme (${tag})`, comp.media[0].h > comp.media[1].h * 1.8 && comp.media.slice(1).every(m => m.x > comp.media[0].x + comp.media[0].w), comp.media)
  }
  const texts = await evaluate('__texts()')
  const small = texts.filter(t => t.size < 12)
  const low = texts.filter(t => t.ratio !== null && t.ratio < (t.large ? 3 : 4.5))
  const measured = texts.filter(t => t.ratio !== null)
  data[`contrast-${tag}`] = { min: Math.min(...measured.map(t => t.ratio)).toFixed(2), minNormal: Math.min(...measured.filter(t => !t.large).map(t => t.ratio)).toFixed(2), n: measured.length }
  check('text', `text ≥ 12 px and contrast ≥ 4.5:1 (3:1 large) on solid fields (${tag})`, small.length === 0 && low.length === 0, { small: small.slice(0, 4), low: low.slice(0, 4), min: data[`contrast-${tag}`] })
  const targets = await evaluate(`[...document.querySelectorAll('.guide-page--discover a, .guide-page--discover button, .guide-page--discover input')].filter(e => e.getBoundingClientRect().width).map(e => ({ t: (e.textContent || e.name || '').trim().slice(0, 20), h: Math.round(e.getBoundingClientRect().height) })).filter(e => e.h < 44)`)
  check('targets', `controls and links at least 44 px tall (${tag})`, targets.length === 0, targets)
}
check('composition', 'each view has its own field (four different backgrounds)', ['en-1440', 'en-390'].every(p => new Set(views.map(v => fields[`${p}-${v}`])).size === 4), fields)
check('composition', 'Evening field is deep navy', fields['en-1440-night'] === 'rgb(8, 42, 60)', fields['en-1440-night'])

// ---------------------------------------------------------------- Count fixtures (temporary DOM clones)
const fixture = n => evaluate(`(() => { const res = document.querySelector('.discover-results'); const cards = [...res.querySelectorAll('.discover-result')]; const list = [];
  for (let i = 0; i < ${n}; i++) { const c = cards[i % cards.length].cloneNode(true); c.id = 'fixture-' + i; c.removeAttribute('data-lead'); list.push(c) }
  res.replaceChildren(); res.dataset.count = ${n}; list[0].setAttribute('data-lead', 'true'); res.append(list[0]);
  if (${n} > 1) { const rest = document.createElement('div'); rest.className = 'discover-rest'; rest.dataset.count = ${n - 1}; rest.append(...list.slice(1)); res.append(rest) }
  return document.querySelectorAll('.discover-result').length })()`)
const geometry = () => evaluate(`(() => { const res = __r('.discover-results'); const cards = [...document.querySelectorAll('.discover-result')].map(c => ({ ...__r(c), lead: c.hasAttribute('data-lead') })); const rest = document.querySelector('.discover-rest') ? __r('.discover-rest') : null; return { res, cards, rest, sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth } })()`)
for (const view of ['night', 'beaches', 'places']) for (const [w, h] of [[1440, 900], [390, 844]]) {
  for (const n of [1, 2, 3, 4, 5, 6, 7]) {
    await open(w, h, 'en', `/discover?view=${view}`)
    await fixture(n); await sleep(200)
    const g = await geometry()
    const cards = g.cards
    let ok = g.sw <= g.cw + 1, why = ''
    if (w < 768) { ok &&= cards.every(c => c.w >= g.res.w * .9); why = 'mobile single column' }
    else if (view === 'places') { ok &&= cards.every(c => Math.abs(c.w - g.res.w) < 2); why = 'index rows full width' }
    else if (view === 'beaches') {
      // Rows of the comparison grid: every row is full or its single item spans the row.
      const restCards = cards.filter(c => !c.lead); const rows = {}
      for (const c of restCards) (rows[Math.round(c.y)] ||= []).push(c)
      ok &&= Object.values(rows).every(r => r.length === 2 || (r.length === 1 && r[0].w >= g.rest.w * .95)); why = JSON.stringify(Object.values(rows).map(r => r.map(c => Math.round(c.w))))
    } else {
      const lead = cards.find(c => c.lead), rest = cards.filter(c => !c.lead)
      if (n === 1) ok &&= lead.w >= g.res.w * .95
      else if (n === 2) ok &&= Math.abs(lead.w - rest[0].w) < 4 && Math.abs(lead.y - rest[0].y) < 2 && Math.abs(lead.b - rest[0].b) < 4
      else ok &&= rest.every(c => c.x > lead.r) && Math.abs(lead.y - g.rest.y) < 4 && Math.abs(lead.b - g.rest.b) < 48
      why = JSON.stringify({ lead: lead && [Math.round(lead.w), Math.round(lead.y), Math.round(lead.b)], rest: g.rest && [Math.round(g.rest.y), Math.round(g.rest.b)] })
    }
    check('counts', `${view} with ${n} record${n > 1 ? 's' : ''} at ${w}: no empty column or broken last row`, ok, why)
    if ((view === 'night' || view === 'beaches') && [1, 2, 3, 6].includes(n)) await frame(`fixture-${view}-${w}-${n}`, w < 768)
  }
}
// Zero: the real empty combination and an empty search.
for (const [w, h] of [[1440, 900], [390, 844]]) for (const lang of ['en', 'bg']) {
  await open(w, h, lang, '/discover?view=night&area=nessebar')
  const e = await evaluate(`({ empty: !!document.querySelector('.discover-empty'), links: [...document.querySelectorAll('.discover-empty a')].map(a => a.getAttribute('href')), count: document.querySelector('.discover-count')?.textContent, texts: __texts().filter(t => t.cls.startsWith('discover-empty') || t.cls === '' ) })`)
  const low = (await evaluate('__texts()')).filter(t => t.ratio !== null && t.ratio < (t.large ? 3 : 4.5))
  check('counts', `Evening with 0 records (${lang}-${w}): empty state on the dark field with its links`, e.empty && e.links.length >= 2 && low.length === 0, { links: e.links, low })
  if (lang === 'en') await frame(`empty-night-${w}`)
}

// ---------------------------------------------------------------- Overflow (live page, no auto-scaling)
const overflow = []
for (const lang of ['en', 'bg']) for (const [w, h, mobile] of [[360, 740, true], [390, 844, true], [768, 1024, true], [1440, 900, false]]) for (const view of views) {
  await open(w, h, lang, `/discover?view=${view}`, { mobile })
  let worst = { sw: 0, cw: 0, iw: 0 }
  const total = await evaluate('document.documentElement.scrollHeight')
  for (let y = 0; y <= total; y += h * .8) { await evaluate(`scrollTo({ top: ${y}, behavior: 'instant' })`); await sleep(90); const o = await evaluate('({ sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth, iw: innerWidth })'); if (o.sw - o.cw >= worst.sw - worst.cw) worst = o }
  overflow.push({ lang, w, view, ...worst })
  check('overflow', `scrollWidth ≤ clientWidth + 1 (${lang}-${w}-${view})`, worst.sw <= worst.cw + 1 && (!mobile || worst.iw === w), worst)
  if (w === 768 || w === 360) { if (lang === 'en') await frame(`after-en-${w}-${view}-first`) }
}
data.overflow = overflow

// ---------------------------------------------------------------- Behaviour
for (const [w, h] of [[1440, 900], [390, 844]]) {
  await open(w, h, 'en', '/discover?view=areas')
  // history.length is capped (50) in a long session; React Router's history index is exact.
  const len0 = await evaluate('history.state.idx')
  // View change: push, aria-current moves, entrances 270 ms, results visible.
  await evaluate(`document.querySelector('.discover-view[data-view="beaches"]').click()`); await sleep(60)
  const anim = await evaluate(`document.getAnimations().filter(a => a.effect?.target?.classList?.contains('discover-result')).map(a => a.effect.getTiming().duration)`)
  await sleep(700)
  const s1 = await evaluate(`({ view: new URLSearchParams(location.search).get('view'), len: history.state.idx, current: document.querySelector('.discover-view[aria-current]').dataset.view, n: document.querySelectorAll('.discover-result').length, hidden: [...document.querySelectorAll('.discover-result')].filter(c => +getComputedStyle(c).opacity < .99).length, inView: [...document.querySelectorAll('.discover-result')].some(c => { const r = c.getBoundingClientRect(); return r.top < innerHeight && r.bottom > 0 }) })`)
  // Only results inside the viewport animate; on a phone the results may start below the fold.
  check('behaviour', `view change pushes history and enters results in 270 ms (${w})`, s1.view === 'beaches' && s1.len === len0 + 1 && s1.current === 'beaches' && s1.n === 6 && s1.hidden === 0 && (anim.length > 0 ? anim.every(d => d === 270) : !s1.inView), { ...s1, anim })
  // Area filter: replace.
  await evaluate(`document.querySelector('.discover-areas a[href*="area=sunny-beach"]').click()`); await sleep(700)
  const s2 = await evaluate(`({ area: new URLSearchParams(location.search).get('area'), len: history.state.idx, n: document.querySelectorAll('.discover-result').length })`)
  check('behaviour', `area filter replaces history and filters (${w})`, s2.area === 'sunny-beach' && s2.len === len0 + 1 && s2.n === 3, s2)
  // Rapid view changes settle on the last choice with visible content.
  for (const v of ['places', 'night', 'areas', 'night']) { await evaluate(`document.querySelector('.discover-view[data-view="${v}"]').click()`); await sleep(40) }
  await sleep(900)
  const s3 = await evaluate(`({ view: new URLSearchParams(location.search).get('view'), current: document.querySelector('.discover-view[aria-current]').dataset.view, n: document.querySelectorAll('.discover-result').length, hidden: [...document.querySelectorAll('.discover-result')].filter(c => +getComputedStyle(c).opacity < .99).length, running: document.getAnimations().filter(a => a.playState === 'running' && a.effect?.target?.classList?.contains('discover-result')).length, field: getComputedStyle(document.querySelector('.discover-field')).backgroundColor })`)
  check('behaviour', `rapid view changes settle on the last view, fully visible (${w})`, s3.view === 'night' && s3.current === 'night' && s3.n === 4 && s3.hidden === 0 && s3.running === 0 && s3.field === 'rgb(8, 42, 60)', s3)
  // Back / Forward.
  await evaluate('history.back()'); await sleep(700)
  const back = await evaluate(`({ view: new URLSearchParams(location.search).get('view'), current: document.querySelector('.discover-view[aria-current]').dataset.view })`)
  await evaluate('history.forward()'); await sleep(700)
  const fwd = await evaluate(`({ view: new URLSearchParams(location.search).get('view'), current: document.querySelector('.discover-view[aria-current]').dataset.view })`)
  check('behaviour', `Back and Forward restore the view and its controls (${w})`, back.view === 'areas' && back.current === 'areas' && fwd.view === 'night' && fwd.current === 'night', { back, fwd })
  // Keyboard: tabs reachable, focus visible, Enter changes view.
  await evaluate(`document.getElementById('guide-search-input').focus()`)
  let reached = null
  for (let i = 0; i < 10; i++) { await b.key('Tab'); await sleep(40); const a = await evaluate(`({ cls: document.activeElement.className, view: document.activeElement.dataset.view, outline: getComputedStyle(document.activeElement).outlineWidth, fv: document.activeElement.matches(':focus-visible') })`); if (a.cls === 'discover-view') { reached = a; break } }
  await b.key('Enter'); await sleep(700)
  const kb = await evaluate(`new URLSearchParams(location.search).get('view')`)
  check('behaviour', `keyboard reaches the view controls with visible focus; Enter selects (${w})`, reached && reached.fv && reached.outline === '3px' && kb === reached.view, { reached, kb })
  // Search with and without results.
  await open(w, h, 'en', '/discover?q=' + encodeURIComponent('evening'))
  const q1 = await evaluate(`({ layout: document.querySelector('.discover-results')?.dataset.view, n: document.querySelectorAll('.discover-result').length })`)
  await open(w, h, 'en', '/discover?q=zzzz')
  const q2 = await evaluate(`({ empty: !!document.querySelector('.discover-empty'), clear: !!document.querySelector('.discover-empty button') })`)
  check('behaviour', `search with and without results (${w})`, q1.layout === 'search' && q1.n > 0 && q2.empty && q2.clear, { q1, q2 })
  if (w === 1440) await frame('after-en-1440-search-empty')
  // Direct detail URL, then close.
  await open(w, h, 'en', '/discover?view=beaches&detail=beach-north')
  const d = await evaluate(`({ open: !!document.querySelector('dialog[open]'), title: document.getElementById('discover-dialog-title')?.textContent })`)
  check('behaviour', `direct detail URL opens its dialog (${w})`, d.open && !!d.title, d)
  // Reduced motion: no entrance animation, complete content.
  await open(w, h, 'en', '/discover?view=areas', { reduced: true })
  await evaluate(`document.querySelector('.discover-view[data-view="places"]').click()`); await sleep(80)
  const rm = await evaluate(`({ anims: document.getAnimations().filter(a => a.effect?.target?.classList?.contains('discover-result')).length, n: document.querySelectorAll('.discover-result').length, hidden: [...document.querySelectorAll('.discover-result')].filter(c => +getComputedStyle(c).opacity < .99).length, bar: getComputedStyle(document.querySelector('.discover-view[aria-current]'), '::after').transitionDuration })`)
  check('behaviour', `reduced motion: complete content immediately, no entrance or bar transition (${w})`, rm.anims === 0 && rm.n === 7 && rm.hidden === 0 && rm.bar === '0s', rm)
}
data.errors = await evaluate('__errors')
const summary = { passed: results.filter(r => r.pass).length, total: results.length }
fs.writeFileSync(path.join(outDir, 'verification.json'), JSON.stringify({ date: new Date().toISOString(), base: BASE, before: BEFORE ?? null, summary, results, data }, null, 1))
console.log(JSON.stringify(summary))
b.close()
