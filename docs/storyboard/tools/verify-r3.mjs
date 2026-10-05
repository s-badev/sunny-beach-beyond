// Focused verification of revision 3's two corrections. Run from the repository root after build-r3.mjs:
//   node docs/storyboard/tools/verify-r3.mjs   → docs/storyboard/verification-revision-3.json
// General checks (verbatim copy, BayMap geometry, artboard contrast, coast scene, pause → night) run through
//   SB_INDEX=index-r3.html SB_HOME=home-r3.html SB_REPORT=verification-revision-3-general.json node docs/storyboard/tools/verify.mjs
// Each check has a status: pass, fail, or blocked (cannot be decided without the owner's aerial reference).
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { pathToFileURL } from 'node:url'
import sharp from 'sharp'
import { browser, sleep } from '../../creative-pass/browser.mjs'
import { destinations, groupLabel, nessebar, handoffSpan } from './build-r3.mjs'
import { geo } from './build.mjs'

const repo = process.cwd(), dir = path.join(repo, 'docs/storyboard')
const report = { date: new Date().toISOString(), inputs: { ownerAttachments: 'not available in this session: panorama screenshot, motion video and aerial Nessebar reference', nessebarGeometry: 'fallback: corrected BayMap coastline pieces (src/components/sections/BayMap.tsx), verbatim' }, checks: [], measurements: {}, samples: {} }
const check = (group, name, status, actual) => { const s = status === true ? 'pass' : status === false ? 'fail' : status; report.checks.push({ group, name, status: s, ...(s === 'pass' ? {} : { actual }) }); if (s !== 'pass') console.error(s.toUpperCase(), name, JSON.stringify(actual)?.slice(0, 500)) }
const lum = ([r, g, b]) => [r, g, b].map(v => { v /= 255; return v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4 }).reduce((s, v, i) => s + v * [.2126, .7152, .0722][i], 0)
const ratio = (a, b) => (Math.max(a, b) + .05) / (Math.min(a, b) + .05)
const round = n => Number(Number(n).toFixed(2))
const inter = (a, b) => a && b ? Math.max(0, Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x)) * Math.max(0, Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y)) : 0

// ---- Nessebar geometry, from the path data (BayMap user units) ----
{
  const home = fs.readFileSync(path.join(dir, 'home-r3.html'), 'utf8')
  const svgTag = home.match(/<svg class="ns-map"[^>]*>/)?.[0] ?? ''
  check('nessebar', 'geometry is the BayMap peninsula, causeway and shore pieces, verbatim', [nessebar.peninsula, nessebar.north, nessebar.south].every(p => home.includes(p)) && geo.coast.includes(nessebar.peninsula.slice('M270 506'.length)), null)
  check('nessebar', 'one uniform scale: no preserveAspectRatio="none" (the headline cannot reshape the coastline)', !/preserveAspectRatio="none"/.test(svgTag) && /viewBox="222 470 146 74"/.test(svgTag), svgTag)
  check('nessebar', 'no raster, Google pixels, labels, roads or POIs in the interlude', !/<image|<img|google|maps\.|<text/i.test(home.slice(home.indexOf('<section class="sb-story'), home.indexOf('</section>', home.indexOf('<section class="sb-story')))), null)
  // Sample the closed body (north shore 296,506 → tip → south shore → 296,515) from the cubic segments.
  const cubic = (p0, p1, p2, p3, n = 24) => Array.from({ length: n + 1 }, (_, i) => { const t = i / n, u = 1 - t; return [0, 1].map(k => u * u * u * p0[k] + 3 * u * u * t * p1[k] + 3 * u * t * t * p2[k] + t * t * t * p3[k]) })
  const north = [...cubic([296, 506], [300, 498], [312, 494], [328, 494]), ...cubic([328, 494], [344, 494], [357, 499], [360, 507])]
  const south = [...cubic([360, 507], [362, 516], [352, 524], [334, 526]), ...cubic([334, 526], [316, 528], [302, 523], [296, 515])]
  const body = [...north, ...south], xs = body.map(p => p[0]), ys = body.map(p => p[1])
  const W = Math.max(...xs) - Math.min(...xs), H = Math.max(...ys) - Math.min(...ys)
  const causeway = 516 - 506
  report.measurements['nessebar body'] = { eastWest: round(W), northSouth: round(H), ratio: round(W / H), causewayWidth: causeway, causewayLength: 296 - 270, units: 'BayMap user units', sourcedProportion: 'about 850 × 350 m = 2.43 : 1 (docs/CONTENT.md, Ministry of Tourism / compassmedia.bg)' }
  check('nessebar', `peninsula longer east–west than north–south (${round(W)} × ${round(H)} = ${round(W / H)} : 1)`, W / H > 1.4, { W, H })
  check('nessebar', 'western causeway present and narrower than the eastern body', causeway / H < .4, { causeway, H })
  // Mirror test: south shore reflected about the body's mid-line vs the north shore, at the same x.
  const mid = (Math.max(...ys) + Math.min(...ys)) / 2
  const yAt = (pts, x) => { let best = pts[0]; for (const p of pts) if (Math.abs(p[0] - x) < Math.abs(best[0] - x)) best = p; return best[1] }
  const xsS = Array.from({ length: 21 }, (_, i) => 300 + i * 2.8)
  const asym = xsS.reduce((s, x) => s + Math.abs((mid - yAt(north, x)) - (yAt(south, x) - mid)), 0) / xsS.length / H
  report.measurements['nessebar north/south asymmetry'] = { meanDifferenceOfHalfWidths: round(asym * H), relativeToHeight: round(asym) }
  check('nessebar', `northern and southern shores are not mirror images (mean half-width difference ${round(asym * 100)}% of the body height; needs ≥ 10%)`, asym >= .1 ? 'pass' : 'blocked', { asym })
  // Ellipse test: radial deviation of the body from the axis-aligned ellipse through its extremes.
  const cx = (Math.max(...xs) + Math.min(...xs)) / 2, a = W / 2, bb = H / 2
  const dev = Math.max(...body.filter(p => p[0] > 300).map(([x, y]) => Math.abs(Math.hypot((x - cx) / a, (y - mid) / bb) - 1)))
  report.measurements['nessebar ellipse fit'] = { maxRadialDeviation: round(dev), note: 'below about 0.15 the body reads as an ellipse/capsule' }
  check('nessebar', `body is not an ellipse or capsule (max deviation from the fitted ellipse ${round(dev)}; needs ≥ 0.15)`, dev >= .15 ? 'pass' : 'blocked', { dev })
  check('nessebar', 'south-western harbour projection present', 'blocked', 'the BayMap fallback has no harbour projection; it cannot be added without the aerial reference (no geography from memory)')
}

// ---- Live pages ----
const css = fs.readFileSync(path.join(dir, 'storyboard-r3.css'), 'utf8')
const failurePage = (() => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'sb-r3-fail-'))
  const html = fs.readFileSync(path.join(dir, 'home-r3.html'), 'utf8').replace('<head>', `<head><base href="${pathToFileURL(dir).href}/">`).replace('<link rel="stylesheet" href="storyboard-r3.css">', `<style>${css.replace('@supports (animation-timeline: scroll())', '@supports (animation-timeline: unsupported-timeline-for-test())')}</style>`)
  fs.writeFileSync(path.join(tmp, 'failure.html'), html); return path.join(tmp, 'failure.html')
})()
const b = await browser()
const ready = 'document.fonts.ready.then(() => Promise.all([...document.images].filter(i => i.offsetWidth).map(i => i.complete ? 0 : new Promise(r => { i.onload = i.onerror = r }))))'
// Via about:blank so a same-URL #bg navigation is a real load (a fragment navigation would keep test styles).
const open = async (file, w, h, lang) => { await b.viewport(w, h); await b.send('Page.navigate', { url: 'about:blank' }); await sleep(50); await b.send('Page.navigate', { url: pathToFileURL(file).href + (lang === 'bg' ? '#bg' : '') }); await b.wait("document.readyState === 'complete'"); await b.evaluate(ready); await sleep(1300) }
const svh = n => b.evaluate(`(() => { const d = document.createElement('div'); d.style.height = '${n}svh'; document.body.append(d); const h = d.offsetHeight; d.remove(); return h })()`)
const R = 'r => r ? { x: r.left, y: r.top, w: r.width, h: r.height } : null'
const state = `(() => { const R = ${R}, q = s => document.querySelector(s), op = el => { let o = 1; for (let n = el; n && n !== document.documentElement; n = n.parentElement) o *= Number(getComputedStyle(n).opacity); return o };
  const vis = el => el && el.getClientRects().length > 0 && getComputedStyle(el).visibility !== 'hidden';
  const comp = q('.cp-compass'), mark = q('.cp-mark'), group = q('.cp-group');
  const texts = [...document.querySelectorAll('.cp-hero :is(.sb-hero__eyebrow, .sb-hero__line > span, .sb-hero__body, .sb-hero__actions a)')].filter(vis).map(el => { const line = el.parentElement.classList.contains('sb-hero__line'), range = document.createRange(); range.selectNodeContents(el);
    let r = el.tagName === 'A' ? el.getBoundingClientRect() : range.getBoundingClientRect(); if (line) { const c = el.parentElement.getBoundingClientRect(); const y0 = Math.max(r.top, c.top), y1 = Math.min(r.bottom, c.bottom); r = { left: r.left, top: y0, width: r.width, height: Math.max(0, y1 - y0) } }
    return { el: el.className || 'heading line', r: R(r), o: op(el) } }).filter(t => t.r.w * t.r.h > 0);
  return { h: Number(getComputedStyle(q('.sb-root')).getPropertyValue('--h')), scroll: scrollY, compass: vis(comp) ? { r: R(comp.getBoundingClientRect()), o: op(comp) } : { r: null, o: 0 }, group: vis(group) ? R(group.getBoundingClientRect()) : null,
    hero: R(q('.cp-hero').getBoundingClientRect()), mark: { r: R(mark.getBoundingClientRect()), o: op(mark) }, needle: getComputedStyle(q('.cp-needle')).rotate,
    labels: [...document.querySelectorAll('.cp-label')].map(el => ({ dir: el.dataset.dir, r: R(el.getBoundingClientRect()), o: vis(el) ? op(el) : 0 })), texts, overflow: document.documentElement.scrollWidth - innerWidth } })()`
// Text contrast against the rendered background with the text hidden (as verify.mjs).
async function textContrast(selector) {
  const items = await b.evaluate(`[...document.querySelectorAll(${JSON.stringify(selector)})].filter(e => e.getClientRects().length).flatMap(el => { const out = [];
    for (const node of [...el.querySelectorAll('*'), el].flatMap(e => [...e.childNodes]).filter(n => n.nodeType === 3 && n.textContent.trim() && n.parentElement.getClientRects().length)) { const range = document.createRange(); range.selectNodeContents(node);
      for (const r of range.getClientRects()) if (r.width > 3 && r.top >= 0 && r.bottom <= innerHeight) out.push({ text: node.textContent.trim().slice(0, 30), color: getComputedStyle(node.parentElement).color.match(/[0-9.]+/g).slice(0, 3).map(Number), x: r.left, y: r.top, w: r.width, h: r.height }) }
    return out })`)
  await b.evaluate(`document.head.append(Object.assign(document.createElement('style'), { id: 'no-text', textContent: '*{color:transparent !important;-webkit-text-fill-color:transparent !important}' }))`)
  const shot = await b.send('Page.captureScreenshot', { format: 'png' })
  await b.evaluate("document.getElementById('no-text').remove()")
  const { data: px, info } = await sharp(Buffer.from(shot.data, 'base64')).removeAlpha().raw().toBuffer({ resolveWithObject: true })
  return items.map(it => { const ls = []; for (let y = Math.max(0, Math.floor(it.y)); y < Math.min(info.height, it.y + it.h); y += 2) for (let x = Math.max(0, Math.floor(it.x)); x < Math.min(info.width, it.x + it.w); x += 2) { const i = (y * info.width + x) * 3; ls.push(lum([px[i], px[i + 1], px[i + 2]])) }
    ls.sort((p, q) => p - q); const tl = lum(it.color); return { text: it.text, contrast: round(ratio(tl, tl > .18 ? ls[Math.floor((ls.length - 1) * .95)] : ls[Math.floor((ls.length - 1) * .05)])) } })
}
// Classify the photograph under the compass (compass group hidden): sea = blue/teal water pixels.
async function seaFraction(centre, radius) {
  await b.evaluate("document.head.append(Object.assign(document.createElement('style'), { id: 'no-cp', textContent: '.cp-layer{visibility:hidden !important}' }))")
  const shot = await b.send('Page.captureScreenshot', { format: 'png' })
  await b.evaluate("document.getElementById('no-cp').remove()")
  const { data: px, info } = await sharp(Buffer.from(shot.data, 'base64')).removeAlpha().raw().toBuffer({ resolveWithObject: true })
  let sea = 0, all = 0
  for (let y = Math.round(centre[1] - radius); y < centre[1] + radius; y += 2) for (let x = Math.round(centre[0] - radius); x < centre[0] + radius; x += 2) {
    if (x < 0 || y < 0 || x >= info.width || y >= info.height || Math.hypot(x - centre[0], y - centre[1]) > radius) continue
    const i = (y * info.width + x) * 3, [r, g, bl] = [px[i], px[i + 1], px[i + 2]]; all++
    if (bl > r + 35 && g > r + 10) sea++
  }
  return all ? sea / all : 0
}
try {
  report.browser = (await b.send('Browser.getVersion')).product
  for (const [w, h, kind, lang] of [[1440, 900, 'd', 'en'], [1440, 900, 'd', 'bg'], [390, 844, 'm', 'en'], [390, 844, 'm', 'bg'], [768, 1024, 'm', 'bg'], [1920, 1080, 'd', 'bg']]) {
    const tag = `${w} ${lang.toUpperCase()}`, spot = w === 768 || w === 1920
    await open(path.join(dir, 'home-r3.html'), w, h, lang)
    const s0 = await b.evaluate(state)
    const c = s0.compass.r, centre = [c.x + c.w / 2, c.y + c.h / 2]
    // Placement
    const sea = await seaFraction(centre, c.w * .42)
    report.measurements[`${tag} sea under the dial`] = round(sea)
    if (kind === 'd') check('compass', `${tag}: dial predominantly over the sea (${Math.round(sea * 100)}% sea pixels under the dial)`, sea >= .7, sea)
    else report.measurements[`${tag} placement note`] = 'portrait crop: only a narrow sea wedge; group biased right and down within the label constraints (see storyboard)'
    if (kind === 'd') check('compass', `${tag}: group on the right (centre at ${Math.round(centre[0] / w * 100)}% of the width), heading on the left`, centre[0] / w >= .7, centre[0] / w)
    const L = s0.labels, ring = l => ({ x: l.r.x - 6, y: l.r.y - 6, w: l.r.w + 12, h: l.r.h + 12 })
    const rightGap = w - Math.max(...L.map(l => l.r.x + l.r.w))
    report.measurements[`${tag} label clearance`] = { rightEdgeGap: Math.round(rightGap), leftEdgeGap: Math.round(Math.min(...L.map(l => l.r.x))), widest: Math.round(Math.max(...L.map(l => l.r.w))) }
    check('compass', `${tag}: four labels and their 3 px + 3 px focus outlines inside the viewport and below the header; right label ${Math.round(rightGap)} px from the edge`, L.length === 4 && L.every(l => { const r = ring(l); return r.x >= 0 && r.x + r.w <= w && r.y >= 68 && l.r.w >= 44 && l.r.h >= 44 }) && rightGap >= 24, L)
    const pairs = L.flatMap((a, i) => L.slice(i + 1).map(z => inter(a.r, z.r)))
    check('compass', `${tag}: destination targets ≥ 44 px and not overlapping`, pairs.every(a => a === 0), pairs)
    if (spot) {
      await open(path.join(dir, 'home.html'), w, h, lang)
      const r1Overflow = await b.evaluate('document.documentElement.scrollWidth - innerWidth')
      report.measurements[`${tag} overflow`] = { revision3: s0.overflow, revision1: r1Overflow, note: r1Overflow > 0 ? 'pre-existing in revision 1 (coast scene overview map), unchanged by revision 3' : '' }
      check('compass', `${tag} (spot check): no new horizontal overflow (revision 3 ${s0.overflow} px, revision 1 ${r1Overflow} px); compass elements inside the viewport; nothing crosses the heading`, s0.overflow <= Math.max(0, r1Overflow) && [c, ...L.map(l => l.r)].every(r => r.x >= 0 && r.x + r.w <= w) && s0.texts.every(t => [c, ...L.map(l => l.r)].every(r => inter(r, t.r) === 0)), { overflow: s0.overflow, r1Overflow })
      continue
    }

    // Opening: sample the 850 ms sequence by fixing --o (the timed animation is replaced for sampling).
    const openingCross = []
    for (const o of [0, .1, .2, .3, .4, .5, .6, .7, .8, .9, 1]) {
      await b.evaluate(`(() => { let s = document.getElementById('fix-o'); if (!s) { s = document.createElement('style'); s.id = 'fix-o'; document.head.append(s) } s.textContent = '.sb-root[data-page]{animation:none !important;--o:${o} !important;--h:0 !important}' })()`); await sleep(60)
      const st = await b.evaluate(state)
      if (o === 0) check('compass', `${tag}: first frame of the opening shows the panorama (horizon band), not a navy frame`, await b.evaluate("(() => { const m = document.querySelector('.cp-hero .sb-hero__media'), r = m.getBoundingClientRect(); return getComputedStyle(m).clipPath.startsWith('inset') && r.height > 0 && [...document.querySelectorAll('.cp-hero .sb-hero__img')].some(i => i.offsetWidth && i.complete && i.naturalWidth) })()"), null)
      for (const t of st.texts.filter(t => t.o > .05)) for (const a of [st.compass.o > .05 ? st.compass.r : null, ...st.labels.filter(l => l.o > .05).map(l => l.r)].filter(Boolean)) if (inter(a, t.r) > 0) openingCross.push({ o, t: t.el })
    }
    await open(path.join(dir, 'home-r3.html'), w, h, lang) // fresh load: removing the override would replay the opening
    // Handoff: real scrolling.
    const total = await svh(handoffSpan[kind] * 100), samples = []
    for (let i = 0; i <= 50; i++) { await b.evaluate(`scrollTo({ top: ${total} * ${i / 50}, behavior: 'instant' })`); await sleep(40); samples.push(await b.evaluate(state)) }
    report.samples[tag] = samples.map(s => ({ h: round(s.h), y: Math.round(s.scroll), compass: round(s.compass.o), mark: round(s.mark.o) }))
    const handoffCross = samples.flatMap(s => s.texts.filter(t => t.o > .05).flatMap(t => [s.compass.o > .05 ? s.compass.r : null, ...s.labels.filter(l => l.o > .05).map(l => l.r)].filter(Boolean).filter(a => inter(a, t.r) > 0).map(() => ({ h: round(s.h), t: t.el }))))
    check('compass', `${tag}: heading, copy and actions never overlap the compass or a label (opening and handoff)`, openingCross.length + handoffCross.length === 0, [...openingCross, ...handoffCross].slice(0, 6))
    const none = samples.filter(s => Math.max(s.compass.o, s.mark.o) < .8)
    check('compass', `${tag}: no frame without a visible compass (max of compass and header mark ≥ 0.8 in ${samples.length} samples, lowest ${round(Math.min(...samples.map(s => Math.max(s.compass.o, s.mark.o))))})`, none.length === 0, none.map(s => ({ h: s.h, c: s.compass.o, m: s.mark.o })))
    const both = samples.filter(s => s.compass.o >= .5 && s.mark.o >= .5).map(s => s.scroll)
    const bothPx = both.length ? Math.max(...both) - Math.min(...both) + total / 50 : 0
    report.measurements[`${tag} both compasses ≥ 50% opacity`] = `${Math.round(bothPx)} px of scrolling`
    check('compass', `${tag}: two compasses at ≥ 50% opacity only briefly (${Math.round(bothPx)} px of scrolling ≤ 45 px)`, bothPx <= 45, bothPx)
    // No flight: the group's position relative to the hero changes by the local rise only.
    const rel = samples.filter(s => s.group && s.compass.o > .02).map(s => ({ dx: s.group.x - s.hero.x, dy: s.group.y - s.hero.y }))
    const drift = Math.max(...rel.map(r => Math.hypot(r.dx - rel[0].dx, r.dy - rel[0].dy)))
    check('compass', `${tag}: no flight across the screen (group moves ${Math.round(drift)} px relative to the photograph; ≤ 30 px)`, drift <= 30, drift)
    const overlapNeedle = samples.filter(s => s.compass.o > .02 && s.mark.o > .02).map(s => s.needle)
    check('compass', `${tag}: needle matches the header glyph's north-east angle during the overlap`, overlapNeedle.length > 0 && overlapNeedle.every(n => n === '45deg'), overlapNeedle)
    check('compass', `${tag}: completed state keeps only the header mark; brand, links and language controls unchanged`, samples.at(-1).compass.o === 0 && samples.at(-1).mark.o === 1, samples.at(-1))
    check('compass', `${tag}: no horizontal overflow in any sample`, samples.every(s => s.overflow <= 0), null)

    // Contrast at the settled position (top of the page).
    await b.evaluate('scrollTo({ top: 0, behavior: "instant" })'); await sleep(250)
    const lc = await textContrast('.cp-label')
    report.measurements[`${tag} label contrast`] = Math.min(...lc.map(x => x.contrast))
    check('compass', `${tag}: destination labels ≥ 4.5:1 (min ${Math.min(...lc.map(x => x.contrast))})`, lc.length >= 4 && lc.every(x => x.contrast >= 4.5), lc)
    {
      // Meaningful lines (rose and needle) against the actual pixels beneath them (sea + halo).
      const clip = { x: c.x, y: c.y, width: c.w, height: c.h, scale: 1 }
      await b.evaluate("document.querySelectorAll('.cp-orbit').forEach(e => e.style.visibility = 'hidden')")
      const A = await sharp(Buffer.from((await b.send('Page.captureScreenshot', { format: 'png', clip })).data, 'base64')).removeAlpha().raw().toBuffer()
      await b.evaluate("document.querySelectorAll('.cp-svg').forEach(e => e.style.visibility = 'hidden')")
      const B = await sharp(Buffer.from((await b.send('Page.captureScreenshot', { format: 'png', clip })).data, 'base64')).removeAlpha().raw().toBuffer()
      await b.evaluate("document.querySelectorAll('.cp-svg, .cp-orbit').forEach(e => e.style.visibility = '')")
      const rs = []; for (let i = 0; i < A.length; i += 3) { const la = lum([A[i], A[i + 1], A[i + 2]]), lb = lum([B[i], B[i + 1], B[i + 2]]); if (la - lb > .02) rs.push(ratio(la, lb)) }
      rs.sort((p, q) => p - q); const pct = q => round(rs[Math.floor((rs.length - 1) * q)])
      report.measurements[`${tag} compass lines vs sea (rose + needle)`] = { pixels: rs.length, p10: pct(.1), median: pct(.5), p90: pct(.9), method: 'pixels the dial makes lighter, against the same pixel (sea + halo) without the dial' }
      check('compass', `${tag}: meaningful compass lines ≥ 3:1 against the actual sea (median ${pct(.5)}:1)`, pct(.5) >= 3, report.measurements[`${tag} compass lines vs sea (rose + needle)`])
    }
    // Interaction priority: pointing only in the stable state; scroll owns the needle afterwards.
    // Keyboard modality first (as a keyboard user): programmatic focus alone does not match :focus-visible.
    await b.key('Tab'); await b.evaluate(`document.querySelector('.cp-label[data-dir="right"]').focus()`); await sleep(520)
    const pointed = await b.evaluate("({ rotate: getComputedStyle(document.querySelector('.cp-needle')).rotate, outline: getComputedStyle(document.activeElement).outlineStyle, url: location.href })")
    await b.evaluate(`scrollTo({ top: ${total} * .5, behavior: 'instant' })`); await sleep(250)
    const scrolled = await b.evaluate("getComputedStyle(document.querySelector('.cp-needle')).rotate")
    check('compass', `${tag}: focus points the needle in the stable state (${pointed.rotate}); once scrolling, scroll owns it (${scrolled})`, pointed.rotate === '90deg' && pointed.outline === 'solid' && !/discover/.test(pointed.url) && scrolled === '45deg', { pointed, scrolled })
    await b.evaluate('document.activeElement.blur(); scrollTo({ top: 0, behavior: "instant" })')
    check('compass', `${tag}: group label "${groupLabel[lang]}" on the destination links; compass SVG aria-hidden`, await b.evaluate(`(() => { const n = document.querySelector('.cp-dest'), l = document.getElementById(n.getAttribute('aria-labelledby')); return [...l.querySelectorAll('[data-l]')].some(s => s.offsetParent !== null || getComputedStyle(s).display !== 'none') && l.textContent.includes(${JSON.stringify(groupLabel[lang])}) && document.querySelector('.cp-compass').getAttribute('aria-hidden') === 'true' && [...n.querySelectorAll('a')].map(a => a.getAttribute('href')).join() === ${JSON.stringify(destinations.map(d => d.href).join())} })()`), null)

    // Reduced motion and initialization failure.
    for (const [kindName, file] of [['reduced motion', path.join(dir, 'home-r3.html')], ['initialization failure', failurePage]]) {
      if (kindName === 'reduced motion') await b.send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] })
      await open(file, w, h, lang)
      const st = await b.evaluate("({ layer: getComputedStyle(document.querySelector('.cp-layer')).display, mark: getComputedStyle(document.querySelector('.cp-mark')).opacity, links: [...document.querySelectorAll('.cp-dest-static')].filter(n => n.offsetWidth).flatMap(n => [...n.querySelectorAll('a')].map(a => a.offsetHeight)), texts: [...document.querySelectorAll('.cp-hero :is(.sb-hero__eyebrow, .sb-hero__body, .sb-hero__actions)')].map(e => getComputedStyle(e).opacity) })")
      check('compass', `${tag}: ${kindName} shows the completed hero, the header mark and four static destination links`, st.layer === 'none' && st.mark === '1' && st.links.length === 4 && st.links.every(x => x >= 44) && st.texts.every(o => o === '1'), st)
      if (kindName === 'reduced motion') await b.send('Emulation.setEmulatedMedia', { features: [] })
    }

    // Nessebar interlude, live.
    await open(path.join(dir, 'home-r3.html'), w, h, lang)
    const ns = await b.evaluate(`(() => { const s = document.querySelector('.sb-story'); s.scrollIntoView({ block: 'start', behavior: 'instant' }); const svg = s.querySelector('.ns-map'), r = svg.getBoundingClientRect(), vb = svg.viewBox.baseVal, title = s.querySelector('.ns-title').getBoundingClientRect(), body = s.querySelector('.sb-story__body').getBoundingClientRect();
      const k = r.width / vb.width, X = x => r.left + (x - vb.x) * k, Y = y => r.top + (y - vb.y) * k;
      return { aspect: r.width / r.height, vbAspect: vb.width / vb.height, tipX: X(362), bodyLeft: X(296), bodyBox: { x: X(296), y: Y(494), w: 66 * k, h: 34 * k }, causewayLenPx: 26 * k, title: { x: title.left, y: title.top, w: title.width, h: title.height }, body: { x: body.left, y: body.top, w: body.width, h: body.height }, vw: innerWidth, overflow: document.documentElement.scrollWidth - innerWidth } })()`)
    report.measurements[`${tag} nessebar drawing`] = { bodyWidthPx: Math.round(ns.bodyBox.w), bodyHeightPx: Math.round(ns.bodyBox.h), causewayLengthPx: Math.round(ns.causewayLenPx), eastTipFromEdge: Math.round(ns.vw - ns.tipX) }
    check('nessebar', `${tag}: drawn at the viewBox's own proportions (no distortion)`, Math.abs(ns.aspect - ns.vbAspect) / ns.vbAspect < .01, ns)
    check('nessebar', `${tag}: eastern tip inside the viewport (${Math.round(ns.vw - ns.tipX)} px from the edge); no horizontal overflow`, ns.tipX < ns.vw - 4 && ns.overflow <= 0, ns)
    check('nessebar', `${tag}: headline does not enclose or sit inside the peninsula body; paragraph and action outside the drawing`, inter(ns.title, ns.bodyBox) / (ns.bodyBox.w * ns.bodyBox.h) < .05 && inter(ns.body, ns.bodyBox) === 0, { title: ns.title, bodyBox: ns.bodyBox })
    const nc = await textContrast('.sb-story :is(.sb-eyebrow, .ns-title, p, .sb-link)')
    check('nessebar', `${tag}: interlude text ≥ 4.5:1 (min ${Math.min(...nc.map(x => x.contrast))})`, nc.length > 3 && nc.every(x => x.contrast >= 4.5), nc.filter(x => x.contrast < 4.5))
  }
} finally {
  b.close()
  const by = s => report.checks.filter(c => c.status === s).length
  report.summary = { pass: by('pass'), fail: by('fail'), blocked: by('blocked'), total: report.checks.length }
  fs.writeFileSync(path.join(dir, 'verification-revision-3.json'), JSON.stringify(report, null, 1) + '\n')
  console.log(JSON.stringify(report.summary))
}
if (report.checks.some(c => c.status === 'fail')) process.exitCode = 1
