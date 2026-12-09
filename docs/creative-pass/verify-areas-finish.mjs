// Finishing pass for the Discover Areas: Nessebar detail density, Sveti Vlas edges, Elenite presence.
// Settled (reduced-motion) production-preview frames at DPR 2. For each photograph: bounds, currentSrc,
// natural size, crop and source px per physical px; for the chapter photographs, what bounds each side
// (mask, image box, parent clip, viewport) and how hard each visible side is: the mean RGB jump between
// pixels 3 CSS px inside and outside the boundary, with the chapter text hidden.
// `node docs/creative-pass/verify-areas-finish.mjs <before|after> [baseUrl]`
import fs from 'node:fs'
import path from 'node:path'
import sharp from 'sharp'
import { browser, sleep } from './browser.mjs'

const phase = process.argv[2]
if (!['before', 'after'].includes(phase)) throw new Error('Expected before or after')
const base = process.argv[3] ?? 'http://127.0.0.1:4173'
const dir = path.join(process.cwd(), 'docs/creative-pass/discover-areas-finish')
fs.mkdirSync(dir, { recursive: true })
const b = await browser()
const rows = []
const size = (width, height, dpr = 2) => b.send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: dpr, mobile: width < 768 })
const settle = async () => {
  const total = await b.evaluate('document.documentElement.scrollHeight')
  for (let y = 0; y < total; y += 400) { await b.evaluate(`scrollTo({ top: ${y}, behavior: 'instant' })`); await sleep(40) }
  await b.wait(`[...document.querySelectorAll('.discover-results .media-slot img')].every(i => i.complete && i.naturalWidth)`)
}
const photo = selector => b.evaluate(`(async () => { const i = document.querySelector(${JSON.stringify(selector)}); const r = i.getBoundingClientRect(); const p = new Image(); p.src = i.currentSrc; await p.decode()
  const scale = Math.max(r.width / p.naturalWidth, r.height / p.naturalHeight)
  return { bounds: [+r.x.toFixed(1), +r.y.toFixed(1), +r.width.toFixed(1), +r.height.toFixed(1)], currentSrc: i.currentSrc.split('/').at(-1), natural: [p.naturalWidth, p.naturalHeight], fit: getComputedStyle(i).objectFit,
    visibleShare: [+(Math.min(1, r.width / scale / p.naturalWidth)).toFixed(2), +(Math.min(1, r.height / scale / p.naturalHeight)).toFixed(2)],
    sourcePerPhysical: +(1 / (scale * devicePixelRatio)).toFixed(3), devicePixelOrigin: [+(r.x * devicePixelRatio % 1).toFixed(2), +(r.y * devicePixelRatio % 1).toFixed(2)] } })()`)

// What bounds the chapter photograph: its mask layers, any clipping ancestor, the chapter and viewport.
const anatomy = area => b.evaluate(`(() => {
  const card = document.querySelector('#guide-trigger-area-${area}'), slot = card.querySelector('.media-slot'), wrap = card.querySelector('.discover-result__media')
  const s = getComputedStyle(slot), r = slot.getBoundingClientRect(), c = card.getBoundingClientRect(), w = document.documentElement.clientWidth
  const clips = []; for (let e = slot.parentElement; e && !e.matches('.discover-field'); e = e.parentElement) { const st = getComputedStyle(e); if (st.overflow !== 'visible' || st.clipPath !== 'none') clips.push({ el: e.className, overflow: st.overflow, clipPath: st.clipPath }) }
  const field = document.querySelector('.discover-field'), container = card.closest('.coast-container').getBoundingClientRect()
  return { slot: [r.left, r.top, r.right, r.bottom].map(v => +v.toFixed(1)), chapter: [c.top, c.bottom].map(v => +v.toFixed(1)), container: [container.left, container.right].map(v => +v.toFixed(1)), viewport: w,
    maskLayers: s.maskPosition.split(',').map(v => v.trim()), maskImage: s.maskImage.slice(0, 160), wrapperClip: getComputedStyle(wrap).clipPath, clippingAncestors: clips, fieldOverflowX: getComputedStyle(field).overflowX,
    rightAtViewport: r.right >= w - .5, leftAtViewport: r.left <= .5 }
})()`)

async function edges(area) {
  await b.evaluate(`document.querySelectorAll('#guide-trigger-area-${area} .discover-result__body > *, #guide-trigger-area-${area} .discover-result__body').forEach(e => e.style.visibility = 'hidden')`)
  await sleep(80)
  const a = await anatomy(area)
  const shot = await b.send('Page.captureScreenshot', { format: 'png' })
  await b.evaluate(`document.querySelectorAll('#guide-trigger-area-${area} [style*="visibility"]').forEach(e => e.style.removeProperty('visibility'))`)
  const { data, info } = await sharp(Buffer.from(shot.data, 'base64')).removeAlpha().raw().toBuffer({ resolveWithObject: true })
  const k = info.width / await b.evaluate('innerWidth'), h = await b.evaluate('innerHeight')
  const px = (x, y) => { const X = Math.floor(x * k), Y = Math.floor(y * k); if (X < 0 || Y < 0 || X >= info.width || Y >= info.height) return null; const i = (Y * info.width + X) * 3; return [data[i], data[i + 1], data[i + 2]] }
  const [left, top, right, bottom] = a.slot
  const jump = (points) => { const d = points.map(([inside, outside]) => { const p = px(...inside), q = px(...outside); return p && q ? Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]) : null }).filter(v => v !== null); return d.length ? +(d.reduce((s, v) => s + v, 0) / d.length).toFixed(1) : null }
  const along = (from, to) => Array.from({ length: 40 }, (_, i) => from + (to - from) * (.1 + .8 * i / 39))
  const vTop = Math.max(top, 0), vBottom = Math.min(bottom, h)
  const result = {
    left: a.leftAtViewport ? 'bleeds past viewport' : jump(along(vTop, vBottom).map(y => [[left + 3, y], [left - 3, y]])),
    right: a.rightAtViewport ? 'bleeds past viewport' : jump(along(vTop, vBottom).map(y => [[right - 3, y], [right + 3, y]])),
    top: top < 0 ? 'offscreen' : jump(along(left, right).map(x => [[x, top + 3], [x, top - 3]])),
    bottom: bottom > h ? 'offscreen' : jump(along(left, right).map(x => [[x, bottom - 3], [x, bottom + 3]])),
  }
  return { anatomy: a, edgeJump: result }
}

try {
  await b.send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] })
  for (const [lang, width, height] of [['bg', 390, 844], ['en', 390, 844], ['bg', 1440, 900], ['en', 1440, 900], ['en', 768, 1024], ['bg', 1920, 1080]]) {
    await size(width, height)
    await b.nav(base + '/discover?view=areas')
    await b.lang(lang)
    await settle()
    // Beyond-viewport captures repaint fixed chrome mid-frame: hide the header, skip link and back-to-top.
    await b.evaluate(`document.activeElement?.blur(); document.querySelectorAll('.coast-nav, .skip-link, .back-to-top, [class*="back-to-top"]').forEach(e => e.style.setProperty('visibility', 'hidden', 'important'))`)
    for (const area of ['sveti-vlas', 'elenite']) {
      await b.evaluate(`document.querySelector('#guide-trigger-area-${area} .media-slot').scrollIntoView({ block: 'center', behavior: 'instant' })`)
      await sleep(250)
      const row = { lang, width, area, where: 'chapter', photo: await photo(`#guide-trigger-area-${area} .media-slot img`), ...await edges(area) }
      rows.push(row)
      // Comparable chapter frames (whole chapter, DPR 1 scale), EN 1440 / BG 390 / EN 768 / BG 1920.
      if ((lang === 'en' && width !== 390) || (lang === 'bg' && width !== 1440)) {
        const c = await b.evaluate(`(() => { const r = document.querySelector('#guide-trigger-area-${area}').getBoundingClientRect(); return { y: r.top + scrollY, height: r.height } })()`)
        const shot = await b.send('Page.captureScreenshot', { format: 'jpeg', quality: 82, captureBeyondViewport: true, clip: { x: 0, y: c.y, width, height: c.height, scale: .5 } })
        fs.writeFileSync(path.join(dir, `${phase}-${area}-${lang}-${width}.jpg`), Buffer.from(shot.data, 'base64'))
      }
    }
    // The Sveti Vlas -> Elenite handover: from the Sveti Vlas photo to the Elenite photo.
    if (width !== 1440 || lang === 'en') {
      const span = await b.evaluate(`(() => { const a = document.querySelector('#guide-trigger-area-sveti-vlas .media-slot').getBoundingClientRect(), z = document.querySelector('#guide-trigger-area-elenite .media-slot').getBoundingClientRect(); return { y: a.top + scrollY - 40, height: z.bottom - a.top + 80 } })()`)
      const shot = await b.send('Page.captureScreenshot', { format: 'jpeg', quality: 80, captureBeyondViewport: true, clip: { x: 0, y: span.y, width, height: span.height, scale: width >= 1440 ? .4 : .5 } })
      fs.writeFileSync(path.join(dir, `${phase}-handover-vlas-elenite-${lang}-${width}.jpg`), Buffer.from(shot.data, 'base64'))
    }
    // Nessebar detail, settled.
    await b.nav(base + '/discover?view=areas&detail=area-nessebar')
    await b.wait(`document.querySelector('.discover-dialog[open] .discover-dialog__media img')?.complete === true`)
    await sleep(300)
    const detail = await photo('.discover-dialog[open] .discover-dialog__media img')
    const layers = await b.evaluate(`(() => { const out = []; for (let e = document.querySelector('.discover-dialog__media img'); e && e.tagName !== 'DIALOG'; e = e.parentElement) { const s = getComputedStyle(e); if (s.transform !== 'none' || s.filter !== 'none' || s.willChange !== 'auto' || s.opacity !== '1') out.push({ el: e.className || e.tagName, transform: s.transform, filter: s.filter, willChange: s.willChange, opacity: s.opacity }) } return { layers: out, sizes: document.querySelector('.discover-dialog__media img').sizes, animations: document.getAnimations().map(a => a.id || a.animationName) } })()`)
    rows.push({ lang, width, area: 'nessebar', where: 'detail', photo: detail, rendering: layers })
    if (lang === 'en' && width === 1440) {
      const shot = await b.send('Page.captureScreenshot', { format: 'png' })
      await sharp(Buffer.from(shot.data, 'base64')).jpeg({ quality: 88, mozjpeg: true }).toFile(path.join(dir, `${phase}-nessebar-detail-en-1440-dpr2.jpg`))
      const [x, y, w, hh] = detail.bounds
      const crop = await b.send('Page.captureScreenshot', { format: 'png', clip: { x, y, width: w, height: hh, scale: 1 } })
      fs.writeFileSync(path.join(dir, `${phase}-nessebar-detail-photo-en-1440-dpr2.png`), Buffer.from(crop.data, 'base64'))
    }
  }
  fs.writeFileSync(path.join(dir, `${phase}.json`), JSON.stringify({ phase, base, date: '2026-10-06', profile: 'Chrome headless, production preview, DPR 2, settled (reduced motion), no throttling', rows }, null, 2) + '\n')
  for (const r of rows) console.log(`${r.lang}/${r.width} ${r.area.padEnd(10)} ${r.where.padEnd(7)} ${r.photo.bounds.join(',').padEnd(28)} ${r.photo.currentSrc.padEnd(34)} ${r.photo.natural.join('x')} show ${r.photo.visibleShare.join('/')} spp ${r.photo.sourcePerPhysical}` + (r.edgeJump ? `  edges L ${r.edgeJump.left} R ${r.edgeJump.right} T ${r.edgeJump.top} B ${r.edgeJump.bottom} masks ${r.anatomy.maskLayers.length} clips ${r.anatomy.clippingAncestors.length}` : `  layers ${JSON.stringify(r.rendering.layers)}`))
} finally { b.close() }
