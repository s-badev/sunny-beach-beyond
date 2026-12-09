// Revision 3c evidence (six images, new filenames only; the revision-3 and 3b images are not touched).
// Run from the repository root after build-r3.mjs:  node docs/storyboard/tools/render-r3.mjs [frameDir]
//   frames/revision-3c-nessebar-fallback-1440-en.jpg / -1440-bg.jpg / -390-en.jpg / -390-bg.jpg
//        the type-only Nessebar pause (fallback candidate, not approved), live page
//   frames/revision-3c-nessebar-comparison-1440.jpg   3b (8f007a6) → attempt 1 → attempt 2 → fallback candidate
//   frames/revision-3c-nessebar-comparison-390.jpg    3b (8f007a6) → attempt 2 → fallback candidate
// The 3b panels are rendered from commit 8f007a6's page and stylesheet in a temporary folder.
// [frameDir] (optional, outside the repository) keeps every index-r3.html artboard as PNG for inspection.
// The owner's aerial reference is never read here and never appears in any output.
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { execFileSync } from 'node:child_process'
import { pathToFileURL } from 'node:url'
import sharp from 'sharp'
import { browser, sleep } from '../../creative-pass/browser.mjs'

const root = path.join(process.cwd(), 'docs/storyboard')
const out = path.join(root, 'frames')
const keep = process.argv[2] || fs.mkdtempSync(path.join(os.tmpdir(), 'sb-r3c-'))
fs.mkdirSync(keep, { recursive: true })
const label = (text, w, bg = '#082A3C') => Buffer.from(`<svg width="${w}" height="34" xmlns="http://www.w3.org/2000/svg"><rect width="100%" height="100%" fill="${bg}"/><text x="12" y="23" font-family="Arial" font-size="16" fill="#FAF7EF">${text.replaceAll('&', '&amp;').replaceAll('<', '&lt;')}</text></svg>`)
const sheet = async (file, cells, cols, gap = 10) => {
  const w = Math.max(...cells.map(c => c.w)), h = Math.max(...cells.map(c => c.h)), rows = Math.ceil(cells.length / cols), composite = []
  for (const [i, c] of cells.entries()) {
    const left = (i % cols) * (w + gap), top = Math.floor(i / cols) * (h + 34 + gap)
    composite.push({ input: label(c.title, w, c.bg), left, top }, { input: await sharp(c.buf).resize(c.w, c.h).toBuffer(), left, top: top + 34 })
  }
  await sharp({ create: { width: cols * (w + gap) - gap, height: rows * (h + 34 + gap) - gap, channels: 3, background: '#E6E1D6' } }).composite(composite).jpeg({ quality: 82, mozjpeg: true }).toFile(file)
  console.log(path.relative(process.cwd(), file))
}
// Commit 8f007a6's revision-3b page, for the "before" panels (temporary copy; base href to the storyboard).
const before = (() => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'sb-r3b-'))
  const git = p => execFileSync('git', ['show', `8f007a6:docs/storyboard/${p}`], { encoding: 'utf8' })
  const html = git('home-r3.html').replace('<head>', `<head><base href="${pathToFileURL(root).href}/">`).replace('<link rel="stylesheet" href="storyboard-r3.css">', `<style>${git('storyboard-r3.css')}</style>`)
  fs.writeFileSync(path.join(tmp, 'home-r3b.html'), html); return path.join(tmp, 'home-r3b.html')
})()
const b = await browser()
const ready = 'document.fonts.ready.then(() => Promise.all([...document.images].map(i => i.complete ? 0 : new Promise(r => { i.onload = i.onerror = r }))))'
async function page(file, w, h, hash = '') {
  await b.viewport(w, h)
  await b.send('Page.navigate', { url: 'about:blank' }); await sleep(50)
  await b.send('Page.navigate', { url: pathToFileURL(file).href + hash })
  await b.wait("document.readyState === 'complete'"); await b.evaluate(ready); await sleep(1300)
}
async function story() {
  const box = await b.evaluate("(() => { const s = document.querySelector('.sb-story'); s.scrollIntoView({ block: 'start', behavior: 'instant' }); const r = s.getBoundingClientRect(); return { x: 0, y: Math.round(r.top + scrollY), width: document.documentElement.clientWidth, height: Math.round(r.height) } })()")
  await sleep(300)
  const r = await b.send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: true, clip: { ...box, scale: 1 } })
  return { buf: Buffer.from(r.data, 'base64'), w: box.width, h: box.height }
}
try {
  // Artboards: kept for inspection; the attempt frames feed the comparisons.
  const boards = {}
  for (const lang of ['en', 'bg']) {
    await b.viewport(1900, 1000)
    await b.send('Page.navigate', { url: pathToFileURL(path.join(root, 'index-r3.html')).href })
    await b.wait("document.readyState === 'complete'")
    await b.evaluate(`(() => { const s = document.createElement('style'); s.textContent = '.ab{--z:1 !important}'; document.head.append(s); ${lang === 'bg' ? "document.querySelector('#lang-bg').checked = true;" : ''} })()`)
    await b.evaluate(ready); await sleep(400)
    for (const f of await b.evaluate(`[...document.querySelectorAll('.ab[data-frame]')].map(ab => { const r = ab.getBoundingClientRect(); return { id: ab.dataset.frame, x: r.left + scrollX, y: r.top + scrollY, w: r.width, h: r.height } })`)) {
      const r = await b.send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: true, clip: { x: f.x, y: f.y, width: f.w, height: f.h, scale: 1 } })
      const buf = Buffer.from(r.data, 'base64')
      fs.writeFileSync(path.join(keep, `r3c-${lang}-${f.id}.png`), buf)
      boards[`${lang}-${f.id}`] = { buf, w: Math.round(f.w), h: Math.round(f.h) }
    }
  }

  // The fallback candidate, live: EN and BG at 1440 and 390.
  const live = {}
  for (const [w, h] of [[1440, 900], [390, 844]]) for (const lang of ['en', 'bg']) {
    await page(path.join(root, 'home-r3.html'), w, h, lang === 'bg' ? '#bg' : '')
    const s = await story(); live[`${w}-${lang}`] = s
    const scale = w === 1440 ? .75 : 1
    await sheet(path.join(out, `revision-3c-nessebar-fallback-${w}-${lang}.jpg`), [{ title: `Fallback candidate (not approved) · type-only Nessebar pause · ${w} px · ${lang.toUpperCase()}`.slice(0, w === 1440 ? 200 : 46), w: Math.round(s.w * scale), h: Math.round(s.h * scale), buf: s.buf }], 1)
  }

  // Comparisons (EN): revision 3b → attempts → fallback candidate.
  await page(before, 1440, 900); const old1440 = await story()
  await page(before, 390, 844); const old390 = await story()
  const fit = (s, w) => ({ w, h: Math.round(s.h * w / s.w) })
  await sheet(path.join(out, 'revision-3c-nessebar-comparison-1440.jpg'), [
    { title: '3b (8f007a6) · rejected: giant clipped outline', bg: '#79551F', ...fit(old1440, 560), buf: old1440.buf },
    { title: 'Attempt 1 · rejected', bg: '#79551F', ...fit(boards['en-d-n3'], 560), buf: boards['en-d-n3'].buf },
    { title: 'Attempt 2 · rejected', bg: '#79551F', ...fit(boards['en-d-n2'], 560), buf: boards['en-d-n2'].buf },
    { title: 'Fallback candidate · type only · not approved', ...fit(live['1440-en'], 560), buf: live['1440-en'].buf },
  ], 2)
  await sheet(path.join(out, 'revision-3c-nessebar-comparison-390.jpg'), [
    { title: '3b · rejected', bg: '#79551F', ...fit(old390, 360), buf: old390.buf },
    { title: 'Attempt 2 · rejected', bg: '#79551F', ...fit(boards['en-m-n2'], 360), buf: boards['en-m-n2'].buf },
    { title: 'Fallback · not approved', ...fit(live['390-en'], 360), buf: live['390-en'].buf },
  ], 3)
} finally { b.close() }
