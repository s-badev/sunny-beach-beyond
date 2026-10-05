// Revision 3 evidence (six images, new filenames only). Run from the repository root after build-r3.mjs:
//   node docs/storyboard/tools/render-r3.mjs [frameDir]
//   frames/revision-3-compass-1440-bg.jpg            desktop initial compass (artboard D-C1, BG)
//   frames/revision-3-compass-handoff-1440-en.jpg    desktop handoff, live home-r3.html while scrolling
//   frames/revision-3-compass-390-bg.jpg             mobile initial compass (artboard M-C1, BG)
//   frames/revision-3-compass-handoff-390-en.jpg     mobile handoff, live page
//   frames/revision-3-nessebar-before-after-1440.jpg revision 2 → revision 3 → revision 3 without headline
//   frames/revision-3-nessebar-before-after-390.jpg  the same at 390 px
// [frameDir] (optional, outside the repository) keeps every index-r3.html artboard as PNG for inspection.
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { pathToFileURL } from 'node:url'
import sharp from 'sharp'
import { browser, sleep } from '../../creative-pass/browser.mjs'

const root = path.join(process.cwd(), 'docs/storyboard')
const out = path.join(root, 'frames')
const keep = process.argv[2] || fs.mkdtempSync(path.join(os.tmpdir(), 'sb-r3-'))
fs.mkdirSync(keep, { recursive: true })
const label = (text, w, bg = '#082A3C') => Buffer.from(`<svg width="${w}" height="34" xmlns="http://www.w3.org/2000/svg"><rect width="100%" height="100%" fill="${bg}"/><text x="12" y="23" font-family="Arial" font-size="16" fill="#FAF7EF">${text.replaceAll('&', '&amp;').replaceAll('<', '&lt;')}</text></svg>`)
const sheet = async (file, cells, cols, gap = 10) => {
  const w = Math.max(...cells.map(c => c.w)), h = Math.max(...cells.map(c => c.h)), rows = Math.ceil(cells.length / cols), composite = []
  for (const [i, c] of cells.entries()) {
    const left = (i % cols) * (w + gap), top = Math.floor(i / cols) * (h + 34 + gap)
    composite.push({ input: label(c.title, w, c.bg), left, top }, { input: await sharp(c.buf).resize(c.w, c.h).toBuffer(), left, top: top + 34 })
  }
  await sharp({ create: { width: cols * (w + gap) - gap, height: rows * (h + 34 + gap) - gap, channels: 3, background: '#E6E1D6' } }).composite(composite).jpeg({ quality: 80, mozjpeg: true }).toFile(file)
  console.log(path.relative(process.cwd(), file))
}
const b = await browser()
const ready = 'document.fonts.ready.then(() => Promise.all([...document.images].map(i => i.complete ? 0 : new Promise(r => { i.onload = i.onerror = r }))))'
const svh = n => b.evaluate(`(() => { const d = document.createElement('div'); d.style.height = '${n}svh'; document.body.append(d); const h = d.offsetHeight; d.remove(); return h })()`)
async function page(file, w, h, hash = '') {
  await b.viewport(w, h)
  await b.send('Page.navigate', { url: pathToFileURL(path.join(root, file)).href + hash })
  await b.wait("document.readyState === 'complete'"); await b.evaluate(ready); await sleep(1200)
}
try {
  // Artboards (all kept for inspection; two published).
  const boards = {}
  for (const lang of ['en', 'bg']) {
    await b.viewport(1900, 1000)
    await b.send('Page.navigate', { url: pathToFileURL(path.join(root, 'index-r3.html')).href })
    await b.wait("document.readyState === 'complete'")
    await b.evaluate(`(() => { const s = document.createElement('style'); s.textContent = '.ab{--z:1 !important}'; document.head.append(s); ${lang === 'bg' ? "document.querySelector('#lang-bg').checked = true;" : ''} })()`)
    await b.evaluate(ready); await sleep(400)
    const frames = await b.evaluate(`[...document.querySelectorAll('.ab[data-frame]')].map(ab => { const r = ab.getBoundingClientRect(); return { id: ab.dataset.frame, title: ab.dataset.title, x: r.left + scrollX, y: r.top + scrollY, w: r.width, h: r.height } })`)
    for (const f of frames) {
      const r = await b.send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: true, clip: { x: f.x, y: f.y, width: f.w, height: f.h, scale: 1 } })
      const buf = Buffer.from(r.data, 'base64')
      fs.writeFileSync(path.join(keep, `r3-${lang}-${f.id}.png`), buf)
      boards[`${lang}-${f.id}`] = { ...f, buf }
    }
  }
  for (const [kind, ext] of [['d', '1440'], ['m', '390']]) {
    const f = boards[`bg-${kind}-c1`]
    await sheet(path.join(out, `revision-3-compass-${ext}-bg.jpg`), [{ title: `Revision 3 · initial compass over the sea · ${ext} px · BG`, w: Math.round(f.w * (kind === 'd' ? .75 : 1)), h: Math.round(f.h * (kind === 'd' ? .75 : 1)), buf: f.buf }], 1)
  }

  // Live handoff while scrolling (EN).
  for (const [w, h, ext, span, scale] of [[1440, 900, '1440', 35, .4], [390, 844, '390', 30, .62]]) {
    await page('home-r3.html', w, h)
    const total = await svh(span)
    const cells = []
    for (const k of [0, .3, .45, .52, .58, .65, .75, 1]) {
      await b.evaluate(`scrollTo({ top: ${total} * ${k}, behavior: 'instant' })`); await sleep(180)
      const s = await b.evaluate(`(() => { const g = document.querySelector('.cp-group'), m = document.querySelector('.cp-mark'); return { y: Math.round(scrollY), h: Number(getComputedStyle(document.querySelector('.sb-root')).getPropertyValue('--h')).toFixed(2), c: Number(getComputedStyle(g).opacity).toFixed(2), m: Number(getComputedStyle(m).opacity).toFixed(2) } })()`)
      const r = await b.send('Page.captureScreenshot', { format: 'png', clip: { x: 0, y: s.y, width: w, height: h, scale: 1 } })
      cells.push({ title: `h ${s.h} · ${s.y}px · compass ${s.c} · mark ${s.m}`, w: Math.round(w * scale), h: Math.round(h * scale), buf: Buffer.from(r.data, 'base64') })
    }
    await sheet(path.join(out, `revision-3-compass-handoff-${ext}-en.jpg`), cells, 4)
  }

  // Nessebar: revision 2 (unchanged revision-1 drawing) → revision 3 → revision 3 without the headline.
  for (const [w, h, ext, scale] of [[1440, 900, '1440', .45], [390, 844, '390', .8]]) {
    const cells = []
    for (const [file, title, hide] of [['home-r2.html', 'Revision 2 · rejected: outline encloses the headline', false], ['home-r3.html', 'Revision 3 · headline crosses the west only', false], ['home-r3.html', 'Revision 3 · headline hidden: the outline alone', true]]) {
      await page(file, w, h)
      if (hide) await b.evaluate("document.head.append(Object.assign(document.createElement('style'), { textContent: '.ns-title{visibility:hidden !important}' }))")
      const box = await b.evaluate("(() => { const s = document.querySelector('.sb-story'); s.scrollIntoView({ block: 'start', behavior: 'instant' }); const r = s.getBoundingClientRect(); return { x: 0, y: r.top + scrollY, width: innerWidth, height: r.height } })()")
      await sleep(300)
      const r = await b.send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: true, clip: { ...box, scale: 1 } })
      cells.push({ title: ext === '390' ? title.split(' · ')[0] + (hide ? ' · no headline' : '') : title, bg: file === 'home-r2.html' ? '#79551F' : '#082A3C', w: Math.round(box.width * scale), h: Math.round(box.height * scale), buf: Buffer.from(r.data, 'base64') })
    }
    await sheet(path.join(out, `revision-3-nessebar-before-after-${ext}.jpg`), cells, 3)
  }
} finally { b.close() }
