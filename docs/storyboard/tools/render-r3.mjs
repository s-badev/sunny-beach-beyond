// Revision 3b evidence (six images, new filenames only; the revision-3 images of 34720ad are not touched).
// Run from the repository root after build-r3.mjs:  node docs/storyboard/tools/render-r3.mjs [frameDir]
//   frames/revision-3b-nessebar-1440-bg.jpg            desktop Nessebar interlude with headline (BG)
//   frames/revision-3b-nessebar-shape-only-1440.jpg    the same with every text element hidden
//   frames/revision-3b-nessebar-390-bg.jpg             mobile Nessebar interlude (BG)
//   frames/revision-3b-compass-390-bg.jpg              mobile compass after the crop adjustment (BG, live page)
//   frames/revision-3b-nessebar-before-after.jpg       rejected rounded outline vs geographic outline (text hidden)
//   frames/revision-3b-compass-390-crop-options.jpg    34720ad crop, crop A (selected), crop B
// [frameDir] (optional, outside the repository) keeps every index-r3.html artboard as PNG for inspection.
// The owner's aerial reference is never read here and never appears in any output.
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { pathToFileURL } from 'node:url'
import sharp from 'sharp'
import { browser, sleep } from '../../creative-pass/browser.mjs'

const root = path.join(process.cwd(), 'docs/storyboard')
const out = path.join(root, 'frames')
const keep = process.argv[2] || fs.mkdtempSync(path.join(os.tmpdir(), 'sb-r3b-'))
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
const b = await browser()
const ready = 'document.fonts.ready.then(() => Promise.all([...document.images].map(i => i.complete ? 0 : new Promise(r => { i.onload = i.onerror = r }))))'
async function page(file, w, h, hash = '') {
  await b.viewport(w, h)
  await b.send('Page.navigate', { url: 'about:blank' }); await sleep(50)
  await b.send('Page.navigate', { url: pathToFileURL(path.join(root, file)).href + hash })
  await b.wait("document.readyState === 'complete'"); await b.evaluate(ready); await sleep(1300)
}
const css = text => b.evaluate(`document.head.append(Object.assign(document.createElement('style'), { textContent: ${JSON.stringify(text)} }))`)
const hideStoryText = '.sb-story :is(.sb-eyebrow, h2, .sb-story__body) { visibility: hidden !important }'
async function story() {
  const box = await b.evaluate("(() => { const s = document.querySelector('.sb-story'); s.scrollIntoView({ block: 'start', behavior: 'instant' }); const r = s.getBoundingClientRect(); return { x: 0, y: Math.round(r.top + scrollY), width: innerWidth, height: Math.round(r.height) } })()")
  await sleep(300)
  const r = await b.send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: true, clip: { ...box, scale: 1 } })
  return { buf: Buffer.from(r.data, 'base64'), w: box.width, h: box.height }
}
const viewport = async (w, h) => Buffer.from((await b.send('Page.captureScreenshot', { format: 'png', clip: { x: 0, y: 0, width: w, height: h, scale: 1 } })).data, 'base64')
try {
  // Artboards, kept for inspection only.
  for (const lang of ['en', 'bg']) {
    await b.viewport(1900, 1000)
    await b.send('Page.navigate', { url: pathToFileURL(path.join(root, 'index-r3.html')).href })
    await b.wait("document.readyState === 'complete'")
    await b.evaluate(`(() => { const s = document.createElement('style'); s.textContent = '.ab{--z:1 !important}'; document.head.append(s); ${lang === 'bg' ? "document.querySelector('#lang-bg').checked = true;" : ''} })()`)
    await b.evaluate(ready); await sleep(400)
    for (const f of await b.evaluate(`[...document.querySelectorAll('.ab[data-frame]')].map(ab => { const r = ab.getBoundingClientRect(); return { id: ab.dataset.frame, x: r.left + scrollX, y: r.top + scrollY, w: r.width, h: r.height } })`)) {
      const r = await b.send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: true, clip: { x: f.x, y: f.y, width: f.w, height: f.h, scale: 1 } })
      fs.writeFileSync(path.join(keep, `r3b-${lang}-${f.id}.png`), Buffer.from(r.data, 'base64'))
    }
  }

  // 1–3: Nessebar interlude.
  await page('home-r3.html', 1440, 900, '#bg')
  const d = await story()
  await sheet(path.join(out, 'revision-3b-nessebar-1440-bg.jpg'), [{ title: 'Revision 3b · Nessebar interlude · 1440 px · BG', w: Math.round(d.w * .75), h: Math.round(d.h * .75), buf: d.buf }], 1)
  await css(hideStoryText)
  const dShape = await story()
  await sheet(path.join(out, 'revision-3b-nessebar-shape-only-1440.jpg'), [{ title: 'Revision 3b · all text hidden: the outline alone · 1440 px', w: Math.round(dShape.w * .75), h: Math.round(dShape.h * .75), buf: dShape.buf }], 1)
  await page('home-r3.html', 390, 844, '#bg')
  const m = await story()
  await sheet(path.join(out, 'revision-3b-nessebar-390-bg.jpg'), [{ title: 'Revision 3b · Nessebar · 390 px · BG', w: m.w, h: m.h, buf: m.buf }], 1)

  // 5: rejected rounded outline (revisions 1–3, from home-r2.html) vs the geographic outline, text hidden.
  await page('home-r2.html', 1440, 900); await css(hideStoryText)
  const old = await story()
  await sheet(path.join(out, 'revision-3b-nessebar-before-after.jpg'), [
    { title: 'Rejected · rounded outline (revisions 1–3), text hidden', bg: '#79551F', w: Math.round(old.w * .5), h: Math.round(old.h * .5), buf: old.buf },
    { title: 'Revision 3b · geographic outline, text hidden', w: Math.round(dShape.w * .5), h: Math.round(dShape.h * .5), buf: dShape.buf },
    { title: 'Revision 3b · with the headline and text', w: Math.round(d.w * .5), h: Math.round(d.h * .5), buf: d.buf },
  ], 3)

  // 4 and 6: mobile compass after the crop adjustment, and the crop options (live page).
  await page('home-r3.html', 390, 844, '#bg')
  const selected = await viewport(390, 844)
  await sheet(path.join(out, 'revision-3b-compass-390-bg.jpg'), [{ title: 'Revision 3b · mobile compass, crop A · BG', w: 390, h: 844, buf: selected }], 1)
  const cells = []
  for (const [title, override, bg] of [
    ['34720ad · previous crop', '.sb-root .cp-hero .sb-hero__img.sb-only-m{object-position:50% 100% !important;transform:scale(1.26) !important;transform-origin:50% 100% !important}', '#79551F'],
    ['A · selected (1.6×)', '', '#082A3C'],
    ['B · more city (1.45×)', '.sb-root .cp-hero .sb-hero__img.sb-only-m{transform:scale(1.45) !important}', '#123F54'],
  ]) {
    await page('home-r3.html', 390, 844)
    if (override) { await css(override); await sleep(200) }
    cells.push({ title, bg, w: 390, h: 844, buf: await viewport(390, 844) })
  }
  await sheet(path.join(out, 'revision-3b-compass-390-crop-options.jpg'), cells, 3)
} finally { b.close() }
