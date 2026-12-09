// Continuity check for two homepage transitions reported from the owner's desktop recording:
// (A) the coast area-title handover, (B) Elenite → Nessebar pause → evening photograph.
// Usage: BASE=http://127.0.0.1:4173 node docs/creative-pass/verify-coast-continuity.mjs <tag> <frameDir>
// Writes docs/creative-pass/coast-continuity/<tag>.json; frames go to <frameDir>/<tag>-*.jpg.
import fs from 'node:fs'
import path from 'node:path'
import { browser, sleep } from './browser.mjs'

const BASE = process.env.BASE || 'http://127.0.0.1:4173'
const [tag = 'run', frameDir = path.join(process.cwd(), 'docs/creative-pass/coast-continuity/frames')] = process.argv.slice(2)
const outDir = path.join(process.cwd(), 'docs/creative-pass/coast-continuity')
fs.mkdirSync(outDir, { recursive: true }); fs.mkdirSync(frameDir, { recursive: true })
const b = await browser()
const { send } = b
const evaluate = async e => { try { return await b.evaluate(e) } catch (err) { throw new Error(err.message + ' in: ' + e.slice(0, 160)) } }
const results = []
const data = {}
const check = (group, name, pass, detail) => { results.push({ group, name, pass: !!pass, detail }); if (!pass) console.log('FAIL', group, name, JSON.stringify(detail).slice(0, 400)) }
const frames = []
const frame = async (name, label, clip) => {
  const params = { format: 'jpeg', quality: 76 }
  if (clip) params.clip = { ...clip, scale: 1 }
  const r = await send('Page.captureScreenshot', params)
  const file = path.join(frameDir, `${tag}-${name}.jpg`)
  fs.writeFileSync(file, Buffer.from(r.data, 'base64'))
  frames.push({ name, label, file })
}
await send('Page.addScriptToEvaluateOnNewDocument', { source: String.raw`
window.__errors = []; addEventListener('error', e => __errors.push(String(e.message)));
window.__q = s => document.querySelector(s);
window.__to = y => scrollTo({ top: y, behavior: 'instant' });
window.__goK = k => { const t = __q('.coast-route__track'), s = __q('.coast-route__stage'); const top = parseFloat(getComputedStyle(s).top) || 0; __to(t.getBoundingClientRect().top + scrollY - top + (k / 3.6) * (t.offsetHeight - s.offsetHeight)) };
// Visible share of each area name: opacity and the part of its glyph box left by clipping ancestors.
window.__names = () => [...document.querySelectorAll('.coast-route__name')].map(n => {
  const h = n.querySelector('h3'); const r = h.getBoundingClientRect(); let top = r.top, bottom = r.bottom;
  for (let e = h.parentElement; e && !e.classList.contains('coast-route__story'); e = e.parentElement) {
    const cs = getComputedStyle(e); if (cs.overflowY !== 'visible' || cs.overflow !== 'visible') { const q = e.getBoundingClientRect(); top = Math.max(top, q.top); bottom = Math.min(bottom, q.bottom) }
  }
  let op = 1; for (let e = h; e && e !== document.body; e = e.parentElement) op *= +getComputedStyle(e).opacity;
  return { op, vis: Math.max(0, bottom - top) / r.height, inert: n.inert };
});
window.__state = () => { const st = __q('.coast-route__stage'); return { k: parseFloat(getComputedStyle(st).getPropertyValue('--k')) || 0, names: __names(),
  groups: [...document.querySelectorAll('.coast-route__group')].map(g => +getComputedStyle(g).opacity),
  photos: [...document.querySelectorAll('.coast-route__frame')].map((f, i) => { if (i === 0) return 1; const m = getComputedStyle(f).clipPath.match(/inset\(\S+ ([\d.]+)%/); return m ? 1 - m[1] / 100 : 1 }),
  active: [...document.querySelectorAll('.coast-route .bay-map__point')].findIndex(p => p.dataset.active === 'true') } };
` })
let visit = 0
async function fresh(width, height, lang, mobile = false) {
  await send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile })
  await send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'no-preference' }] })
  const id = (await send('Page.addScriptToEvaluateOnNewDocument', { source: `try{localStorage.setItem('sunny-beach-language','${lang}')}catch{}` })).identifier
  await send('Page.navigate', { url: 'about:blank' }); await sleep(120)
  await send('Page.navigate', { url: `${BASE}/?cc=${++visit}` })
  await b.wait("document.querySelector('h1') && !document.querySelector('.app-loading')", 15000); await sleep(1200)
  await send('Page.removeScriptToEvaluateOnNewDocument', { identifier: id })
}
const png = async clip => (await send('Page.captureScreenshot', { format: 'png', clip: { ...clip, scale: 1 } })).data
// Per-row luminance statistics of a viewport screenshot (computed in the page).
const rows = (data64) => evaluate(`(async () => {
  const bmp = await createImageBitmap(await (await fetch('data:image/png;base64,${data64}')).blob());
  const c = new OffscreenCanvas(bmp.width, bmp.height); const g = c.getContext('2d'); g.drawImage(bmp, 0, 0);
  const d = g.getImageData(0, 0, bmp.width, bmp.height).data; const lin = v => { v /= 255; return v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4 };
  const out = [];
  for (let y = 0; y < bmp.height; y++) { let s = 0, s2 = 0, n = 0; for (let x = 0; x < bmp.width; x += 2) { const i = (y * bmp.width + x) * 4; const l = .2126 * lin(d[i]) + .7152 * lin(d[i + 1]) + .0722 * lin(d[i + 2]); s += l; s2 += l * l; n++ } const m = s / n; out.push([m, Math.sqrt(Math.max(0, s2 / n - m * m))]) }
  return out;
})()`)

const ids = ['sunny-beach', 'nessebar', 'sveti-vlas', 'elenite']
for (const lang of ['bg', 'en']) {
  // ---------------- A. Title handover, every 0.05 of each hand-over, forward then reverse.
  await fresh(1440, 900, lang)
  const samples = []
  for (const dir of [1, -1]) for (let i = 1; i <= 3; i++) {
    const rs = Array.from({ length: 21 }, (_, j) => j / 20)
    for (const r of dir > 0 ? rs : [...rs].reverse()) {
      await evaluate(`__goK(${(i - .4) + r * .4})`); await sleep(70)
      const s = await evaluate('__state()')
      const fragments = s.names.map((n, j) => ({ j, ...n })).filter(n => n.op > .05 && n.vis > .02 && n.vis < .98)
      const shown = s.names.map((n, j) => [n.op * n.vis, j]).sort((a, b) => b[0] - a[0])[0]
      const group = s.groups.map((o, j) => [o, j]).sort((a, b) => b[0] - a[0])[0]
      samples.push({ lang, dir, handover: i, r, k: +s.k.toFixed(3), active: s.active, fragments: fragments.length, fragmentDetail: fragments, names: s.names.map(n => +(n.op * n.vis).toFixed(2)), groups: s.groups.map(o => +o.toFixed(2)), photos: s.photos.map(p => +p.toFixed(2)), shownName: shown[0] > .5 ? shown[1] : null, shownGroup: group[0] > .5 ? group[1] : null })
      if (dir > 0 && i === 1 && [.3, .45, .5, .55, .6, .7, .8].some(x => Math.abs(x - r) < 1e-6)) {
        const st = await evaluate(`(() => { const q = __q('.coast-route__story').getBoundingClientRect(), p = __q('.coast-route__photo').getBoundingClientRect(); return { x: p.left, y: Math.max(69, q.top - 140), w: p.width, h: Math.min(900, q.bottom + 20) - Math.max(69, q.top - 140) } })()`)
        await frame(`title-${lang}-r${r.toFixed(2)}`, `${lang.toUpperCase()} Sunny Beach → Nessebar, hand-over ${Math.round(r * 100)}%`, { x: st.x, y: st.y + await evaluate('scrollY'), width: st.w, height: st.h })
      }
      if (dir > 0 && lang === 'bg' && [.5, .6].some(x => Math.abs(x - r) < 1e-6)) await frame(`title-full-${lang}-h${i}-r${r.toFixed(2)}`, `${lang.toUpperCase()} ${ids[i - 1]} → ${ids[i]}, ${Math.round(r * 100)}% (viewport)`)
    }
  }
  data[`title-${lang}`] = samples
  const frag = samples.filter(s => s.fragments > 0)
  check('title', `no clipped title fragment at any sampled hand-over position (${lang})`, frag.length === 0, { count: frag.length, of: samples.length, at: frag.slice(0, 6).map(s => ({ h: s.handover, r: s.r, f: s.fragmentDetail })) })
  const mismatch = samples.filter(s => s.shownName !== null && s.shownGroup !== null && s.shownName !== s.shownGroup)
  check('title', `the visible name and text group always belong to the same area (${lang})`, mismatch.length === 0, mismatch.slice(0, 4))
  const ahead = samples.filter(s => s.shownName !== null && s.shownName > 0 && s.photos[s.shownName] < .5)
  check('title', `a name is never shown before its photograph has mostly arrived (${lang})`, ahead.length === 0, ahead.slice(0, 4).map(s => ({ h: s.handover, r: s.r, name: s.shownName, photo: s.photos })))
  const settled = samples.filter(s => s.r === 1 && s.dir > 0)
  check('title', `each settled area shows its full name, group and photograph (${lang})`, settled.every(s => s.shownName === s.handover && s.shownGroup === s.handover && s.active === s.handover && s.names[s.handover] > .99), settled.map(s => ({ h: s.handover, names: s.names, active: s.active })))

  // ---------------- B. Elenite → Nessebar pause → evening.
  const geo = await evaluate(`(() => { const y = e => e.getBoundingClientRect().top + scrollY; const t = __q('.coast-route__track'), p = __q('.place-story'), pc = __q('.place-story__layout'), e = __q('.plan-teaser'), ph = __q('.plan-teaser__photo'), c = __q('.plan-teaser__copy');
    return { trackEnd: y(t) + t.offsetHeight, pauseTop: y(p), pauseH: p.offsetHeight, contentTop: y(pc), contentH: pc.offsetHeight, eveningTop: y(e), eveningH: e.offsetHeight, photoTop: y(ph), copyTop: y(c), vh: innerHeight } })()`)
  data[`geometry-${lang}`] = geo
  const ys = []
  for (let y = geo.pauseTop - 900; y <= geo.copyTop - 300; y += 60) ys.push(Math.round(y))
  const flat = []
  for (const y of ys) {
    await evaluate(`__to(${y})`); await sleep(110)
    const sy = await evaluate('scrollY')
    const rs = await rows(await png({ x: 0, y: sy + 69, width: 1425, height: 900 - 69 }))
    // A row is "flat" when it carries no text, line or photographic detail across its width.
    const isFlat = rs.map(([, sd]) => sd < .004)
    let run = 0, longest = 0; for (const f of isFlat) { run = f ? run + 1 : 0; longest = Math.max(longest, run) }
    flat.push({ y: sy, flatShare: +(isFlat.filter(Boolean).length / isFlat.length).toFixed(3), longestFlatRun: longest })
  }
  data[`flat-${lang}`] = flat
  // Brightness down a text-free column (x 1250–1350) from the twilight through the photograph's
  // top into the evening: the sharpest 6 px step marks any straight edge; the window spans the
  // pause foot, the photograph's top and the end of the pause section (both builds).
  const pauseEnd = geo.pauseTop + geo.pauseH
  const w0 = Math.min(geo.photoTop, pauseEnd) - 180, w1 = Math.max(geo.photoTop, pauseEnd) + 180
  const profile = []
  for (let y = w0; y < w1; y += 700) {
    await evaluate(`__to(${Math.round(y - 100)})`); await sleep(200)
    const sy = await evaluate('scrollY')
    const rr = await rows(await png({ x: 1250, y: sy + 69, width: 100, height: 831 }))
    rr.forEach(([m], i) => { const dy = sy + 69 + i; if (dy >= w0 && dy < w1 && !profile.some(p => p.y === dy)) profile.push({ y: dy, m }) })
  }
  profile.sort((p, q) => p.y - q.y)
  const avg = (a, b) => { const s = profile.filter(p => p.y >= a && p.y < b); return s.reduce((t, p) => t + p.m, 0) / Math.max(1, s.length) }
  let maxStep = 0, at = null
  for (let y = w0; y < w1 - 12; y += 6) { const d = Math.abs(avg(y + 6, y + 12) - avg(y, y + 6)); if (d > maxStep) { maxStep = d; at = y } }
  data[`seam-${lang}`] = { photoTop: geo.photoTop, pauseEnd, maxStep6px: +maxStep.toFixed(4), atFromPhotoTop: at === null ? null : Math.round(at - geo.photoTop), rows: profile.filter((_, i) => i % 12 === 0).map(p => [Math.round(p.y - geo.photoTop), +p.m.toFixed(4)]) }
  // Frames at identical document offsets from the end of the coast track (the same in both builds).
  for (const d of [-600, -300, 0, 300, 600, 900, 1200]) {
    await evaluate(`__to(${geo.trackEnd + d})`); await sleep(350)
    await frame(`abs-${lang}-${d}`, `${lang.toUpperCase()} track end ${d >= 0 ? '+' : ''}${d}px`)
  }
  // Frames at the same document positions before and after: Elenite exit, pause, photo entrance.
  for (const [name, y, label] of [['exit', geo.trackEnd - 600, 'Elenite stage leaving'], ['pause-enter', geo.contentTop - 650, 'pause entering'], ['pause', geo.contentTop + geo.contentH / 2 - 450, 'pause centred'], ['evening-enter', geo.photoTop - 520, 'night photograph entering'], ['evening', geo.photoTop - 120, 'evening arriving']]) {
    await evaluate(`__to(${Math.round(y)})`); await sleep(350)
    await frame(`end-${lang}-${name}`, `${lang.toUpperCase()} ${label} (y ${Math.round(y)})`)
  }
}
data.errors = await evaluate('__errors')
fs.writeFileSync(path.join(outDir, `${tag}.json`), JSON.stringify({ base: BASE, tag, results, data, frames: frames.map(f => ({ name: f.name, label: f.label })) }, null, 1))
console.log(tag, JSON.stringify({ passed: results.filter(r => r.pass).length, total: results.length }))
for (const lang of ['bg', 'en']) console.log(lang, 'geometry', JSON.stringify(data[`geometry-${lang}`]), 'maxFlatShare', Math.max(...data[`flat-${lang}`].map(f => f.flatShare)), 'longestFlatRun', Math.max(...data[`flat-${lang}`].map(f => f.longestFlatRun)), 'seam', JSON.stringify({ ...data[`seam-${lang}`], rows: undefined }))
b.close()
