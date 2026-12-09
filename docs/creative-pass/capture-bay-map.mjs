// Map close-ups for the BayMap geography correction.
// Usage: node docs/creative-pass/capture-bay-map.mjs <before|after> [width] [language] [reduced]
import fs from 'node:fs'
import path from 'node:path'
import { browser, out, sleep } from './browser.mjs'

// Optional origin, e.g. a preview of the previous commit on another port.
const origin = process.env.CAPTURE_ORIGIN ?? 'http://127.0.0.1:4173'

const [stage = 'after', width = '390', language = 'bg', reduced] = process.argv.slice(2)

// `anchors`: geometric consistency of HTML dots, connection ends and coastline.
if (stage === 'anchors') {
  const b = await browser()
  const results = []
  try {
    for (const w of [390, 1440]) for (const lang of ['bg', 'en']) {
      await b.viewport(w, w < 768 ? 844 : 900)
      await b.nav(origin + '/')
      await b.lang(lang)
      results.push({ width: w, language: lang, ...await b.evaluate(`(() => {
        const svg = document.querySelector('.bay-map__drawing'), m = svg.getScreenCTM();
        const toScreen = p => { const q = new DOMPoint(p.x, p.y).matrixTransform(m); return { x: q.x, y: q.y } };
        const dots = [...document.querySelectorAll('.bay-map__dot')].map(d => { const r = d.getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2 } });
        const segs = [...document.querySelectorAll('.bay-map__route-ghost')];
        const ends = segs.map(s => [toScreen(s.getPointAtLength(0)), toScreen(s.getPointAtLength(s.getTotalLength()))]);
        const gap = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
        const endGaps = ends.map((e, i) => [gap(e[0], dots[i]), gap(e[1], dots[i + 1])].map(v => +v.toFixed(2)));
        const land = document.querySelector('.bay-map__land'), inv = m.inverse();
        const local = p => new DOMPoint(p.x, p.y).matrixTransform(inv);
        // Each anchor sits on its coastal shape: land within 6 local units and
        // sea within 20 (Nessebar's anchor is inside the small peninsula).
        const ring = (c, r) => Array.from({ length: 24 }, (_, i) => new DOMPoint(c.x + r * Math.cos(i * Math.PI / 12), c.y + r * Math.sin(i * Math.PI / 12)));
        const shore = dots.map(d => { const c = local(d); return { landNear: ring(c, 6).some(p => land.isPointInFill(p)), seaNear: ring(c, 20).some(p => !land.isPointInFill(p)) } });
        const labels = [...document.querySelectorAll('.bay-map__label, .bay-map__region')].map(el => el.getBoundingClientRect());
        const box = document.querySelector('.bay-map').getBoundingClientRect();
        const contained = labels.every(r => r.left >= box.left - .5 && r.right <= box.right + .5 && r.top >= box.top - .5 && r.bottom <= box.bottom + .5);
        const overlaps = labels.flatMap((a, i) => labels.slice(i + 1).filter(b => a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom)).length;
        return { endGaps, shore, contained, overlaps, aspect: +(box.width / box.height).toFixed(3), overflow: document.documentElement.scrollWidth > innerWidth + 1 }
      })()`) })
    }
  } finally { b.close() }
  const ok = results.every(r => r.endGaps.flat().every(v => v < 1) && r.shore.every(s => s.landNear && s.seaNear) && r.contained && r.overlaps === 0 && !r.overflow)
  fs.writeFileSync(path.join(out, 'bay-map-anchors.json'), JSON.stringify({ date: new Date().toISOString(), ok, results }, null, 2) + '\n')
  console.log(JSON.stringify({ ok, results }))
  process.exit(ok ? 0 : 1)
}
const name = `bay-map-${stage}-${reduced ? 'reduced-' : ''}${language}-${width}.jpg`
if (stage === 'before' && fs.existsSync(path.join(out, name))) throw new Error('Before evidence exists; do not overwrite it')
const b = await browser()
try {
  await b.viewport(Number(width), Number(width) < 768 ? 844 : 900)
  if (reduced) await b.send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] })
  await b.nav(origin + '/')
  await b.lang(language)
  const g = await b.evaluate(`(() => { const t = document.querySelector('.coast-route__track'), s = document.querySelector('.coast-route__stage'); return { start: t.getBoundingClientRect().top + scrollY - (parseFloat(getComputedStyle(s).top) || 0), dist: t.offsetHeight - s.offsetHeight } })()`)
  // Desktop: final pinned step (whole connection drawn); otherwise the map itself.
  if (g.dist > 0) await b.evaluate(`scrollTo({top:${g.start + .9 * g.dist},behavior:'instant'})`)
  else await b.evaluate(`document.querySelector('.coast-route__map').scrollIntoView({block:'center',behavior:'instant'})`)
  await sleep(2400)
  const clip = await b.evaluate(`(() => { const r = document.querySelector(${g.dist > 0 ? `'.coast-route__stage'` : `'.coast-route__map'`}).getBoundingClientRect(); return { x: Math.max(0, r.x - 8), y: Math.max(0, r.y + scrollY - 8), width: Math.min(innerWidth, r.width + 16), height: r.height + 16, scale: 1 } })()`)
  const shot = await b.send('Page.captureScreenshot', { format: 'jpeg', quality: 74, clip })
  fs.writeFileSync(path.join(out, name), Buffer.from(shot.data, 'base64'))
  console.log(name)
} finally { b.close() }
