// Plan "A drink in the area" verification. Headless Chrome over CDP, no dependencies.
// AFTER = working-tree build on :4787, BEFORE = clean build of c6d1060 on :4788 (captures only).
// Usage: node docs/creative-pass/verify-plan-venues.mjs
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { spawn } from 'node:child_process'

const AFTER = 'http://localhost:4787'
const BEFORE = 'http://localhost:4788'
const outDir = path.join(process.cwd(), 'docs/creative-pass')

// Expected values are written out here, independently of src/data/planVenues.ts.
const expected = {
  beach: [['Palm Beach Bar & Grill', 'Слънчев бряг', 'Sunny Beach'], ['Beach Bar KIMBO', 'Слънчев бряг', 'Sunny Beach']],
  'old-town': [['Sale Marino', 'Стария Несебър', 'Old Nessebar']],
  sunset: [['NOTI Piano Bar', 'Свети Влас', 'Sveti Vlas'], ['Soul Beach', 'Свети Влас', 'Sveti Vlas']],
  night: [['The Funny Pub', 'Слънчев бряг', 'Sunny Beach'], ['Bedroom Beach Club', 'Слънчев бряг', 'Sunny Beach']],
}
const saleMarinoAddress = 'ул. „Жана Чимбулева“ 6, Стария Несебър'
const copy = {
  en: { title: 'A drink in the area', note: 'Venues are seasonal — check opening hours and prices on site.', open: 'Open in Google Maps', search: 'search' },
  bg: { title: 'За по питие в района', note: 'Заведенията работят сезонно — провери на място работното време и цените.', open: 'Отвори в Google Maps', search: 'търсене' },
}
const mapsUrl = (name, enArea) => 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(`${name} ${enArea} Bulgaria`)

const userData = fs.mkdtempSync(path.join(os.tmpdir(), 'sunny-venues-'))
const chrome = spawn('C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe', [
  '--headless=new', '--no-sandbox', '--disable-gpu', '--disable-extensions', '--no-first-run',
  '--remote-debugging-port=0', '--user-data-dir=' + userData,
  '--host-resolver-rules=MAP fonts.googleapis.com ~NOTFOUND,MAP fonts.gstatic.com ~NOTFOUND',
  'about:blank',
], { stdio: 'ignore', windowsHide: true })
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
const portFile = path.join(userData, 'DevToolsActivePort')
let port
for (let i = 0; i < 100 && !port; i++) {
  if (fs.existsSync(portFile)) port = Number(fs.readFileSync(portFile, 'utf8').split(/\r?\n/)[0])
  else await sleep(100)
}
const targets = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json()
const ws = new WebSocket(targets.find((t) => t.type === 'page').webSocketDebuggerUrl)
await new Promise((res, rej) => { ws.addEventListener('open', res, { once: true }); ws.addEventListener('error', rej, { once: true }) })
let id = 0
const pending = new Map()
ws.addEventListener('message', (e) => { const m = JSON.parse(e.data); if (m.id && pending.has(m.id)) { pending.get(m.id)(m); pending.delete(m.id) } })
const send = (method, params = {}) => new Promise((res) => { const i = ++id; pending.set(i, res); ws.send(JSON.stringify({ id: i, method, params })) })
const evaluate = async (expr) => (await send('Runtime.evaluate', { expression: expr, awaitPromise: true, returnByValue: true })).result?.result?.value
async function waitFor(expr, ms = 5000) {
  for (let t = 0; t < ms; t += 50) { if (await evaluate(expr)) return true; await sleep(50) }
  return false
}
const ready = `document.readyState === 'complete' && !!document.querySelector('.guide-page--plan #plan-example-title')`
async function go(base, url) { await send('Page.navigate', { url: base + url }); await waitFor(ready); await sleep(700) }
async function viewport(width) {
  const height = width < 768 ? 780 : 900
  await send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: width < 768 })
}
async function reducedMotion(on) {
  await send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: on ? 'reduce' : 'no-preference' }] })
}
async function setLanguage(base, lang) {
  await send('Page.navigate', { url: base + '/plan' }); await waitFor(ready)
  await evaluate(`localStorage.setItem('sunny-beach-language', '${lang}')`)
}
const clickTab = (rhythm) => evaluate(`document.querySelector('.guide-page__tabs--rhythm a[href="/plan?rhythm=${rhythm}"]').click()`)

const results = []
const check = (name, pass, detail) => {
  results.push({ name, pass: !!pass, ...(detail === undefined ? {} : { detail }) })
  console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${detail === undefined ? '' : '  — ' + (typeof detail === 'string' ? detail : JSON.stringify(detail))}`)
}

const readVenues = `(() => {
  const s = document.querySelector('.guide-venues'); if (!s) return null
  const list = s.querySelector('.guide-venues__list'), lr = list.getBoundingClientRect()
  return {
    title: s.querySelector('h2')?.textContent, note: s.querySelector('.guide-venues__note')?.textContent,
    noTranslate: s.hasAttribute('data-no-translate'), beforeCoast: document.querySelector('#map')?.previousElementSibling === s,
    lists: s.querySelectorAll('.guide-venues__list').length, rhythm: list.dataset.rhythm, count: list.dataset.count,
    list: { w: Math.round(lr.width), h: Math.round(lr.height), top: Math.round(lr.top) },
    items: [...list.children].map((li) => { const r = li.getBoundingClientRect(), a = li.querySelector('a'), ar = a.getBoundingClientRect(), area = li.querySelector('.guide-venues__area')
      return { name: li.querySelector('h3')?.textContent, area: area?.textContent, areaLang: area?.getAttribute('lang'), description: li.querySelector('.guide-venues__detail p')?.textContent,
        href: a.getAttribute('href'), kind: a.dataset.mapsKind, target: a.getAttribute('target'), text: a.textContent.replace(/\\s*\\u2197\\s*$/, '').trim(), label: a.getAttribute('aria-label'),
        rect: { x: Math.round(r.left), y: Math.round(r.top), w: Math.round(r.width), h: Math.round(r.height), bottom: Math.round(r.bottom) }, link: { w: Math.round(ar.width), h: Math.round(ar.height) } } }),
  }
})()`

async function checkState(lang, width, rhythm, label) {
  const v = await evaluate(readVenues)
  const exp = expected[rhythm]
  const c = copy[lang]
  const url = await evaluate(`location.pathname + location.search`)
  const current = await evaluate(`document.querySelector('.guide-page__tabs--rhythm [aria-current=page]')?.getAttribute('href')`)
  const tag = `${label} ${lang.toUpperCase()} ${width} ${rhythm}`
  check(`${tag}: URL and active tab`, url === `/plan?rhythm=${rhythm}` && current === url, { url, current })
  if (!v) return check(`${tag}: venue section present`, false)
  check(`${tag}: ${exp.length} venue(s), expected names in order`, v.lists === 1 && v.rhythm === rhythm && v.items.length === exp.length && v.items.every((it, i) => it.name === exp[i][0]), v.items.map((i) => i.name))
  check(`${tag}: title, note, data-no-translate, placed before coast links`, v.title === c.title && v.note === c.note && v.noTranslate && v.beforeCoast)
  v.items.forEach((it, i) => {
    const [name, bgArea, enArea] = exp[i]
    const area = lang === 'bg' ? bgArea : enArea
    const shown = name === 'Sale Marino' ? saleMarinoAddress : area
    check(`${tag}: ${name} locality/address`, it.area === shown && (name !== 'Sale Marino' || lang === 'bg' || it.areaLang === 'bg'), { area: it.area, lang: it.areaLang })
    check(`${tag}: ${name} Maps link`, it.href === mapsUrl(name, enArea) && it.kind === 'search' && it.target === null && it.text === c.open
      && it.label === `${c.open} — ${c.search}: ${name}, ${area}` && it.label.startsWith(it.text) && it.link.h >= 44 && it.link.w >= 44, { href: it.href, label: it.label, size: it.link })
  })
  // Layout: no empty reserved slots.
  const [a, b] = v.items
  if (v.items.length === 1) {
    check(`${tag}: single venue fills the row, no reserved space`, a.rect.w === v.list.w && Math.abs(v.list.h - a.rect.h) <= 2, { list: v.list, item: a.rect })
  } else if (width >= 768) {
    check(`${tag}: two balanced columns`, a.rect.y === b.rect.y && Math.abs(a.rect.w - b.rect.w) <= 1 && a.rect.w < v.list.w / 2 && Math.abs(v.list.h - Math.max(a.rect.h, b.rect.h)) <= 2, { list: v.list, a: a.rect, b: b.rect })
  } else {
    check(`${tag}: stacked on mobile`, b.rect.y >= a.rect.bottom && a.rect.w === v.list.w && b.rect.w === v.list.w, { a: a.rect, b: b.rect })
  }
  const overflow = await evaluate(`document.documentElement.scrollWidth - innerWidth`)
  check(`${tag}: no horizontal overflow`, overflow <= 0, overflow)
  return v
}

async function capture(base, name, lang, width, rhythm) {
  await viewport(width); await setLanguage(base, lang); await go(base, `/plan?rhythm=${rhythm}`); await sleep(600)
  const box = await evaluate(`(() => { const it = document.querySelector('.guide-itinerary').getBoundingClientRect(), co = document.querySelector('#map .guide-coast-links__heading').getBoundingClientRect()
    return { y: Math.round(it.bottom + scrollY - 140), bottom: Math.round(co.bottom + scrollY + 40) } })()`)
  const shot = await send('Page.captureScreenshot', { format: 'jpeg', quality: 68, captureBeyondViewport: true, clip: { x: 0, y: box.y, width, height: box.bottom - box.y, scale: 1 } })
  const file = path.join(outDir, name)
  fs.writeFileSync(file, Buffer.from(shot.result.data, 'base64'))
  return { file: path.relative(process.cwd(), file).replaceAll('\\', '/'), bytes: fs.statSync(file).size, clipHeight: box.bottom - box.y }
}

await send('Page.enable'); await send('Runtime.enable')

// 1. Four rhythms x BG/EN x 360/1440 via URL params.
for (const width of [360, 1440]) {
  await viewport(width)
  for (const lang of ['bg', 'en']) {
    await setLanguage(AFTER, lang)
    for (const rhythm of Object.keys(expected)) { await go(AFTER, `/plan?rhythm=${rhythm}`); await checkState(lang, width, rhythm, 'URL') }
  }
}

// 2. Unknown rhythm, refresh, back/forward, rapid changes (EN 1440).
await viewport(1440); await setLanguage(AFTER, 'en')
await go(AFTER, '/plan?rhythm=bogus')
check('Unknown rhythm falls back to beach venues', (await evaluate(`document.querySelector('.guide-venues__list')?.dataset.rhythm`)) === 'beach')
await go(AFTER, '/plan?rhythm=night'); await send('Page.reload'); await waitFor(ready); await sleep(700)
await checkState('en', 1440, 'night', 'Refresh')
await go(AFTER, '/plan?rhythm=beach')
await clickTab('sunset'); await sleep(700); await clickTab('night'); await sleep(700)
await evaluate('history.back()'); await sleep(900); await checkState('en', 1440, 'sunset', 'Back')
await evaluate('history.forward()'); await sleep(900); await checkState('en', 1440, 'night', 'Forward')
await go(AFTER, '/plan?rhythm=beach')
for (const r of ['old-town', 'sunset', 'night', 'old-town', 'sunset']) { await clickTab(r); await sleep(30) }
await sleep(1200)
const settled = await evaluate(`({ images: document.querySelectorAll('.guide-itinerary__photo img').length, img: document.querySelector('.guide-itinerary__photo img')?.getAttribute('src'), title: document.querySelector('#plan-example-title')?.textContent,
  opacity: [document.querySelector('.guide-itinerary__photo img'), document.querySelector('.guide-itinerary__content > div'), document.querySelector('.guide-venues__list')].map((el) => getComputedStyle(el).opacity).join('/'),
  venuesTransform: getComputedStyle(document.querySelector('.guide-venues__list')).transform })`)
check('Rapid changes settle on the latest rhythm (one photo, sunset itinerary, all fully opaque)', settled.images === 1 && settled.img.includes('coast-marina') && settled.title === 'Sunset & Dinner Route'
  && settled.opacity === '1/1/1' && settled.venuesTransform === 'none', settled)
await checkState('en', 1440, 'sunset', 'Rapid')

// 3. Motion: sample every frame for 800 ms after a rhythm change, only frames where the new rhythm is rendered.
const sampleTransition = (to) => evaluate(`new Promise((resolve) => {
  document.querySelector('.guide-page__tabs--rhythm a[href="/plan?rhythm=${to}"]').click()
  const start = performance.now(), frames = []
  const tick = () => {
    const ul = document.querySelector('.guide-venues__list'), it = document.querySelector('.guide-itinerary__content > div')
    if (ul?.dataset.rhythm === '${to}') frames.push({ t: Math.round(performance.now() - start), venues: +getComputedStyle(ul).opacity, itinerary: +getComputedStyle(it).opacity, venuesTransform: getComputedStyle(ul).transform })
    if (performance.now() - start < 800) requestAnimationFrame(tick); else resolve(frames)
  }
  requestAnimationFrame(tick)
})`)
const summarize = (frames) => ({ frames: frames.length, firstAt: frames[0]?.t, minVenues: Math.min(...frames.map((f) => f.venues)), minItinerary: Math.min(...frames.map((f) => f.itinerary)),
  animatedFrames: frames.filter((f) => f.venues < 1 || f.itinerary < 1 || f.venuesTransform !== 'none').length, final: frames.at(-1) })
await go(AFTER, '/plan?rhythm=beach')
const mid = summarize(await sampleTransition('night'))
check('Transition animates yet itinerary and venues never drop below 0.72 opacity, ending at 1', mid.frames > 10 && mid.animatedFrames > 0 && mid.minVenues >= 0.72 && mid.minItinerary >= 0.72
  && mid.final.venues === 1 && mid.final.itinerary === 1, mid)
await reducedMotion(true)
await go(AFTER, '/plan?rhythm=beach')
const rm = summarize(await sampleTransition('sunset'))
check('Reduced motion: every sampled frame already shows the final state', rm.frames > 10 && rm.animatedFrames === 0, rm)
await reducedMotion(false)

// 4. Keyboard: Tab from the last rhythm tab reaches the Maps links with a visible focus ring.
await go(AFTER, '/plan?rhythm=beach')
await evaluate(`document.querySelector('.guide-page__tabs--rhythm a:last-child').focus()`)
const focused = []
for (let i = 0; i < 20 && focused.length < 2; i++) {
  await send('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Tab', code: 'Tab', windowsVirtualKeyCode: 9 })
  await send('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Tab', code: 'Tab', windowsVirtualKeyCode: 9 })
  const f = await evaluate(`(() => { const a = document.activeElement; if (!a?.closest('.guide-venues')) return null; const s = getComputedStyle(a)
    return { label: a.getAttribute('aria-label'), outline: s.outlineStyle + ' ' + s.outlineWidth, visible: a.matches(':focus-visible') } })()`)
  if (f) focused.push(f)
}
check('Keyboard reaches both Maps links in order with a 3px focus-visible outline', focused.length === 2 && focused.every((f) => f.visible && f.outline === 'solid 3px')
  && focused[0].label.includes('Palm Beach') && focused[1].label.includes('KIMBO'), focused)

// 5. BackToTop never covers a Maps link or footer control.
for (const width of [360, 1440]) {
  await viewport(width)
  for (const rhythm of ['beach', 'old-town']) {
    await go(AFTER, `/plan?rhythm=${rhythm}`)
    const hits = []
    const n = await evaluate(`document.querySelectorAll('.guide-venues a').length`)
    for (let i = 0; i < n; i++) {
      for (const block of ['center', 'end']) {
        await evaluate(`document.querySelectorAll('.guide-venues a')[${i}].scrollIntoView({ block: '${block}' })`); await sleep(250)
        hits.push(await evaluate(`(() => { const a = document.querySelectorAll('.guide-venues a')[${i}].getBoundingClientRect(), b = document.querySelector('.back-to-top')?.getBoundingClientRect()
          return { block: '${block}', button: !!b, overlap: !!b && !(b.right <= a.left || b.left >= a.right || b.bottom <= a.top || b.top >= a.bottom) } })()`))
      }
    }
    await evaluate('window.scrollTo(0, document.documentElement.scrollHeight)'); await sleep(400)
    const footer = await evaluate(`(() => { const b = document.querySelector('.back-to-top')?.getBoundingClientRect(); if (!b) return { button: false, overlap: false }
      return { button: true, overlap: [...document.querySelectorAll('footer a, footer button')].some((el) => { const r = el.getBoundingClientRect(); return !(b.right <= r.left || b.left >= r.right || b.bottom <= r.top || b.top >= r.bottom) }) } })()`)
    check(`BackToTop ${width} ${rhythm}: no overlap with Maps links or footer controls`, hits.every((h) => !h.overlap) && !footer.overlap, { shownAtLinks: hits.filter((h) => h.button).length + '/' + hits.length, footer })
  }
}

// 6. No unverified KIMBO address/landmark, no Maps embed, script or API key.
const dom = await evaluate(`(() => { const html = document.documentElement.outerHTML
  return { kimboStreet: /Крайбрежна|Kraibrezhna/i.test(html), glarus: /Glarus|Гларус/i.test(html), iframes: document.querySelectorAll('iframe').length, mapsScript: [...document.scripts].some((s) => /maps\\.googleapis|google\\.com\\/maps/.test(s.src)), apiKey: /key=AIza/.test(html) } })()`)
check('No KIMBO street/Glarus text, iframe, Maps script or API key in the page', !dom.kimboStreet && !dom.glarus && !dom.iframes && !dom.mapsScript && !dom.apiKey, dom)

// 7. Before/after captures (4 matching pairs = 8 JPEGs). BEFORE is the real c6d1060 build, not a reconstruction.
const captures = []
for (const [lang, width, rhythm] of [['en', 1440, 'beach'], ['en', 1440, 'old-town'], ['bg', 360, 'old-town'], ['bg', 360, 'night']]) {
  for (const [stage, base] of [['before', BEFORE], ['after', AFTER]]) {
    captures.push({ stage, lang, width, rhythm, ...(await capture(base, `plan-venues-${stage}-${rhythm}-${lang}-${width}.jpg`, lang, width, rhythm)) })
  }
  if (lang === 'en') await setLanguage(AFTER, 'en')
}
const beforeHasVenues = await (async () => { await go(BEFORE, '/plan?rhythm=beach'); return evaluate(`!!document.querySelector('.guide-venues')`) })()
check('BEFORE build (c6d1060) has no venue section', !beforeHasVenues)
captures.forEach((c) => console.log(`captured ${c.file} (${c.bytes} bytes)`))

const failed = results.filter((r) => !r.pass).length
fs.writeFileSync(path.join(outDir, 'plan-venues-verification.json'), JSON.stringify({
  date: new Date().toISOString(), after: AFTER + ' (vite preview, working tree)', before: BEFORE + ' (vite preview, clean c6d1060 export)',
  passed: results.length - failed, failed, results, captures,
}, null, 2) + '\n')
console.log(`\n${results.length - failed}/${results.length} passed`)
ws.close(); chrome.kill()
try { fs.rmSync(userData, { recursive: true, force: true }) } catch { /* Chrome may still hold files */ }
process.exit(failed ? 1 : 0)
