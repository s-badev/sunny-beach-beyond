// Viewport frame of an opened Discover detail (production preview), settled.
// `node docs/creative-pass/capture-discover-detail.mjs <name> <view> <detailId> [lang] [width]`
import fs from 'node:fs'
import path from 'node:path'
import sharp from 'sharp'
import { browser, sleep } from './browser.mjs'
const [name, view, id, lang = 'en', width = '1440'] = process.argv.slice(2)
const w = Number(width)
const dir = path.join(process.cwd(), 'docs/creative-pass/discover-approved')
fs.mkdirSync(dir, { recursive: true })
const b = await browser()
try {
  await b.send('Emulation.setDeviceMetricsOverride', { width: w, height: w < 768 ? 844 : 900, deviceScaleFactor: 1, mobile: w < 768 })
  await b.send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] })
  await b.nav(`http://127.0.0.1:4173/discover?view=${view}&detail=${id}`)
  await b.lang(lang)
  await b.wait(`!!document.querySelector('dialog[open]')`)
  await b.wait(`!document.querySelector('dialog[open] .discover-dialog__media img') || document.querySelector('dialog[open] .discover-dialog__media img').complete`)
  await sleep(400)
  const info = await b.evaluate(`(() => { const p = document.querySelector('dialog[open] .discover-dialog__panel').getBoundingClientRect(), m = document.querySelector('dialog[open] .discover-dialog__media .media-slot').getBoundingClientRect(); return { panel: [Math.round(p.width), Math.round(p.height)], photo: [Math.round(m.width), Math.round(m.height)] } })()`)
  const shot = await b.send('Page.captureScreenshot', { format: 'png' })
  await sharp(Buffer.from(shot.data, 'base64')).jpeg({ quality: 80, mozjpeg: true }).toFile(path.join(dir, name + '.jpg'))
  console.log(name, JSON.stringify(info))
} finally { b.close() }
