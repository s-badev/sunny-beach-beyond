// Measures the rendered Areas photographs and the four large area details: bounds, currentSrc,
// natural size, crop and source pixels per physical pixel, at 390 and 1440 CSS px, DPR 1 and 2.
// Run against a production preview: `node docs/creative-pass/measure-discover-areas.mjs <before|after> [baseUrl]`
import fs from 'node:fs'
import path from 'node:path'
import sharp from 'sharp'
import { browser, sleep } from './browser.mjs'

const phase = process.argv[2]
if (!['before', 'after'].includes(phase)) throw new Error('Expected before or after')
const base = process.argv[3] ?? 'http://127.0.0.1:4173'
const dir = path.join(process.cwd(), 'docs/creative-pass/discover-areas')
fs.mkdirSync(dir, { recursive: true })
const areas = ['sunny-beach', 'nessebar', 'sveti-vlas', 'elenite']
const b = await browser()

// One photograph: its frame, the chosen variant and what part of the source the frame shows.
// naturalWidth of a srcset image is density-corrected, so the file's own size is probed separately.
const measure = selector => `Promise.all([...document.querySelectorAll(${JSON.stringify(selector)})].map(async image => {
  const frame = image.getBoundingClientRect()
  const style = getComputedStyle(image)
  const probe = new Image(); probe.src = image.currentSrc; await probe.decode()
  const nw = probe.naturalWidth, nh = probe.naturalHeight, dpr = devicePixelRatio
  const fit = style.objectFit
  const scale = fit === 'cover' ? Math.max(frame.width / nw, frame.height / nh) : fit === 'contain' ? Math.min(frame.width / nw, frame.height / nh) : frame.width / nw
  const shownW = Math.min(nw, frame.width / scale), shownH = Math.min(nh, frame.height / scale)
  const transform = new DOMMatrixReadOnly(style.transform)
  return {
    slot: image.closest('.media-slot')?.dataset.slotId,
    frame: { x: Math.round(frame.x), y: Math.round(frame.y), width: Math.round(frame.width), height: Math.round(frame.height) },
    frameRatio: +(frame.width / frame.height).toFixed(3),
    currentSrc: image.currentSrc.split('/').at(-1), natural: [nw, nh], naturalRatio: +(nw / nh).toFixed(3),
    objectFit: fit, objectPosition: style.objectPosition, transformScale: +transform.a.toFixed(3),
    // Uniform scale on both axes means no geometric stretch; the crop says how much is discarded.
    scaleX: +(frame.width / shownW).toFixed(3), scaleY: +(frame.height / shownH).toFixed(3),
    visibleSource: { width: Math.round(shownW), height: Math.round(shownH), widthShare: +(shownW / nw).toFixed(2), heightShare: +(shownH / nh).toFixed(2) },
    sourcePerPhysical: +(1 / (scale * transform.a * dpr)).toFixed(2), dpr,
  }
}))`

const rows = []
try {
  for (const dpr of [1, 2]) for (const width of [390, 1440]) {
    const height = width < 768 ? 844 : 900
    await b.send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: dpr, mobile: width < 768 })
    await b.nav(base + '/discover?view=areas')
    await b.lang('en')
    // Load every area photograph: scroll through the chapters.
    for (let y = 0; y < 9000; y += 500) { await b.evaluate(`scrollTo(0, ${y})`); await sleep(60) }
    await b.wait(`[...document.querySelectorAll('.discover-results .media-slot img')].every(i => i.complete && i.naturalWidth)`)
    await b.evaluate('scrollTo(0, 0)')
    await sleep(200)
    const list = await b.evaluate(measure('.discover-results .media-slot img'))
    rows.push({ where: 'areas', width, dpr, photos: list })
    for (const area of areas) {
      await b.nav(base + `/discover?view=areas&detail=area-${area}`)
      await b.wait(`document.querySelector('.discover-dialog[open] .discover-dialog__media img')?.complete`)
      await sleep(500)
      const [detail] = await b.evaluate(measure('.discover-dialog[open] .discover-dialog__media img'))
      const panel = await b.evaluate(`(() => { const r = document.querySelector('.discover-dialog__panel').getBoundingClientRect(); return { width: Math.round(r.width), height: Math.round(r.height) } })()`)
      rows.push({ where: 'detail', area, width, dpr, panel, photo: detail })
      if (dpr === 2 && (width === 1440 ? true : area === 'nessebar')) {
        const shot = await b.send('Page.captureScreenshot', { format: 'png' })
        await sharp(Buffer.from(shot.data, 'base64')).resize({ width: width === 1440 ? 1440 : 390 }).jpeg({ quality: 82, mozjpeg: true }).toFile(path.join(dir, `${phase}-detail-${area}-en-${width}.jpg`))
      }
    }
  }
  fs.writeFileSync(path.join(dir, `measure-${phase}.json`), JSON.stringify({ phase, base, date: '2026-10-06', profile: 'Chrome headless, EN, 390×844 mobile / 1440×900, DPR 1 and 2', rows }, null, 2) + '\n')
  for (const row of rows) {
    if (row.where === 'areas') for (const p of row.photos) console.log(`areas  ${row.width}@${row.dpr}  ${p.slot.padEnd(18)} ${p.frame.width}×${p.frame.height} ${p.currentSrc.padEnd(34)} ${p.natural.join('×')} show ${p.visibleSource.widthShare}w/${p.visibleSource.heightShare}h  spp ${p.sourcePerPhysical}`)
    else console.log(`detail ${row.width}@${row.dpr}  ${row.area.padEnd(18)} ${row.photo.frame.width}×${row.photo.frame.height} ${row.photo.currentSrc.padEnd(34)} ${row.photo.natural.join('×')} show ${row.photo.visibleSource.widthShare}w/${row.photo.visibleSource.heightShare}h  sx ${row.photo.scaleX} sy ${row.photo.scaleY}  spp ${row.photo.sourcePerPhysical}`)
  }
} finally { b.close() }
