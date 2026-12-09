// Discover Beaches / Places / Evening: record inventory, settled full views and compact details.
// `node docs/creative-pass/capture-discover-views.mjs <before|after> [baseUrl]`
// Writes docs/creative-pass/discover-views/<phase>-*.jpg and <phase>-inventory.json. Full views are the
// settled (reduced-motion) state from the view controls to the end of the field, fixed chrome hidden.
import fs from 'node:fs'
import path from 'node:path'
import sharp from 'sharp'
import { browser, sleep } from './browser.mjs'

const phase = process.argv[2]
if (!['before', 'after'].includes(phase)) throw new Error('Expected before or after')
const base = process.argv[3] ?? 'http://127.0.0.1:4173'
const dir = path.join(process.cwd(), 'docs/creative-pass/discover-views')
fs.mkdirSync(dir, { recursive: true })
const b = await browser()
const views = ['beaches', 'places', 'night']
const areas = ['all', 'sunny-beach', 'nessebar', 'sveti-vlas', 'elenite']
const hideChrome = `document.activeElement?.blur(); document.querySelectorAll('.coast-nav, .skip-link, .back-to-top').forEach(e => e.style.setProperty('visibility', 'hidden', 'important'))`
const loadAll = async () => {
  const total = await b.evaluate('document.documentElement.scrollHeight')
  for (let y = 0; y < total; y += 400) { await b.evaluate(`scrollTo({ top: ${y}, behavior: 'instant' })`); await sleep(40) }
  await b.wait(`[...document.querySelectorAll('.discover-results .media-slot img')].every(i => i.complete)`)
  await b.evaluate(`scrollTo({ top: 0, behavior: 'instant' })`)
  await sleep(200)
}
const inventory = { phase, base, records: {}, counts: {} }
try {
  await b.send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] })
  // Inventory at 1440 DPR 2 (EN): what each record shows and how dense its photograph is.
  await b.send('Emulation.setDeviceMetricsOverride', { width: 1440, height: 900, deviceScaleFactor: 2, mobile: false })
  for (const view of views) {
    await b.nav(base + `/discover?view=${view}`)
    await b.lang('en')
    await loadAll()
    inventory.records[view] = await b.evaluate(`Promise.all([...document.querySelectorAll('.discover-results .discover-result')].map(async card => {
      const img = card.querySelector('.media-slot img'), r = card.querySelector('.media-slot').getBoundingClientRect()
      let natural = null, density = null
      if (img?.currentSrc) { const p = new Image(); p.src = img.currentSrc; await p.decode(); natural = [p.naturalWidth, p.naturalHeight]; density = +(1 / (Math.max(r.width / p.naturalWidth, r.height / p.naturalHeight) * devicePixelRatio)).toFixed(2) }
      return { id: card.id.replace('guide-trigger-', ''), title: card.querySelector('.discover-result__title').textContent, label: card.querySelector('.discover-result__label')?.textContent ?? null,
        summaryChars: card.querySelector('.discover-result__summary').textContent.length, kind: card.querySelector('.media-slot').dataset.kind ?? null, illustrativeLabel: !!card.querySelector('.media-slot__kind'),
        frame: [Math.round(r.width), Math.round(r.height)], src: img?.currentSrc.split('/').at(-1) ?? null, natural, sourcePerPhysicalDpr2: density }
    }))`)
    inventory.counts[view] = {}
    for (const area of areas) {
      await b.nav(base + `/discover?view=${view}` + (area === 'all' ? '' : `&area=${area}`))
      inventory.counts[view][area] = await b.evaluate(`document.querySelectorAll('.discover-results .discover-result').length`)
    }
  }
  // Settled full views: EN 1440 (half scale) and BG 390; Areas included as the unchanged benchmark.
  for (const [lang, width, height] of [['en', 1440, 900], ['bg', 390, 844]]) {
    await b.send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: width < 768 })
    for (const view of [...views, 'areas']) {
      await b.nav(base + `/discover?view=${view}`)
      await b.lang(lang)
      await loadAll()
      await b.evaluate(hideChrome)
      const clip = await b.evaluate(`(() => { const s = document.querySelector('.discover-switch').getBoundingClientRect(), f = document.querySelector('.discover-field').getBoundingClientRect(); return { y: s.top + scrollY, height: f.bottom - s.top } })()`)
      const shot = await b.send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: true, clip: { x: 0, y: clip.y, width, height: clip.height, scale: 1 } })
      await sharp(Buffer.from(shot.data, 'base64')).resize({ width: width === 1440 ? 720 : 390 }).jpeg({ quality: 78, mozjpeg: true }).toFile(path.join(dir, `${phase}-view-${view}-${lang}-${width}.jpg`))
    }
    // Compact details: the lead beach, a place and an evening record (settled).
    for (const id of ['beach-central', 'place-nessebar', 'night-clubs']) {
      const view = id.startsWith('beach') ? 'beaches' : id.startsWith('place') ? 'places' : 'night'
      await b.nav(base + `/discover?view=${view}&detail=${id}`)
      await b.lang(lang)
      await b.wait(`!!document.querySelector('dialog[open] .discover-dialog__media img')?.complete || !document.querySelector('dialog[open] .discover-dialog__media img')`)
      await sleep(500)
      const shot = await b.send('Page.captureScreenshot', { format: 'png' })
      await sharp(Buffer.from(shot.data, 'base64')).jpeg({ quality: 80, mozjpeg: true }).toFile(path.join(dir, `${phase}-detail-${id}-${lang}-${width}.jpg`))
    }
  }
  fs.writeFileSync(path.join(dir, `${phase}-inventory.json`), JSON.stringify(inventory, null, 2) + '\n')
  for (const view of views) {
    console.log(view, JSON.stringify(inventory.counts[view]))
    for (const r of inventory.records[view]) console.log('  ', r.id.padEnd(26), (r.kind ?? '-').padEnd(12), r.illustrativeLabel ? 'label' : '     ', r.frame.join('x').padEnd(9), (r.src ?? '-').padEnd(52), r.natural?.join('x') ?? '-', 'spp', r.sourcePerPhysicalDpr2, 'chars', r.summaryChars)
  }
} finally { b.close() }
