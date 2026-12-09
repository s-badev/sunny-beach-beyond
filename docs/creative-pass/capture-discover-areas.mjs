// Captures the complete Areas sequence (the field below the view controls) at 1440 EN and 390 BG,
// plus scroll frames across the chapter handovers.
// `node docs/creative-pass/capture-discover-areas.mjs <before|after> [baseUrl]`
import fs from 'node:fs'
import path from 'node:path'
import sharp from 'sharp'
import { browser, sleep } from './browser.mjs'

const phase = process.argv[2]
if (!['before', 'after'].includes(phase)) throw new Error('Expected before or after')
const base = process.argv[3] ?? 'http://127.0.0.1:4173'
const dir = path.join(process.cwd(), 'docs/creative-pass/discover-areas')
fs.mkdirSync(dir, { recursive: true })
const b = await browser()
try {
  for (const [lang, width, height] of [['en', 1440, 900], ['bg', 390, 844]]) {
    await b.send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: width < 768 })
    await b.nav(base + '/discover?view=areas')
    await b.lang(lang)
    const total = await b.evaluate('document.documentElement.scrollHeight')
    for (let y = 0; y < total; y += 400) { await b.evaluate(`scrollTo(0, ${y})`); await sleep(50) }
    await b.wait(`[...document.querySelectorAll('.discover-results .media-slot img')].every(i => i.complete && i.naturalWidth)`)
    await sleep(400)
    // Scroll frames: each chapter as it arrives (top at 70% of the viewport) and settled (top at 15%).
    const tops = await b.evaluate(`[...document.querySelectorAll('.discover-results .discover-result')].map(e => e.getBoundingClientRect().top + scrollY)`)
    const frames = []
    for (const [index, top] of tops.entries()) for (const at of [.7, .15]) {
      await b.evaluate(`scrollTo(0, ${Math.max(0, top - height * at)})`)
      await sleep(700)
      const shot = await b.send('Page.captureScreenshot', { format: 'png' })
      frames.push({ index, at, buffer: Buffer.from(shot.data, 'base64') })
    }
    // Whole sequence, from the view controls to the end of the field, without the fixed header. The
    // chapters' arrival depends on scroll position, so the static sheet shows the settled state
    // (reduced motion); the frames above show the handover in motion.
    await b.send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] })
    await b.evaluate(`scrollTo(0, 0); document.querySelector('.coast-nav')?.style.setProperty('visibility', 'hidden')`)
    await sleep(500)
    const field = await b.evaluate(`(() => { const s = document.querySelector('.discover-switch').getBoundingClientRect(), f = document.querySelector('.discover-field').getBoundingClientRect(); return { y: s.top + scrollY, height: f.bottom - s.top } })()`)
    const metrics = await b.send('Page.getLayoutMetrics')
    const shot = await b.send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: true, clip: { x: 0, y: field.y, width: metrics.cssContentSize.width, height: field.height, scale: 1 } })
    const whole = sharp(Buffer.from(shot.data, 'base64'))
    const scale = width === 1440 ? .5 : 1
    await whole.resize({ width: Math.round(width * scale) }).jpeg({ quality: 78, mozjpeg: true }).toFile(path.join(dir, `${phase}-sequence-${lang}-${width}.jpg`))
    // Handover frames as one sheet: arriving | settled per chapter.
    const w = Math.round(width * (width === 1440 ? .4 : .6)), h = Math.round(height * (width === 1440 ? .4 : .6))
    const tiles = await Promise.all(frames.map(f => sharp(f.buffer).resize(w, h).toBuffer()))
    const cols = width === 1440 ? 2 : 4
    const rows = Math.ceil(tiles.length / cols)
    await sharp({ create: { width: cols * w + (cols - 1) * 8, height: rows * h + (rows - 1) * 8, channels: 3, background: '#666' } })
      .composite(tiles.map((input, i) => ({ input, left: (i % cols) * (w + 8), top: Math.floor(i / cols) * (h + 8) })))
      .jpeg({ quality: 78, mozjpeg: true }).toFile(path.join(dir, `${phase}-handovers-${lang}-${width}.jpg`))
    await b.evaluate(`document.querySelector('.coast-nav')?.style.removeProperty('visibility')`)
    await b.send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'no-preference' }] })
  }
  // Spot checks (after only): 768 and 1920 sequences, a BG desktop detail and a BG mobile twilight detail.
  if (phase === 'after') {
    await b.send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] })
    for (const [lang, width] of [['en', 768], ['bg', 1920]]) {
      await b.send('Emulation.setDeviceMetricsOverride', { width, height: 900, deviceScaleFactor: 1, mobile: false })
      await b.nav(base + '/discover?view=areas')
      await b.lang(lang)
      const total = await b.evaluate('document.documentElement.scrollHeight')
      for (let y = 0; y < total; y += 400) { await b.evaluate(`scrollTo({ top: ${y}, behavior: 'instant' })`); await sleep(50) }
      await b.wait(`[...document.querySelectorAll('.discover-results .media-slot img')].every(i => i.complete && i.naturalWidth)`)
      await b.evaluate(`scrollTo({ top: 0, behavior: 'instant' }); document.querySelector('.coast-nav').style.visibility = 'hidden'`)
      await sleep(300)
      const field = await b.evaluate(`(() => { const s = document.querySelector('.discover-results').getBoundingClientRect(), f = document.querySelector('.discover-field').getBoundingClientRect(); return { y: s.top + scrollY, height: f.bottom - s.top } })()`)
      const shot = await b.send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: true, clip: { x: 0, y: field.y, width, height: field.height, scale: 1 } })
      await sharp(Buffer.from(shot.data, 'base64')).resize({ width: Math.round(width / 2) }).jpeg({ quality: 78, mozjpeg: true }).toFile(path.join(dir, `spot-sequence-${lang}-${width}.jpg`))
    }
    for (const [lang, width, height, area] of [['bg', 1440, 900, 'sunny-beach'], ['bg', 390, 844, 'elenite'], ['en', 768, 1024, 'nessebar']]) {
      await b.send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: width < 768 })
      await b.nav(base + `/discover?view=areas&detail=area-${area}`)
      await b.lang(lang)
      await b.wait(`document.querySelector('.discover-dialog__media img')?.complete`)
      await sleep(400)
      const shot = await b.send('Page.captureScreenshot', { format: 'png' })
      await sharp(Buffer.from(shot.data, 'base64')).jpeg({ quality: 80, mozjpeg: true }).toFile(path.join(dir, `spot-detail-${area}-${lang}-${width}.jpg`))
    }
  }
} finally { b.close() }
