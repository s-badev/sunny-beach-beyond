// Frames of the implemented Discover design (production preview), for comparison with the prototype.
// `node docs/creative-pass/capture-discover-approved.mjs <name> <view> [lang] [width] [extraQuery]`
// Writes docs/creative-pass/discover-approved/<name>.jpg — the full page at half scale (1440) or CSS scale (390),
// settled (reduced motion), fixed header and skip link hidden.
import fs from 'node:fs'
import path from 'node:path'
import sharp from 'sharp'
import { browser, sleep } from './browser.mjs'

const [name, view, lang = 'en', width = '1440', extra = ''] = process.argv.slice(2)
const w = Number(width), h = w < 768 ? 844 : 900
const dir = path.join(process.cwd(), 'docs/creative-pass/discover-approved')
fs.mkdirSync(dir, { recursive: true })
const b = await browser()
try {
  await b.send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 1, mobile: w < 768 })
  await b.send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] })
  await b.nav(`http://127.0.0.1:4173/discover?view=${view}${extra ? '&' + extra : ''}`)
  await b.lang(lang)
  const total = await b.evaluate('document.documentElement.scrollHeight')
  for (let y = 0; y < total; y += 400) { await b.evaluate(`scrollTo({ top: ${y}, behavior: 'instant' })`); await sleep(40) }
  await b.evaluate(`(async () => { const s = document.querySelector('.discover-results[data-view="night"] .discover-list'); if (s) { for (let x = 0; x <= s.scrollWidth; x += 120) { s.scrollLeft = x; await new Promise(r => setTimeout(r, 30)) } s.scrollLeft = 0 } })()`)
  await b.wait(`[...document.querySelectorAll('.discover-results .media-slot img')].every(i => i.complete)`)
  await b.evaluate(`scrollTo({ top: 0, behavior: 'instant' }); document.activeElement?.blur(); document.querySelectorAll('.coast-nav, .skip-link, .back-to-top').forEach(e => e.style.setProperty('visibility', 'hidden', 'important'))`)
  await sleep(300)
  const metrics = await b.send('Page.getLayoutMetrics')
  const shot = await b.send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: true, clip: { x: 0, y: 0, width: w, height: metrics.cssContentSize.height, scale: 1 } })
  await sharp(Buffer.from(shot.data, 'base64')).resize({ width: w === 1440 ? 720 : 390 }).jpeg({ quality: 78, mozjpeg: true }).toFile(path.join(dir, name + '.jpg'))
  console.log(name, 'height', metrics.cssContentSize.height, 'overflow', await b.evaluate('document.documentElement.scrollWidth - document.documentElement.clientWidth'))
} finally { b.close() }
