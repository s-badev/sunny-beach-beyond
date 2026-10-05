// Revision 2 image evidence. Run from the repository root after build-r2.mjs:
//   node docs/storyboard/tools/render-r2.mjs [frameDir]
// Writes only new revision-2 files in docs/storyboard/frames/ (earlier sheets are never touched):
//   revision-2-{1440,390}-{en,bg}.jpg  contact sheets of every index-r2.html artboard
//   r1-vs-r2-{1440,390}-{en,bg}.jpg    revision-1 hero frames (index.html D1/D2, M1/M2) beside revision 2
//   revision-2-handoff-{1440,390}.jpg  the header corner of the live home-r2.html while scrolling p 0.80 → 1
//   revision-2-motion.png               the motion diagram
// [frameDir] (optional) also keeps every rendered frame as PNG for inspection.
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { pathToFileURL } from 'node:url'
import sharp from 'sharp'
import { browser, sleep } from '../../creative-pass/browser.mjs'

const root = path.join(process.cwd(), 'docs/storyboard')
const out = path.join(root, 'frames')
const keep = process.argv[2] || fs.mkdtempSync(path.join(os.tmpdir(), 'sb-r2-'))
fs.mkdirSync(keep, { recursive: true })
const label = (text, w, bg = '#082A3C') => Buffer.from(`<svg width="${w}" height="34" xmlns="http://www.w3.org/2000/svg"><rect width="100%" height="100%" fill="${bg}"/><text x="12" y="23" font-family="Arial" font-size="16" fill="#FAF7EF">${text.replaceAll('&', '&amp;').replaceAll('<', '&lt;')}</text></svg>`)
const sheet = async (file, cells, cols, gap = 10) => {
  const w = cells[0].w, h = cells[0].h, rows = Math.ceil(cells.length / cols), composite = []
  for (const [i, c] of cells.entries()) {
    const left = (i % cols) * (w + gap), top = Math.floor(i / cols) * (h + 34 + gap)
    composite.push({ input: label(c.title, w, c.bg), left, top }, { input: await sharp(c.buf).resize(w, h).toBuffer(), left, top: top + 34 })
  }
  await sharp({ create: { width: cols * (w + gap) - gap, height: rows * (h + 34 + gap) - gap, channels: 3, background: '#E6E1D6' } }).composite(composite).jpeg({ quality: 78, mozjpeg: true }).toFile(file)
  console.log(path.relative(process.cwd(), file))
}
const b = await browser()
const ready = 'document.fonts.ready.then(() => Promise.all([...document.images].map(i => i.complete ? 0 : new Promise(r => { i.onload = i.onerror = r }))))'
async function artboards(page, lang, filter) {
  await b.viewport(1900, 1000)
  await b.send('Page.navigate', { url: pathToFileURL(path.join(root, page)).href })
  await b.wait("document.readyState === 'complete'")
  await b.evaluate(`(() => { const s = document.createElement('style'); s.textContent = '.ab{--z:1 !important}'; document.head.append(s); ${lang === 'bg' ? "document.querySelector('#lang-bg').checked = true;" : ''} })()`)
  await b.evaluate(ready); await sleep(400)
  const frames = await b.evaluate(`[...document.querySelectorAll('.ab[data-frame]')].filter(ab => ${filter}.includes(ab.dataset.frame)).map(ab => { const r = ab.getBoundingClientRect(); return { id: ab.dataset.frame, title: ab.dataset.title, x: r.left + scrollX, y: r.top + scrollY, w: r.width, h: r.height } })`)
  const shots = []
  for (const f of frames) {
    const r = await b.send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: true, clip: { x: f.x, y: f.y, width: f.w, height: f.h, scale: 1 } })
    const buf = Buffer.from(r.data, 'base64')
    fs.writeFileSync(path.join(keep, `${page.replace('.html', '')}-${lang}-${f.id}.png`), buf)
    shots.push({ ...f, buf })
  }
  return shots
}
try {
  for (const lang of ['en', 'bg']) {
    const r2 = await artboards('index-r2.html', lang, JSON.stringify(['d-c1', 'd-c2', 'd-c3', 'd-c4', 'd-c5', 'd-c6', 'm-c1', 'm-c2', 'm-c3', 'm-c4', 'm-c5', 'm-c6']))
    const r1 = await artboards('index.html', lang, JSON.stringify(['d1', 'd2', 'm1', 'm2']))
    for (const kind of ['d', 'm']) {
      const scale = kind === 'd' ? .5 : .62
      const cells = r2.filter(s => s.id.startsWith(kind + '-')).map(s => ({ title: `${(kind === 'd' ? 'D0' : 'M0') + s.id.slice(3)} · ${s.title}`, w: Math.round(s.w * scale), h: Math.round(s.h * scale), buf: s.buf }))
      await sheet(path.join(out, `revision-2-${kind === 'd' ? '1440' : '390'}-${lang}.jpg`), cells, kind === 'd' ? 2 : 3)
      // Revision 1 (first frame, settled) beside revision 2 (initial compass, completed).
      const r1s = r1.filter(s => s.id.startsWith(kind)), pick = id => r2.find(s => s.id === `${kind}-${id}`)
      const cs = kind === 'd' ? .42 : .55
      const pair = [
        { title: `R1 · ${r1s[0].id.toUpperCase()} first frame`, s: r1s[0], bg: '#79551F' }, { title: 'R2 · initial compass', s: pick('c1') },
        { title: `R1 · ${r1s[1].id.toUpperCase()} settled`, s: r1s[1], bg: '#79551F' }, { title: 'R2 · completed', s: pick('c4') },
      ].map(c => ({ title: c.title, bg: c.bg, w: Math.round(c.s.w * cs), h: Math.round(c.s.h * cs), buf: c.s.buf }))
      await sheet(path.join(out, `r1-vs-r2-${kind === 'd' ? '1440' : '390'}-${lang}.jpg`), pair, kind === 'd' ? 2 : 4)
    }
  }

  // Header corner of the live page through the handoff.
  for (const [w, h, ext, crop] of [[1440, 900, '1440', { width: 420, height: 220 }], [390, 844, '390', { width: 150, height: 150 }]]) {
    await b.viewport(w, h)
    await b.send('Page.navigate', { url: pathToFileURL(path.join(root, 'home-r2.html')).href })
    await b.wait("document.readyState === 'complete'"); await b.evaluate(ready); await sleep(500)
    // The scroll span is in svh (mobile emulation reports a taller innerHeight than 100svh).
    const span = await b.evaluate(`(() => { const d = document.createElement('div'); d.style.height = '${w >= 1024 ? 85 : 60}svh'; document.body.append(d); const h = d.offsetHeight; d.remove(); return h })()`)
    const cells = []
    for (const p of [.5, .7, .8, .84, .86, .88, .9, .92, .94, .97]) {
      await b.evaluate(`scrollTo({ top: ${span} * ${p}, behavior: 'instant' })`); await sleep(160)
      // Clip coordinates are document coordinates: capture the header corner at the current scroll.
      const r = await b.send('Page.captureScreenshot', { format: 'png', clip: { x: 0, y: await b.evaluate('scrollY'), ...crop, scale: 2 } })
      const real = await b.evaluate("Number(getComputedStyle(document.querySelector('.sb-root')).getPropertyValue('--p')).toFixed(2)")
      cells.push({ title: `p = ${real}`, w: crop.width * 2, h: crop.height * 2, buf: Buffer.from(r.data, 'base64') })
    }
    await sheet(path.join(out, `revision-2-handoff-${ext}.jpg`), cells, 5)
  }

  // Motion diagram.
  await b.viewport(1300, 900)
  await b.send('Page.navigate', { url: pathToFileURL(path.join(root, 'index-r2.html')).href })
  await b.wait("document.readyState === 'complete'"); await b.evaluate(ready)
  const box = await b.evaluate("(() => { const r = document.querySelector('#motion .dg').getBoundingClientRect(); return { x: r.left + scrollX, y: r.top + scrollY, width: r.width, height: r.height } })()")
  const shot = await b.send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: true, clip: { ...box, scale: 1.5 } })
  fs.writeFileSync(path.join(out, 'revision-2-motion.png'), Buffer.from(shot.data, 'base64'))
  console.log('docs/storyboard/frames/revision-2-motion.png')
} finally { b.close() }
