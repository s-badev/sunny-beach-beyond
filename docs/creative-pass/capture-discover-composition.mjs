// Captures the /discover page for before/after comparison and records the per-view facts the
// redesign is judged by: records per area filter, loaded photograph resolution against its displayed
// size, and horizontal overflow.
// Usage: BASE=http://127.0.0.1:4173 node docs/creative-pass/capture-discover-composition.mjs <tag> <frameDir> [dpr]
import fs from 'node:fs'
import path from 'node:path'
import { browser, sleep } from './browser.mjs'

const BASE = process.env.BASE || 'http://127.0.0.1:4173'
const [tag = 'run', frameDir, dprArg] = process.argv.slice(2)
const dpr = Number(dprArg || 1)
const outDir = path.join(process.cwd(), 'docs/creative-pass/discover-composition')
fs.mkdirSync(outDir, { recursive: true }); fs.mkdirSync(frameDir, { recursive: true })
const b = await browser()
const { send } = b
const evaluate = async e => { try { return await b.evaluate(e) } catch (err) { throw new Error(err.message + ' in: ' + e.slice(0, 160)) } }
let visit = 0
async function open(width, height, lang, route) {
  await send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: dpr, mobile: width < 768 })
  const id = (await send('Page.addScriptToEvaluateOnNewDocument', { source: `try{localStorage.setItem('sunny-beach-language','${lang}')}catch{}` })).identifier
  await send('Page.navigate', { url: 'about:blank' }); await sleep(100)
  await send('Page.navigate', { url: `${BASE}${route}${route.includes('?') ? '&' : '?'}c=${++visit}` })
  await b.wait("document.querySelector('h1') && !document.querySelector('.app-loading')", 15000)
  await send('Page.removeScriptToEvaluateOnNewDocument', { identifier: id })
  // Let lazy photographs in view load, then settle.
  await sleep(900)
}
const shot = async (name, full = false) => {
  const p = { format: 'jpeg', quality: 72 }
  if (full) {
    const m = await send('Page.getLayoutMetrics')
    p.captureBeyondViewport = true
    p.clip = { x: 0, y: 0, width: m.cssContentSize.width, height: Math.min(m.cssContentSize.height, 9000), scale: dpr > 1 ? .5 : 1 }
  }
  const r = await send('Page.captureScreenshot', p)
  fs.writeFileSync(path.join(frameDir, `${tag}-${name}.jpg`), Buffer.from(r.data, 'base64'))
}
const views = ['areas', 'beaches', 'places', 'night']
const areas = ['all', 'sunny-beach', 'nessebar', 'sveti-vlas', 'elenite']
const data = { base: BASE, tag, dpr, counts: {}, photos: [], overflow: [] }
for (const lang of dpr > 1 ? ['en'] : ['en', 'bg']) for (const [w, h] of [[1440, 900], [390, 844]]) {
  for (const view of views) {
    await open(w, h, lang, `/discover?view=${view}`)
    await shot(`${lang}-${w}-${view}-first`)
    // Scroll through so every lazy photograph loads before measuring and the full-page capture.
    const total = await evaluate('document.documentElement.scrollHeight')
    for (let y = 0; y < total; y += h * .8) { await evaluate(`scrollTo({ top: ${y}, behavior: 'instant' })`); await sleep(180) }
    await evaluate(`scrollTo({ top: 0, behavior: 'instant' })`); await sleep(400)
    if (dpr === 1) await shot(`${lang}-${w}-${view}-full`, true)
    // naturalWidth of a srcset image is density-corrected; decode the loaded file alone for its real pixels.
    const photos = await evaluate(`(async () => { const out = []; for (const i of document.querySelectorAll('.guide-page--discover img')) { const r = i.getBoundingClientRect(); if (!r.width || !i.currentSrc) continue; const f = new Image(); f.src = i.currentSrc; try { await f.decode() } catch {} const card = i.closest('.discover-result'); out.push({ where: card ? card.id.replace('guide-trigger-', '') : (i.closest('header') ? 'intro' : i.closest('nav') ? 'view-control' : 'other'), src: i.currentSrc.split('/').pop(), fileWidth: f.naturalWidth, fileHeight: f.naturalHeight, cssWidth: Math.round(r.width), cssHeight: Math.round(r.height), dpr: devicePixelRatio, density: +(Math.min(f.naturalWidth / r.width, f.naturalHeight / r.height) / devicePixelRatio).toFixed(2) }) } return out })()`)
    for (const p of photos) data.photos.push({ lang, width: w, view, ...p })
    data.overflow.push({ lang, width: w, view, ...await evaluate('({ sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth, iw: innerWidth })') })
    if (lang === 'en' && w === 1440 && dpr === 1) {
      data.counts[view] = {}
      for (const area of view === 'areas' ? ['all'] : areas) {
        await open(w, h, lang, `/discover?view=${view}${area === 'all' ? '' : '&area=' + area}`)
        data.counts[view][area] = await evaluate(`document.querySelectorAll('.discover-result').length`)
      }
      data.counts[view].ids = await evaluate(`(async () => { return [] })()`)
    }
  }
}
fs.writeFileSync(path.join(outDir, `capture-${tag}${dpr > 1 ? '-dpr' + dpr : ''}.json`), JSON.stringify(data, null, 1))
console.log(tag, 'dpr', dpr, JSON.stringify(data.counts), 'overflow', data.overflow.map(o => `${o.lang}${o.width}${o.view[0]}:${o.sw}/${o.cw}`).join(' '))
b.close()
