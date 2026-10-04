// Renders every artboard of docs/storyboard/index.html at 1:1 and writes labelled
// contact sheets <prefix>-<width>-<lang>.jpg. Earlier sheets are never overwritten
// unless the same prefix is given. Optional arguments:
//   [frameDir]  also write each frame as <lang>-<id>.png (for inspection, before/after)
//   SHEET_PREFIX (default "revision"), SHEET_DIR (default docs/storyboard/frames)
// Run from the repository root: node docs/storyboard/tools/render-frames.mjs [frameDir]
import fs from 'node:fs'
import path from 'node:path'
import { pathToFileURL } from 'node:url'
import sharp from 'sharp'
import { browser, sleep } from '../../creative-pass/browser.mjs'

const root = path.join(process.cwd(), 'docs/storyboard')
const single = process.argv[2]
const b = await browser()
const label = (text, w) => Buffer.from(`<svg width="${w}" height="34" xmlns="http://www.w3.org/2000/svg"><rect width="100%" height="100%" fill="#082A3C"/><text x="12" y="23" font-family="Arial" font-size="17" fill="#FAF7EF">${text.replaceAll('&', '&amp;').replaceAll('<', '&lt;')}</text></svg>`)
try {
  for (const lang of ['en', 'bg']) {
    await b.viewport(1900, 1000)
    await b.send('Page.navigate', { url: pathToFileURL(path.join(root, 'index.html')).href })
    await b.wait("document.readyState === 'complete'")
    await b.evaluate(`(() => { const s = document.createElement('style'); s.textContent = '.ab{--z:1 !important}'; document.head.append(s); ${lang === 'bg' ? "document.querySelector('#lang-bg').checked = true;" : ''} })()`)
    await b.evaluate('document.fonts.ready.then(() => Promise.all([...document.images].map(i => i.complete ? 0 : new Promise(r => { i.onload = i.onerror = r }))))')
    await sleep(400)
    for (const kind of ['d', 'm']) {
      const frames = await b.evaluate(`[...document.querySelectorAll('.fr--${kind} .ab[data-frame]')].map(ab => { const r = ab.getBoundingClientRect(); return { id: ab.dataset.frame, title: ab.dataset.title, x: r.left + scrollX, y: r.top + scrollY, w: r.width, h: r.height } })`)
      const shots = []
      for (const f of frames) {
        const r = await b.send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: true, clip: { x: f.x, y: f.y, width: f.w, height: f.h, scale: 1 } })
        const buf = Buffer.from(r.data, 'base64')
        if (single) { fs.mkdirSync(single, { recursive: true }); fs.writeFileSync(path.join(single, `${lang}-${f.id}.png`), buf) }
        shots.push({ ...f, buf })
      }
      const scale = kind === 'd' ? .5 : .62, cols = kind === 'd' ? 2 : 5, gap = 10
      const w = Math.round(shots[0].w * scale), h = Math.round(shots[0].h * scale), rows = Math.ceil(shots.length / cols)
      const composite = []
      for (const [i, s] of shots.entries()) {
        const left = (i % cols) * (w + gap), top = Math.floor(i / cols) * (h + 34 + gap)
        composite.push({ input: label(`${s.id.toUpperCase()} · ${s.title}`, w), left, top })
        composite.push({ input: await sharp(s.buf).resize(w, h).toBuffer(), left, top: top + 34 })
      }
      const sheetDir = process.env.SHEET_DIR || path.join(root, 'frames')
      fs.mkdirSync(sheetDir, { recursive: true })
      const file = path.join(sheetDir, `${process.env.SHEET_PREFIX || 'revision'}-${kind === 'd' ? '1440' : '390'}-${lang}.jpg`)
      await sharp({ create: { width: cols * (w + gap) - gap, height: rows * (h + 34 + gap) - gap, channels: 3, background: '#E6E1D6' } }).composite(composite).jpeg({ quality: 76, mozjpeg: true }).toFile(file)
      console.log(path.relative(process.cwd(), file), shots.length, 'frames')
    }
  }
} finally { b.close() }
