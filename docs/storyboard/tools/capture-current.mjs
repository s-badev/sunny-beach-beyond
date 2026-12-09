// Contact sheets of the CURRENT homepage (production preview at 127.0.0.1:4173).
// Run from the repository root: node docs/storyboard/tools/capture-current.mjs
// Eight evenly spaced viewport frames per width, top to bottom, labelled with
// scroll position and the section under the viewport centre.
import fs from 'node:fs'
import path from 'node:path'
import sharp from 'sharp'
import { browser, sleep } from '../../creative-pass/browser.mjs'

const outDir = path.join(process.cwd(), 'docs/storyboard/current')
const b = await browser()
const summary = { date: new Date().toISOString(), url: 'http://127.0.0.1:4173/', sheets: [] }
const label = (text, w) => Buffer.from(`<svg width="${w}" height="30" xmlns="http://www.w3.org/2000/svg"><rect width="100%" height="100%" fill="#082A3C"/><text x="10" y="20" font-family="Arial" font-size="14" fill="#FAF7EF">${text}</text></svg>`)
try {
  summary.browser = (await b.send('Browser.getVersion')).product
  for (const [width, height, language, cols, scale] of [[1440, 900, 'en', 2, .5], [390, 844, 'bg', 4, .6]]) {
    await b.viewport(width, height)
    await b.nav('/'); await b.lang(language); await sleep(2600)
    const max = await b.evaluate('document.documentElement.scrollHeight - innerHeight')
    const frames = []
    for (let i = 0; i < 8; i++) {
      const y = Math.round(max * i / 7)
      await b.evaluate(`scrollTo({ top: ${y}, behavior: 'instant' })`); await sleep(1300)
      const where = await b.evaluate(`(() => { const el = document.elementFromPoint(innerWidth / 2, innerHeight / 2)?.closest('section, footer'); return el ? (el.className.split(' ')[0] || el.tagName.toLowerCase()) : '-' })()`)
      const shot = await b.send('Page.captureScreenshot', { format: 'png' })
      const w = Math.round(width * scale), h = Math.round(height * scale)
      const img = await sharp(Buffer.from(shot.data, 'base64')).resize(w, h).toBuffer()
      frames.push({ img, w, h, text: `${i + 1}/8 · y=${y} of ${max} · ${where}` })
    }
    const { w, h } = frames[0], gap = 8, rows = Math.ceil(frames.length / cols)
    const composite = frames.flatMap((f, i) => {
      const left = (i % cols) * (w + gap), top = Math.floor(i / cols) * (h + 30 + gap)
      return [{ input: label(f.text, w), left, top }, { input: f.img, left, top: top + 30 }]
    })
    const file = path.join(outDir, `current-home-${width}-${language}.jpg`)
    await sharp({ create: { width: cols * (w + gap) - gap, height: rows * (h + 30 + gap) - gap, channels: 3, background: '#d9d4c7' } })
      .composite(composite).jpeg({ quality: 74, mozjpeg: true }).toFile(file)
    summary.sheets.push({ file: path.relative(process.cwd(), file).split(path.sep).join('/'), width, height, language, pageHeight: max + height, frames: frames.map(f => f.text) })
  }
} finally {
  b.close()
  fs.writeFileSync(path.join(outDir, 'current-home-capture.json'), JSON.stringify(summary, null, 2) + '\n')
}
console.log(JSON.stringify(summary, null, 1))
