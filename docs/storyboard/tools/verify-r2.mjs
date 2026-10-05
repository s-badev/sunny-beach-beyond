// Verifies the revision-2 compass opening. Run from the repository root after build-r2.mjs and render-r2.mjs:
//   node docs/storyboard/tools/verify-r2.mjs   → docs/storyboard/verification-revision-2-compass.json
// The general checks (verbatim copy, BayMap geometry, artboard text contrast, coast scene, pause → night)
// run through verify.mjs with SB_INDEX=index-r2.html SB_HOME=home-r2.html SB_REPORT=verification-revision-2.json.
// This script covers what is new: the handoff, destinations, targets, focus/pointing, static states and measurements.
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { execFileSync } from 'node:child_process'
import { pathToFileURL } from 'node:url'
import sharp from 'sharp'
import { browser, sleep } from '../../creative-pass/browser.mjs'
import { destinations, lucideCompass, phases, r1Rest, r1Footer } from './build-r2.mjs'

const repo = process.cwd()
const dir = path.join(repo, 'docs/storyboard')
const report = { date: new Date().toISOString(), checks: [], measurements: {}, samples: {} }
const check = (name, pass, actual) => { report.checks.push({ name, pass: Boolean(pass), ...(pass ? {} : { actual }) }); if (!pass) console.error('FAIL', name, JSON.stringify(actual)?.slice(0, 700)) }
const lum = ([r, g, b]) => [r, g, b].map(v => { v /= 255; return v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4 }).reduce((s, v, i) => s + v * [.2126, .7152, .0722][i], 0)
const ratio = (a, b) => (Math.max(a, b) + .05) / (Math.min(a, b) + .05)
const round = n => Number(n.toFixed(2))

// ---- 1. Static facts ----
const home = fs.readFileSync(path.join(dir, 'home-r2.html'), 'utf8')
const guide = fs.readFileSync(path.join(repo, 'src/lib/guideContent.ts'), 'utf8')
const discover = fs.readFileSync(path.join(repo, 'src/pages/DiscoverPage.tsx'), 'utf8')
check('destinations reuse the existing Discover area-detail state (view=areas, detail=<entry id>)',
  destinations.every(d => d.href === `/discover?view=areas&detail=area-${d.id}` && guide.includes(`id: 'area-${d.id}', view: 'areas', areaId: '${d.id}'`)) &&
  discover.includes("searchParams.get('detail')") && discover.includes("readDiscoverView(searchParams.get('view'))"), destinations.map(d => d.href))
const hrefs = [...home.matchAll(/class="cp-(?:label|chip)[^"]*" data-dir="(\w+)" href="([^"]+)"/g)].map(m => [m[1], m[2].replaceAll('&amp;', '&')])
check('every destination link in home-r2.html points at its area (2 layers × 4: compass labels, static row ×2)',
  hrefs.length === 12 && hrefs.every(([dir, href]) => destinations.find(d => d.dir === dir).href === href), hrefs)
check('dial placement is emblematic: Elenite top, Sveti Vlas right, Nessebar bottom, Sunny Beach left',
  ['top:elenite', 'right:sveti-vlas', 'bottom:nessebar', 'left:sunny-beach'].join() === destinations.map(d => `${d.dir}:${d.id}`).join(), destinations)
const lucide = fs.readFileSync(path.join(repo, 'node_modules/lucide-react/dist/esm/icons/compass.mjs'), 'utf8')
const nav = fs.readFileSync(path.join(repo, 'src/components/layout/Nav.tsx'), 'utf8'), navCss = fs.readFileSync(path.join(repo, 'src/components/layout/Nav.css'), 'utf8')
check('header mark geometry matches the application: Lucide Compass glyph (verbatim), size 18, 40 px ring',
  lucide.includes(`d: "${lucideCompass.path}"`) && lucide.includes('r: "10"') && nav.includes('<Compass size={18}') && /\.coast-nav__mark \{[^}]*width: 40px;[^}]*height: 40px;[^}]*border: 1px solid color-mix\(in srgb, var\(--cream-50\) 40%/s.test(navCss), null)
const svgStart = home.indexOf('<svg class="cp-svg"'), svg = home.slice(svgStart, home.indexOf('</div>', svgStart))
check('the compass has no text, letters or bearings (no N/E/S/W, no indices)', svg.length > 500 && !/<text\b/.test(svg) && !/>\s*[NESWСИЮЗ]\s*</.test(svg), null)
check('home-r2.html: no script element or inline event handler', !/<script\b/i.test(home) && !/\son[a-z]+\s*=/i.test(home), null)
check('revision-1 rhythm, coast scene, Nessebar pause, evening and footer are copied verbatim', home.includes(r1Rest) && home.includes(r1Footer) && r1Rest.includes('sb-scene') && r1Rest.includes('sb-story') && r1Rest.includes('sb-evening'), null)
const r1Files = ['docs/storyboard/home.html', 'docs/storyboard/index.html', 'docs/storyboard/storyboard.css', 'docs/storyboard/viewer.css', 'docs/storyboard/tools/build.mjs', 'docs/storyboard/verification.json', 'docs/storyboard/verification-revision.json', 'docs/storyboard/frames', 'docs/storyboard/current']
const changed = execFileSync('git', ['status', '--porcelain', '--', ...r1Files], { encoding: 'utf8' }).trim()
// New revision-2 sheets in frames/ are additions; anything else listed would be a change to earlier evidence.
const touched = changed.split('\n').filter(l => l && !(l.startsWith('?? ') && /frames\/(revision-2-|r1-vs-r2-)/.test(l)))
check('revision-1 and first-proposal evidence is unchanged in the working tree', touched.length === 0, touched)
const css = fs.readFileSync(path.join(dir, 'storyboard-r2.css'), 'utf8')
const cssT = Object.fromEntries([...css.matchAll(/--t-(\w+): clamp\(0, \(?var\(--p\)(?: - ([.\d]+)\))? \/ ([.\d]+), 1\)/g)].map(m => [m[1], [Number(m[2] || 0), round(Number(m[2] || 0) + Number(m[3]))]]))
const expect = { labels: ['labels'], needle: ['needle'], move: ['move'], turn: ['turn'], form: ['form'], mark: ['mark'], fade: ['fade'], open: ['open'], shade: ['shade'], heading: ['h1', 'h2'], body: ['body'], actions: ['act'] }
const badPhases = Object.entries(expect).filter(([k, names]) => { const got = names.map(n => cssT[n]); return !got.every(Boolean) || got[0][0] !== phases[k][0] || got.at(-1)[1] !== phases[k][1] }).map(([k, n]) => ({ k, diagram: phases[k], css: n.map(x => cssT[x]) }))
check('motion diagram phases match the CSS', badPhases.length === 0, badPhases)

// ---- 2. Live page ----
const failurePage = (() => {
  // Initialization failure: the same page with the motion block unavailable (as in a browser without
  // scroll-driven animation). Written to a temporary folder; nothing in the repository changes.
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'sb-r2-fail-'))
  const broken = css.replace('@supports (animation-timeline: scroll())', '@supports (animation-timeline: unsupported-timeline-for-test())')
  const html = home.replace('<head>', `<head><base href="${pathToFileURL(dir).href}/">`).replace('<link rel="stylesheet" href="storyboard-r2.css">', `<style>${broken}</style>`)
  fs.writeFileSync(path.join(tmp, 'failure.html'), html)
  return path.join(tmp, 'failure.html')
})()
const b = await browser()
const ready = 'document.fonts.ready.then(() => Promise.all([...document.images].filter(i => i.offsetWidth).map(i => i.complete ? 0 : new Promise(r => { i.onload = i.onerror = r }))))'
const open = async (file, w, h, lang) => {
  await b.viewport(w, h)
  await b.send('Page.navigate', { url: pathToFileURL(file).href + (lang === 'bg' ? '#bg' : '') })
  await b.wait("document.readyState === 'complete'"); await b.evaluate(ready); await sleep(lang === 'bg' ? 400 : 300)
}
const rect = 'r => r ? { x: r.left, y: r.top, w: r.width, h: r.height } : null'
const state = `(() => { const R = ${rect}, q = s => document.querySelector(s), op = el => { let o = 1; for (let n = el; n && n !== document.documentElement; n = n.parentElement) o *= Number(getComputedStyle(n).opacity); return o };
  const vis = el => el && el.getClientRects().length > 0 && getComputedStyle(el).visibility !== 'hidden';
  const clip = (r, c) => { const x = Math.max(r.left, c.left), y = Math.max(r.top, c.top); return { left: x, top: y, width: Math.max(0, Math.min(r.right, c.right) - x), height: Math.max(0, Math.min(r.bottom, c.bottom) - y) } };
  const trav = q('.cp-compass'), mark = q('.cp-mark'), hero = q('.cp-hero'), img = [...document.querySelectorAll('.cp-hero .sb-hero__img')].find(i => i.offsetWidth);
  const texts = [...document.querySelectorAll('.cp-hero :is(.sb-hero__eyebrow, .sb-hero__line > span, .sb-hero__body, .sb-hero__actions a)')].filter(vis).map(el => { const line = el.parentElement.classList.contains('sb-hero__line'), range = document.createRange(); range.selectNodeContents(el);
    // Text extent (not the full-width block); heading lines are clipped to their mask.
    const box = el.tagName === 'A' || line ? el.getBoundingClientRect() : range.getBoundingClientRect();
    return { el: el.className || 'heading line', r: R(line ? clip(box, el.parentElement.getBoundingClientRect()) : box), o: op(el) } }).filter(t => t.r.w * t.r.h > 0);
  const labels = [...document.querySelectorAll('.cp-label')].map(el => ({ dir: el.dataset.dir, r: R(el.getBoundingClientRect()), o: vis(el) ? op(el) : 0 }));
  return { p: Number(getComputedStyle(q('.sb-root')).getPropertyValue('--p')), scroll: scrollY, trav: vis(trav) ? { r: R(trav.getBoundingClientRect()), size: trav.offsetWidth * (parseFloat(getComputedStyle(trav).scale) || 1), o: op(trav) } : { r: null, o: 0 },
    mark: { r: R(mark.getBoundingClientRect()), o: op(mark) }, heroTop: Math.round(hero.getBoundingClientRect().top), img: img ? { o: op(img), w: img.naturalWidth, src: img.getAttribute('src').split('/').pop(), priority: img.getAttribute('fetchpriority'), loading: img.getAttribute('loading') } : null,
    needle: getComputedStyle(q('.cp-needle')).rotate, texts, labels, overflow: document.documentElement.scrollWidth - innerWidth } })()`
const inter = (a, b) => a && b ? Math.max(0, Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x)) * Math.max(0, Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y)) : 0
const centre = r => [r.x + r.w / 2, r.y + r.h / 2]
// Contrast of text against the rendered background under it (text hidden), as in verify.mjs.
async function textContrast(selector) {
  const items = await b.evaluate(`[...document.querySelectorAll(${JSON.stringify(selector)})].filter(e => e.getClientRects().length).flatMap(el => { const out = [], cs = getComputedStyle(el); let o = 1; for (let n = el; n && n !== document.documentElement; n = n.parentElement) o *= Number(getComputedStyle(n).opacity);
    for (const node of [...el.querySelectorAll('*'), el].flatMap(e => [...e.childNodes]).filter(n => n.nodeType === 3 && n.textContent.trim() && n.parentElement.getClientRects().length)) { const range = document.createRange(); range.selectNodeContents(node);
      // Clip to every overflow ancestor (the heading masks); keep lines that are at least 60% visible.
      let win = { l: 0, t: 0, r: innerWidth, b: innerHeight }
      for (let p = node.parentElement; p; p = p.parentElement) if (getComputedStyle(p).overflow !== 'visible') { const pr = p.getBoundingClientRect(); win = { l: Math.max(win.l, pr.left), t: Math.max(win.t, pr.top), r: Math.min(win.r, pr.right), b: Math.min(win.b, pr.bottom) } }
      for (const r0 of range.getClientRects()) { const x = Math.max(r0.left, win.l), y = Math.max(r0.top, win.t), w = Math.min(r0.right, win.r) - x, h = Math.min(r0.bottom, win.b) - y
        if (w > 3 && h >= r0.height * .6) out.push({ text: node.textContent.trim().slice(0, 30), color: getComputedStyle(node.parentElement).color.match(/[0-9.]+/g).slice(0, 3).map(Number), x, y, w, h, opacity: Number(o.toFixed(2)) }) } }
    return out })`)
  await b.evaluate(`document.head.append(Object.assign(document.createElement('style'), { id: 'no-text', textContent: '*{color:transparent !important;-webkit-text-fill-color:transparent !important;text-shadow:none !important}' }))`)
  const shot = await b.send('Page.captureScreenshot', { format: 'png' })
  await b.evaluate("document.getElementById('no-text').remove()")
  const { data: px, info } = await sharp(Buffer.from(shot.data, 'base64')).removeAlpha().raw().toBuffer({ resolveWithObject: true })
  return items.map(it => {
    const ls = []
    for (let y = Math.max(0, Math.floor(it.y)); y < Math.min(info.height, it.y + it.h); y += 2) for (let x = Math.max(0, Math.floor(it.x)); x < Math.min(info.width, it.x + it.w); x += 2) { const i = (y * info.width + x) * 3; ls.push(lum([px[i], px[i + 1], px[i + 2]])) }
    ls.sort((p, q) => p - q)
    const tl = lum(it.color), bg = tl > .18 ? ls[Math.floor((ls.length - 1) * .95)] : ls[Math.floor((ls.length - 1) * .05)]
    return { text: it.text, opacity: it.opacity, contrast: round(ratio(tl, bg)) }
  })
}
try {
  report.browser = (await b.send('Browser.getVersion')).product
  for (const [w, h, span] of [[1440, 900, .85], [390, 844, .6]]) for (const lang of ['en', 'bg']) {
    const tag = `${w} ${lang.toUpperCase()}`
    await open(path.join(dir, 'home-r2.html'), w, h, lang)
    const first = await b.evaluate(state)
    check(`${tag}: first frame shows the panorama (eager, high priority) under the scrim, p = 0`, first.p === 0 && first.img?.o === 1 && first.img.w > 0 && first.img.priority === 'high' && first.img.loading === 'eager', first.img)
    // The first frame is not a navy loading screen: the hero area keeps photographic variation.
    {
      const shot = await b.send('Page.captureScreenshot', { format: 'png', clip: { x: 0, y: 68, width: w, height: h - 68, scale: .25 } })
      const { data: px } = await sharp(Buffer.from(shot.data, 'base64')).removeAlpha().raw().toBuffer({ resolveWithObject: true })
      const ls = []; for (let i = 0; i < px.length; i += 3) ls.push(lum([px[i], px[i + 1], px[i + 2]]))
      const mean = ls.reduce((s, v) => s + v, 0) / ls.length, sd = Math.sqrt(ls.reduce((s, v) => s + (v - mean) ** 2, 0) / ls.length)
      report.measurements[`${tag} first-frame hero luminance`] = { mean: round(mean * 100) / 100, sd: round(sd * 100) / 100 }
      check(`${tag}: first frame is photographic, not a blank navy frame (luminance sd ${sd.toFixed(3)}, mean ${mean.toFixed(3)})`, sd > .03 && mean > .04, { mean, sd })
    }
    const L = first.labels
    check(`${tag}: four destination targets ≥ 44 × 44 px, fully inside the viewport and below the header`, L.length === 4 && L.every(l => l.r.w >= 44 && l.r.h >= 44 && l.r.x >= 0 && l.r.x + l.r.w <= w && l.r.y >= 68 && l.r.y + l.r.h <= h && l.o === 1), L)
    const pairs = L.flatMap((a, i) => L.slice(i + 1).map(c => inter(a.r, c.r)))
    check(`${tag}: destination targets do not overlap each other`, pairs.every(a => a === 0), pairs)
    if (w === 390) report.measurements[`390 ${lang.toUpperCase()} all four targets fit`] = { fit: L.every(l => l.r.x >= 0 && l.r.x + l.r.w <= w), minGap: Math.min(...L.map(l => Math.min(l.r.x, w - l.r.x - l.r.w))).toFixed(1) + ' px from the screen edge', widest: Math.max(...L.map(l => l.r.w)).toFixed(0) + ' px' }

    // Scroll through the scene: one compass, never none, nothing crossing the hero copy.
    // The scroll span is in svh (mobile emulation reports a taller innerHeight than 100svh).
    const total = await b.evaluate(`(() => { const d = document.createElement('div'); d.style.height = '${span * 100}svh'; document.body.append(d); const h = d.offsetHeight; d.remove(); return h })()`)
    const samples = []
    for (let i = 0; i <= 60; i++) {
      await b.evaluate(`scrollTo({ top: ${total} * ${i / 60}, behavior: 'instant' })`); await sleep(40)
      samples.push(await b.evaluate(state))
    }
    for (const p of [.84, .85, .86, .87, .88, .89, .9, .91, .92, .93, .94, .95, .96, .97]) { await b.evaluate(`scrollTo({ top: ${total} * ${p}, behavior: 'instant' })`); await sleep(40); samples.push(await b.evaluate(state)) }
    samples.sort((a, c) => a.p - c.p)
    report.samples[tag] = samples.map(s => ({ p: round(s.p), trav: s.trav.o.toFixed(2), mark: s.mark.o.toFixed(2), travBox: s.trav.r && s.trav.o > .01 ? [s.trav.r.x, s.trav.r.y, s.trav.r.w].map(Math.round) : null, heroTop: s.heroTop }))
    const both = samples.filter(s => s.trav.o > .02 && s.mark.o > .02).map(s => ({ p: round(s.p), d: Math.hypot(...centre(s.trav.r).map((v, i) => v - centre(s.mark.r)[i])), dw: Math.abs(s.trav.size - s.mark.r.w) }))
    check(`${tag}: no frame shows two separate compass marks (both visible only at identical bounds: max offset ${Math.max(0, ...both.map(x => x.d)).toFixed(2)} px)`, both.every(x => x.d <= 1 && x.dw <= 1), both.filter(x => x.d > 1 || x.dw > 1))
    const none = samples.filter(s => Math.max(s.trav.o, s.mark.o) < .95).map(s => ({ p: round(s.p), trav: s.trav.o, mark: s.mark.o }))
    check(`${tag}: no frame without a compass (max of travelling and header mark ≥ 0.95 in ${samples.length} samples)`, none.length === 0, none)
    const crossings = samples.flatMap(s => [s.trav.o > .05 ? { what: 'compass', r: s.trav.r } : null, ...s.labels.filter(l => l.o > .05).map(l => ({ what: 'label ' + l.dir, r: l.r }))].filter(Boolean)
      .flatMap(a => s.texts.filter(t => t.o > .05).map(t => ({ p: round(s.p), a: a.what, t: t.el, area: Math.round(inter(a.r, t.r)) })).filter(x => x.area > 0)))
    check(`${tag}: neither the compass nor a label crosses visible hero copy or actions in any sample`, crossings.length === 0, crossings.slice(0, 8))
    check(`${tag}: panorama visible in every sample; no horizontal overflow`, samples.every(s => s.img?.o === 1 && s.overflow <= 0), samples.filter(s => s.img?.o !== 1 || s.overflow > 0).map(s => s.p))
    const ps = samples.map(s => s.p)
    check(`${tag}: progress is monotonic 0 → 1 with the hero pinned under the header`, ps[0] === 0 && Math.abs(ps.at(-1) - 1) < .005 && ps.every((p, i) => !i || p >= ps[i - 1]) && samples.every(s => s.heroTop === 68), { first: ps[0], last: ps.at(-1), tops: [...new Set(samples.map(s => s.heroTop))] })
    const end = samples.find(s => s.p >= .86 && s.p < .92)
    check(`${tag}: the compass arrives on the header mark bounds before the mark appears (no final jump)`, end && Math.abs(end.trav.size - 40) < .6 && Math.hypot(...centre(end.trav.r).map((v, i) => v - centre(end.mark.r)[i])) < .6, end && { trav: end.trav, mark: end.mark.r })
    const last = samples.at(-1)
    check(`${tag}: completed state: header mark only, hero copy and actions fully visible, labels hidden`, last.trav.o === 0 && last.mark.o === 1 && last.texts.every(t => t.o === 1) && last.labels.every(l => l.o === 0), { trav: last.trav.o, mark: last.mark.o, texts: last.texts.filter(t => t.o < 1) })
    const headingStart = samples.find(s => s.texts.some(t => t.el === 'heading line'))
    check(`${tag}: the heading starts entering before docking completes (p ${headingStart?.p.toFixed(2)} < 0.86)`, headingStart && headingStart.p < .86, headingStart?.p)
    report.measurements[`${tag} added scroll`] = `${Math.round(total)} px = ${span * 100} vh`
    report.measurements[`${tag} page length`] = await b.evaluate(`(document.documentElement.scrollHeight / innerHeight).toFixed(2) + ' screens (' + document.documentElement.scrollHeight + ' px)'`)

    // Contrast: labels and compass lines over the real initial panorama; text through the scrim transition.
    await b.evaluate('scrollTo({ top: 0, behavior: "instant" })'); await sleep(200)
    const labelContrast = await textContrast('.cp-label')
    report.measurements[`${tag} destination labels at p = 0`] = { min: Math.min(...labelContrast.map(c => c.contrast)), all: labelContrast.map(c => `${c.text} ${c.contrast}`) }
    check(`${tag}: destination labels ≥ 4.5:1 over the initial panorama (min ${Math.min(...labelContrast.map(c => c.contrast))})`, labelContrast.length >= 4 && labelContrast.every(c => c.contrast >= 4.5), labelContrast)
    {
      // Each changed pixel against the same pixel without the compass. Measured for the whole compass
      // (including the deliberately faint orbital rings and coastline fragment) and for the dial alone
      // (rose and needle), which carries the form of the compass.
      const box = first.trav.r, clip = { x: box.x, y: box.y, width: box.w, height: box.h, scale: 1 }
      const lines = async hide => {
        await b.evaluate(`document.querySelectorAll('${hide}').forEach(e => e.style.visibility = 'hidden')`)
        const withC = await b.send('Page.captureScreenshot', { format: 'png', clip })
        await b.evaluate("document.querySelector('.cp-compass').style.visibility = 'hidden'")
        const without = await b.send('Page.captureScreenshot', { format: 'png', clip })
        await b.evaluate("document.querySelectorAll('.cp-compass, .cp-compass *').forEach(e => e.style.visibility = '')")
        const A = await sharp(Buffer.from(withC.data, 'base64')).removeAlpha().raw().toBuffer(), B = await sharp(Buffer.from(without.data, 'base64')).removeAlpha().raw().toBuffer()
        const rs = []
        for (let i = 0; i < A.length; i += 3) { const la = lum([A[i], A[i + 1], A[i + 2]]), lb = lum([B[i], B[i + 1], B[i + 2]]); if (la - lb > .02) rs.push(ratio(la, lb)) }
        rs.sort((p, q) => p - q)
        const pct = q => round(rs[Math.floor((rs.length - 1) * q)])
        return { linePixels: rs.length, p10: pct(.1), median: pct(.5), p90: pct(.9) }
      }
      const whole = await lines('.cp-docked'), dial = await lines('.cp-docked, .cp-orbit, .cp-coast')
      report.measurements[`${tag} compass lines vs panorama at p = 0`] = { wholeCompass: whole, dialOnly: dial, note: 'every pixel the compass makes lighter (its cream and gold lines; the navy rose fill is excluded), against the same pixel without the compass; anti-aliased edge pixels lower every distribution' }
      // Reported, not gated: the compass is decorative (aria-hidden), so WCAG 1.4.11's 3:1 does not apply; see HOME-STORYBOARD.md.
    }
    const during = []
    for (const p of [.3, .35, .4, .45, .5, .55, .6, .65, .7, .75, .8, .85, .9, .95, 1]) {
      await b.evaluate(`scrollTo({ top: ${total} * ${p}, behavior: 'instant' })`); await sleep(120)
      for (const c of await textContrast('.cp-hero :is(.sb-hero__eyebrow, .sb-hero__line > span, .sb-hero__body, .sb-hero__actions a)')) during.push({ p, ...c })
    }
    const readable = during.filter(c => c.opacity >= .99), settled = during.filter(c => c.p === 1)
    const lowest = readable.reduce((m, c) => c.contrast < m.contrast ? c : m, { contrast: 99 })
    report.measurements[`${tag} lowest text contrast during the scrim transition (fully opaque text, p 0.3–1)`] = lowest
    report.measurements[`${tag} settled hero contrast`] = Object.fromEntries(['eyebrow', 'heading', 'subtitle', 'actions'].map((k, i) => [k, Math.min(...settled.filter(c => [/BULGARIA|БЪЛГАРИЯ/i, /Sunny|beyond|Слънчев|отвъд|And|И/, /stretch|Пясък|sea|морето|compass|компас/, /Discover|Plan|Открий|Планирай/][i].test(c.text)).map(c => c.contrast))]))
    check(`${tag}: every fully visible hero text ≥ 4.5:1 throughout the transition (lowest ${lowest.contrast}:1)`, lowest.contrast >= 4.5, readable.filter(c => c.contrast < 4.5).slice(0, 6))

    // Keyboard: Tab reaches the brand, then the four destinations in dial order, then the hero actions.
    await b.evaluate('scrollTo({ top: 0, behavior: "instant" })'); await sleep(150)
    await b.evaluate('document.activeElement?.blur(); document.body.focus()')
    const order = []
    for (let i = 0; i < 7; i++) { await b.key('Tab'); await sleep(30); order.push(await b.evaluate("document.activeElement.className.split(' ')[0] + (document.activeElement.dataset.dir ? ':' + document.activeElement.dataset.dir : '')")) }
    check(`${tag}: keyboard order brand → top, right, bottom, left → actions`, order.join() === 'sb-nav__brand,cp-label:top,cp-label:right,cp-label:bottom,cp-label:left,sb-btn,sb-btn', order)
    for (const [dir, angle] of [['right', '90deg'], ['bottom', '180deg'], ['left', '-90deg']]) {
      await b.evaluate(`document.querySelector('.cp-label[data-dir="${dir}"]').focus({ focusVisible: true })`); await sleep(520)
      const s = await b.evaluate(`({ rotate: getComputedStyle(document.querySelector('.cp-needle')).rotate, outline: getComputedStyle(document.activeElement).outlineStyle + ' ' + getComputedStyle(document.activeElement).outlineWidth, url: location.href, scroll: scrollY })`)
      check(`${tag}: focus on ${dir} shows a 3 px ring and points the needle (${s.rotate}) without navigating or scrolling`, s.rotate === angle && s.outline === 'solid 3px' && s.url.endsWith('home-r2.html' + (lang === 'bg' ? '#bg' : '')) && s.scroll === 0, s)
    }
    await b.evaluate('document.activeElement.blur()'); await sleep(520)
    check(`${tag}: on blur the needle returns to the progress state`, ['none', '0deg'].includes(await b.evaluate("getComputedStyle(document.querySelector('.cp-needle')).rotate")), null)
    const label = first.labels.find(l => l.dir === 'right').r
    await b.send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: label.x + label.w / 2, y: label.y + label.h / 2 }); await sleep(520)
    check(`${tag}: hover on a destination points the needle toward it`, await b.evaluate("getComputedStyle(document.querySelector('.cp-needle')).rotate") === '90deg', null)
    await b.send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: 5, y: h - 5 }); await sleep(300)
    // Priority: once docking begins scroll owns the needle; a pointing input is scaled out by p = 0.34.
    await b.evaluate(`document.querySelector('.cp-label[data-dir="bottom"]').focus({ focusVisible: true }); scrollTo({ top: ${total} * .2, behavior: 'instant' })`); await sleep(520)
    const mid = await b.evaluate(`({ p: Number(getComputedStyle(document.querySelector('.sb-root')).getPropertyValue('--p')), rotate: parseFloat(getComputedStyle(document.querySelector('.cp-needle')).rotate) || 0 })`)
    await b.evaluate(`scrollTo({ top: ${total} * .36, behavior: 'instant' })`); await sleep(200)
    const docked = parseFloat(await b.evaluate("getComputedStyle(document.querySelector('.cp-needle')).rotate")) || 0
    const expected = 180 * (1 - Math.min(1, Math.max(0, (mid.p - .04) / .3)))
    check(`${tag}: scroll takes over the needle once docking begins (p ${mid.p.toFixed(2)}: ${mid.rotate.toFixed(1)}° = 180° × (1 − dock); p 0.36: ${docked}°)`, Math.abs(mid.rotate - expected) < 2 && mid.rotate < 180 && docked === 0, { mid, expected, docked })
    await b.evaluate('document.activeElement.blur(); scrollTo({ top: 0, behavior: "instant" })')

    // Reduced motion and initialization failure: the same complete static state.
    for (const [kind, file] of [['reduced motion', path.join(dir, 'home-r2.html')], ['initialization failure', failurePage]]) {
      if (kind === 'reduced motion') await b.send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] })
      await open(file, w, h, lang)
      const s = await b.evaluate(`(() => { const st = [...document.querySelectorAll('.cp-dest-static')].find(n => n.offsetWidth), hero = document.querySelector('.cp-hero');
        return { p: Number(getComputedStyle(document.querySelector('.sb-root')).getPropertyValue('--p')), layer: getComputedStyle(document.querySelector('.cp-layer')).display, mark: getComputedStyle(document.querySelector('.cp-mark')).opacity,
          texts: [...document.querySelectorAll('.cp-hero :is(.sb-hero__eyebrow, .sb-hero__body, .sb-hero__actions)')].map(e => getComputedStyle(e).opacity), static: st ? [...st.querySelectorAll('a')].map(a => a.getAttribute('href')) : [],
          staticBox: st?.getBoundingClientRect().toJSON(), heroBottom: hero.getBoundingClientRect().bottom, extra: document.querySelector('.cp-scene').offsetHeight - hero.offsetHeight, targets: st ? [...st.querySelectorAll('a')].every(a => a.offsetHeight >= 44) : false } })()`)
      const docOk = s.staticBox && s.staticBox.top >= 68 - 1 && (w >= 1024 ? s.staticBox.bottom <= s.heroBottom : Math.abs(s.staticBox.top - s.heroBottom) < 1)
      check(`${tag}: ${kind} shows the completed hero, the header mark and the four destinations as static links ${w >= 1024 ? 'in the hero' : 'directly below the hero'}`,
        s.p === 1 && s.layer === 'none' && s.mark === '1' && s.texts.every(o => o === '1') && s.static.length === 4 && s.static.every(href => destinations.some(d => d.href === href)) && s.targets && s.extra < 200 && docOk, s)
      if (kind === 'reduced motion') await b.send('Emulation.setEmulatedMedia', { features: [] })
    }
  }

  // Mobile image resolution: the portrait source against its rendered size (1.26 crop × 1.06 opening).
  await open(path.join(dir, 'home-r2.html'), 390, 844, 'en')
  const soft = await b.evaluate(`(() => { const i = [...document.querySelectorAll('.cp-hero .sb-hero__img')].find(i => i.offsetWidth), r = i.getBoundingClientRect(), box = i.parentElement.getBoundingClientRect();
    const cover = Math.max(box.width / i.naturalWidth, (box.height * 1.06) / i.naturalHeight); return { natural: i.naturalWidth + '×' + i.naturalHeight, renderedWidthAtStart: Math.round(r.width), cssPxPerSourcePx: (r.width / i.naturalWidth).toFixed(2) } })()`)
  const k = Number(soft.cssPxPerSourcePx)
  report.measurements['390 mobile hero resolution'] = { ...soft, sourcePxPerDevicePx: { dpr1: (1 / k).toFixed(2), dpr2: (1 / (k * 2)).toFixed(2), dpr3: (1 / (k * 3)).toFixed(2) }, note: 'below 1.0 the image is upscaled on that screen and looks soft; the 1.06 opening scale adds 6% at p = 0' }
} finally {
  b.close()
  fs.writeFileSync(path.join(dir, 'verification-revision-2-compass.json'), JSON.stringify(report, null, 1) + '\n')
}
console.log(JSON.stringify({ checks: report.checks.length, failed: report.checks.filter(c => !c.pass).map(c => c.name), measurements: report.measurements }, null, 1))
if (report.checks.some(c => !c.pass)) process.exitCode = 1
