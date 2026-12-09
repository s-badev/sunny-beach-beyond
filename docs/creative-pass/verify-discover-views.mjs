// Focused production-preview verification for the Discover Beaches / Places / Evening views and their
// compact details. Run after `npm.cmd run build` and `npx vite preview --host 127.0.0.1 --port 4173`.
// `node docs/creative-pass/verify-discover-views.mjs` writes docs/creative-pass/discover-views/verification.json
// plus frame sheets (opening/closing of the Evening detail, paused and recorded).
import fs from 'node:fs'
import path from 'node:path'
import sharp from 'sharp'
import { browser, sleep } from './browser.mjs'

const base = 'http://127.0.0.1:4173'
const dir = path.join(process.cwd(), 'docs/creative-pass/discover-views')
fs.mkdirSync(dir, { recursive: true })
const report = { checkedAt: new Date().toISOString(), profile: 'Chrome headless (new), production preview, no throttling', checks: [], contrast: [], densities: [], frames: [] }
const check = (name, pass, actual) => { report.checks.push({ name, pass: !!pass, actual }); if (!pass) console.error('FAIL', name, JSON.stringify(actual)?.slice(0, 600)) }
const b = await browser()
const views = ['beaches', 'places', 'night']
const media = value => b.send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value }] })
const size = (width, height = width < 768 ? 844 : 900, dpr = 1) => b.send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: dpr, mobile: width < 768 })
const go = async (route, lang) => { await b.nav(base + route); if (lang) await b.lang(lang) }
const loadAll = async () => {
  const total = await b.evaluate('document.documentElement.scrollHeight')
  for (let y = 0; y < total; y += 400) { await b.evaluate(`scrollTo({ top: ${y}, behavior: 'instant' })`); await sleep(40) }
  // The Evening strip's lazy photographs load only when swiped into view: swipe through it once.
  await b.evaluate(`(async () => { const s = document.querySelector('.discover-results[data-view="night"] .discover-rest'); if (!s || getComputedStyle(s).overflowX !== 'auto') return; s.scrollIntoView({ block: 'center', behavior: 'instant' }); for (let x = 0; x <= s.scrollWidth; x += 120) { s.scrollLeft = x; await new Promise(r => setTimeout(r, 40)) } s.scrollLeft = 0 })()`)
  await b.wait(`[...document.querySelectorAll('.discover-results .media-slot img')].every(i => i.complete)`)
  await b.evaluate(`scrollTo({ top: 0, behavior: 'instant' })`)
}
const clean = () => b.evaluate(`!document.querySelector('.discover-dialog__compact-flight') && !document.querySelector('[data-compact-opening], [data-compact-closing]') && !document.getAnimations().some(a => String(a.id).startsWith('compact-'))`)
const rgb = c => { const v = c.match(/[\d.]+/g).slice(0, 3).map(Number); return c.startsWith('color(') ? v.map(x => x * 255) : v }
const lum = c => c.map(v => { v /= 255; return v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4 }).reduce((sum, value, i) => sum + value * [.2126, .7152, .0722][i], 0)
const ratio = (a, c) => { const v = [lum(a), lum(c)].sort((x, y) => y - x); return (v[0] + .05) / (v[1] + .05) }

// Minimum contrast of visible text against the rendered pixels behind it (text hidden; filled controls keep their fill).
async function contrast(where, selectors) {
  const items = await b.evaluate(`(() => { const out = []; for (const [name, selector] of ${JSON.stringify(Object.entries(selectors))}) document.querySelectorAll(selector).forEach((e, i) => {
    const header = e.closest('dialog') ? 0 : document.querySelector('.coast-nav')?.getBoundingClientRect().bottom ?? 0
    const r = e.getBoundingClientRect(), port = (e.closest('.discover-rest[data-count]') && getComputedStyle(e.closest('.discover-rest')).overflowX === 'auto' ? e.closest('.discover-rest') : e.closest('.discover-dialog__content'))?.getBoundingClientRect() ?? { top: 0, bottom: innerHeight, left: 0, right: innerWidth }
    const top = Math.max(header, r.top, port.top), bottom = Math.min(innerHeight, r.bottom, port.bottom), left = Math.max(0, r.left, port.left ?? 0), right = Math.min(innerWidth, r.right, port.right ?? innerWidth)
    if (bottom - top < 4 || right - left < 4 || getComputedStyle(e).visibility === 'hidden') return
    out.push({ name: name + (i ? '#' + i : ''), color: getComputedStyle(e).color, x: left, y: top, w: right - left, h: bottom - top, font: parseFloat(getComputedStyle(e).fontSize), inset: Math.max(2, parseFloat(getComputedStyle(e).borderTopLeftRadius) || 0) })
  }); return out })()`)
  await b.evaluate(`for (const [name, s] of ${JSON.stringify(Object.entries(selectors))}) document.querySelectorAll(s).forEach(e => { e.dataset.verifyHide = '1'; if (['plan', 'chip', 'bar'].includes(name)) e.style.setProperty('color', 'transparent', 'important'); else e.style.visibility = 'hidden' }); document.querySelectorAll('.back-to-top').forEach(e => { e.dataset.verifyHide = '1'; e.style.visibility = 'hidden' })`)
  await sleep(60)
  const shot = await b.send('Page.captureScreenshot', { format: 'png' })
  await b.evaluate(`document.querySelectorAll('[data-verify-hide]').forEach(e => { e.style.removeProperty('color'); e.style.removeProperty('visibility'); delete e.dataset.verifyHide })`)
  const { data, info } = await sharp(Buffer.from(shot.data, 'base64')).removeAlpha().raw().toBuffer({ resolveWithObject: true })
  const k = info.width / await b.evaluate('innerWidth')
  for (const item of items) {
    let minimum = Infinity
    // Rounded controls are sampled inside their curve, not at the photo pixels beyond their corners.
    for (let y = item.y + item.inset; y < item.y + item.h - item.inset + 1; y += 3) for (let x = item.x + item.inset; x < item.x + item.w - item.inset + 1; x += 3) {
      const px = Math.floor(x * k), py = Math.floor(y * k)
      if (px < 0 || py < 0 || px >= info.width || py >= info.height) continue
      const i = (py * info.width + px) * 3
      minimum = Math.min(minimum, ratio(rgb(item.color), [data[i], data[i + 1], data[i + 2]]))
    }
    if (minimum < Infinity) report.contrast.push({ where, name: item.name, color: item.color, font: item.font, min: +minimum.toFixed(2) })
  }
}
const resultText = { eyebrow: '.discover-results .discover-result__label', title: '.discover-results .discover-result__title', summary: '.discover-results .discover-result__summary', action: '.discover-results .discover-result__action', area: '.discover-place-group__area', chip: '.discover-results .media-slot__kind', count: '.discover-count' }

try {
  // ---------- Settled views: BG/EN 390 and 1440; spot checks at 768 and 1920 ----------
  for (const [lang, width] of [['bg', 390], ['en', 390], ['bg', 1440], ['en', 1440], ['en', 768], ['bg', 1920]]) {
    const tag = `${lang}/${width}`
    await size(width)
    await media('reduce')
    for (const view of views) {
      await go(`/discover?view=${view}`, lang)
      await loadAll()
      const state = await b.evaluate(`(() => {
        const field = document.querySelector('.discover-field'), results = [...document.querySelectorAll('.discover-results .discover-result')]
        const texts = [...field.querySelectorAll('*')].filter(e => [...e.childNodes].some(n => n.nodeType === 3 && n.textContent.trim()) && e.getClientRects().length && !e.closest('.discover-result__label') || e.matches?.('.discover-result__label') && getComputedStyle(e).clipPath === 'none')
        const chips = [...document.querySelectorAll('.discover-results .media-slot__kind')]
        return { overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth, count: results.length,
          minFont: Math.min(...texts.map(e => parseFloat(getComputedStyle(e).fontSize))),
          smallTargets: results.map(r => r.getBoundingClientRect()).filter(r => r.height < 44 || r.width < 44).length,
          actions: results.map(r => Math.round(r.querySelector('.discover-result__action').getBoundingClientRect().height)),
          chips: chips.length, illustrative: document.querySelectorAll('.discover-results .media-slot[data-kind="illustrative"]').length,
          truncatedChips: chips.filter(c => c.scrollWidth > c.clientWidth + .5).map(c => c.textContent),
          placeholdersShowing: [...document.querySelectorAll('.discover-results .media-slot')].filter(s => !s.querySelector('img')?.complete).length,
          strip: (() => { const r = document.querySelector('.discover-results[data-view="night"] .discover-rest'); return r ? { scroll: getComputedStyle(r).overflowX, scrollWidth: r.scrollWidth, clientWidth: r.clientWidth } : null })() }
      })()`)
      check(`${tag} ${view}: no page overflow; text >= 12 px; result targets >= 44 px`, state.overflow === 0 && state.minFont >= 12 && state.smallTargets === 0 && state.actions.every(h => h >= 44), state)
      check(`${tag} ${view}: every illustrative photo keeps its label, in full`, state.chips === state.illustrative && state.truncatedChips.length === 0, state)
      if (view === 'night') check(`${tag} night: programme is a native swipe strip on mobile, a row from 768`, width < 768 ? state.strip.scroll === 'auto' && state.strip.scrollWidth > state.strip.clientWidth : state.strip.scroll === 'visible', state.strip)
      // Contrast, scrolling through the whole view.
      const height = await b.evaluate('document.querySelector(".discover-field").getBoundingClientRect().bottom + scrollY')
      const top = await b.evaluate('document.querySelector(".discover-switch").getBoundingClientRect().top + scrollY')
      for (let y = top; y < height; y += (width < 768 ? 700 : 760)) {
        await b.evaluate(`scrollTo({ top: ${y}, behavior: 'instant' })`)
        await sleep(80)
        await contrast(`${tag} ${view} @${Math.round(y)}`, resultText)
      }
      // Keyboard: a visible 3 px ring on results.
      await b.evaluate(`scrollTo({ top: 0, behavior: 'instant' }); document.querySelector('.discover-results .discover-result').focus()`)
      await b.key('Tab', 'Tab', 9)
      const ring = await b.evaluate(`[...document.querySelectorAll('.discover-results .discover-result')].map(e => { e.focus({ preventScroll: true }); const c = getComputedStyle(e); return { visible: e.matches(':focus-visible'), width: parseFloat(c.outlineWidth), style: c.outlineStyle } })`)
      check(`${tag} ${view}: results show a 3 px solid focus ring`, ring.every(r => r.visible && r.width >= 3 && r.style === 'solid'), ring.filter(r => !(r.visible && r.width >= 3)).length)
    }
    // Compact details: one per view, settled; light, contrast, controls, sizes.
    for (const id of ['beach-elenite', 'place-pier', 'night-cocktails']) {
      const view = id.startsWith('beach') ? 'beaches' : id.startsWith('place') ? 'places' : 'night'
      await go(`/discover?view=${view}&detail=${id}`, lang)
      await b.wait(`!!document.querySelector('dialog[open]')`)
      await b.wait(`document.querySelector('dialog[open] .discover-dialog__media img')?.complete === true`)
      await sleep(200)
      const d = await b.evaluate(`(() => { const d = document.querySelector('dialog[open]'), p = d.querySelector('.discover-dialog__panel'), r = p.getBoundingClientRect(), vis = s => { const e = d.querySelector(s).getBoundingClientRect(); return e.top >= 0 && e.bottom <= innerHeight }
        const targets = [...d.querySelectorAll('button, a[href]')].filter(e => e.getClientRects().length).map(e => Math.round(e.getBoundingClientRect().height))
        const texts = [...d.querySelectorAll('*')].filter(e => [...e.childNodes].some(n => n.nodeType === 3 && n.textContent.trim()) && e.getClientRects().length && !e.closest('.discover-sr-only'))
        return { light: d.dataset.viewLight, presentation: d.dataset.presentation, panel: getComputedStyle(p).backgroundColor, width: Math.round(r.width), modal: d.matches(':modal'), focus: document.activeElement.className, closeVisible: vis('.discover-dialog__close'), planVisible: vis('.discover-dialog__plan'),
          minTarget: Math.min(...targets), minFont: Math.min(...texts.map(e => parseFloat(getComputedStyle(e).fontSize))), mask: getComputedStyle(d.querySelector('.discover-dialog__media .media-slot')).maskImage !== 'none', chip: (() => { const c = d.querySelector('.media-slot__kind'); return c ? c.scrollWidth <= c.clientWidth + .5 : null })(), overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth } })()`)
      const dark = lum(rgb(d.panel)) < .1
      check(`${tag} ${id}: compact detail in its view's light (${view})`, d.light === view && d.presentation === 'compact' && d.width <= 620 && d.modal && /discover-dialog__close/.test(d.focus) && (view === 'night') === dark && d.mask, d)
      check(`${tag} ${id}: controls >= 44 px and visible, text >= 12 px, label whole, no overflow`, d.minTarget >= 44 && d.closeVisible && d.planVisible && d.minFont >= 12 && d.chip !== false && d.overflow === 0, d)
      await contrast(`${tag} detail ${id}`, { title: 'dialog[open] #discover-dialog-title', lead: 'dialog[open] .discover-dialog__lead', text: 'dialog[open] .discover-dialog__copy p:not(.discover-dialog__lead)', plan: 'dialog[open] .discover-dialog__plan', chip: 'dialog[open] .media-slot__kind', bar: 'dialog[open] .discover-dialog__bar > span' })
      await b.key('Tab', 'Tab', 9)
      const ring = await b.evaluate(`[...document.querySelectorAll('dialog[open] button, dialog[open] a[href]')].filter(e => e.getClientRects().length).map(e => { e.focus({ preventScroll: true }); const c = getComputedStyle(e); return parseFloat(c.outlineWidth) >= 3 && c.outlineStyle === 'solid' })`)
      check(`${tag} ${id}: every dialog stop has a 3 px ring`, ring.every(Boolean), ring)
      await b.key('Escape', 'Escape', 27)
      await b.wait(`!document.querySelector('dialog')?.open`)
    }
  }
  await media('no-preference')

  // ---------- Densities of the photographs made larger (DPR 2, 1440 and 390) ----------
  for (const width of [1440, 390]) {
    await size(width, width < 768 ? 844 : 900, 2)
    for (const view of views) {
      await go(`/discover?view=${view}`, 'en')
      await loadAll()
      const rows = await b.evaluate(`Promise.all([...document.querySelectorAll('.discover-results .discover-result')].map(async card => { const img = card.querySelector('.media-slot img'), r = card.querySelector('.media-slot').getBoundingClientRect(); const p = new Image(); p.src = img.currentSrc; await p.decode()
        return { id: card.id.replace('guide-trigger-', ''), frame: [Math.round(r.width), Math.round(r.height)], src: img.currentSrc.split('/').at(-1), natural: [p.naturalWidth, p.naturalHeight], sourcePerPhysical: +(1 / (Math.max(r.width / p.naturalWidth, r.height / p.naturalHeight) * devicePixelRatio)).toFixed(2) } }))`)
      report.densities.push({ width, view, rows })
      check(`DPR 2 ${width} ${view}: every photograph at >= .9 source px per physical px`, rows.every(r => r.sourcePerPhysical >= .9), rows.filter(r => r.sourcePerPhysical < .9))
    }
  }
  await size(1440)

  // ---------- Filters, search, rapid view changes ----------
  for (const [route, expected, layout] of [['/discover?view=night&area=nessebar', 0, 'empty'], ['/discover?view=night&area=sveti-vlas', 1, 'night'], ['/discover?view=night&area=sunny-beach', 2, 'night'], ['/discover?view=night', 4, 'night'],
    ['/discover?view=beaches&area=sunny-beach', 3, 'beaches'], ['/discover?view=beaches&area=elenite', 1, 'beaches'], ['/discover?view=places&area=nessebar', 2, 'places'],
    ['/discover?q=zzzzqq', 0, 'empty'], ['/discover?q=' + encodeURIComponent('Live music'), 1, 'search'], ['/discover?q=' + encodeURIComponent('beach'), -1, 'search']]) {
    for (const width of [390, 1440]) {
      await size(width)
      await go(route, 'en')
      const st = await b.evaluate(`(() => { const r = document.querySelector('.discover-results'); const items = [...document.querySelectorAll('.discover-results .discover-result')]
        const only = document.querySelector('.discover-results[data-view="night"] .discover-rest > .discover-result:only-child')
        return { view: r?.dataset.view ?? (document.querySelector('.discover-empty') ? 'empty' : null), count: items.length, overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
          emptyActions: [...document.querySelectorAll('.discover-empty a, .discover-empty button')].map(e => e.textContent.trim()), groups: document.querySelectorAll('.discover-place-group').length,
          onlyColumn: only ? getComputedStyle(only).gridColumnStart : null, labels: items.filter(e => e.querySelector('.discover-result__label')).length } })()`)
      check(`${route} @${width}: ${expected < 0 ? 'many' : expected} result(s) in the ${layout} layout, no overflow`, st.view === layout && (expected < 0 ? st.count > 1 : st.count === expected) && st.overflow === 0 && (layout !== 'empty' || st.emptyActions.length > 0), st)
    }
  }
  await go('/discover?view=areas', 'en')
  await b.evaluate(`(async () => { for (const v of ['beaches', 'night', 'places', 'beaches', 'night']) { document.querySelector('.discover-view[data-view="' + v + '"]').click(); await new Promise(r => setTimeout(r, 40)) } })()`)
  await sleep(1200)
  check('rapid view changes settle on the last view with no running result animation', await b.evaluate(`new URLSearchParams(location.search).get('view') === 'night' && document.querySelector('.discover-results').dataset.view === 'night' && document.getAnimations().filter(a => a.playState === 'running').length === 0 && document.documentElement.scrollWidth === document.documentElement.clientWidth`))

  // ---------- Compact travel, both ways, with carried soft edges; history and keyboard ----------
  for (const [width, ids] of [[1440, ['beach-north', 'place-nessebar', 'night-clubs', 'night-live-music']], [390, ['beach-vlas', 'place-simple-food', 'night-clubs']]]) {
    await size(width)
    for (const id of ids) {
      const view = id.startsWith('beach') ? 'beaches' : id.startsWith('place') ? 'places' : 'night'
      await go(`/discover?view=${view}`, 'en')
      await loadAll()
      await b.evaluate(`(() => { const c = document.querySelector('#guide-trigger-${id}'); const strip = c.closest('.discover-rest'); if (strip && getComputedStyle(strip).overflowX === 'auto') strip.scrollLeft = c.offsetLeft - 20; c.scrollIntoView({ block: 'center', inline: 'nearest', behavior: 'instant' }) })()`)
      await sleep(500)
      const scroll = await b.evaluate('scrollY')
      await b.evaluate(`document.querySelector('#guide-trigger-${id}').click()`)
      await sleep(30)
      const opening = await b.evaluate(`(() => { const d = document.querySelector('dialog'), f = d.querySelector('.discover-dialog__compact-flight'); const a = document.getAnimations().find(x => x.id === 'compact-photo-edge')
        return { mode: d.dataset.compactOpening, flight: !!f, edge: !!a, maskLayers: f ? getComputedStyle(f).maskImage.split('gradient').length - 1 : 0, surfaceFrom: document.getAnimations().find(x => x.id === 'compact-surface')?.effect.getKeyframes()[0].backgroundColor } })()`)
      check(`${width} ${id}: opening travels from the card, carrying its soft edge into the detail's`, opening.mode === 'travel' && opening.flight && opening.edge && opening.maskLayers >= 2 && !/250, 247, 239|cream/.test(view === 'night' ? opening.surfaceFrom : ''), opening)
      await sleep(800)
      check(`${width} ${id}: opening settles cleanly`, await clean() && await b.evaluate(`getComputedStyle(document.querySelector('#discover-dialog-title')).opacity === '1'`))
      await b.evaluate('history.back()')
      await b.wait(`!document.querySelector('dialog')?.open`, 4000)
      await b.evaluate('history.forward()')
      await b.wait(`document.querySelector('dialog')?.open && new URLSearchParams(location.search).get('detail') === '${id}'`, 4000)
      await sleep(800)
      await b.key('Escape', 'Escape', 27)
      await sleep(40)
      const closing = await b.evaluate(`({ mode: document.querySelector('dialog').dataset.compactClosing, edge: document.getAnimations().some(x => x.id === 'compact-photo-return-edge') })`)
      await b.wait(`!document.querySelector('dialog')?.open`, 3000)
      await sleep(100)
      check(`${width} ${id}: Back/Forward reopen; closing returns the photo to the card with its edge; focus, scroll and URL restored`, closing.mode === 'travel' && closing.edge && await b.evaluate(`document.activeElement.id === 'guide-trigger-${id}' && Math.abs(scrollY - ${scroll}) < 2 && !new URLSearchParams(location.search).has('detail') && document.body.style.overflow !== 'hidden'`) && await clean(), closing)
    }
  }
  // Evening opening and closing, paused at fixed times (genuine renders of the running animations).
  for (const [width, height] of [[1440, 900], [390, 844]]) {
    await size(width, height)
    await go('/discover?view=night', 'en')
    await loadAll()
    const id = width === 1440 ? 'night-cocktails' : 'night-clubs'
    await b.evaluate(`document.querySelector('#guide-trigger-${id}').scrollIntoView({ block: 'center', behavior: 'instant' })`)
    await sleep(500)
    const tiles = []
    await b.evaluate(`document.querySelector('#guide-trigger-${id}').click()`)
    await b.wait(`!!document.querySelector('.discover-dialog__compact-flight')`, 2000)
    for (const t of [0, 120, 250, 400, 580]) {
      await b.evaluate(`document.getAnimations().filter(a => String(a.id).startsWith('compact-')).forEach(a => { a.pause(); a.currentTime = ${t} })`)
      await sleep(80)
      tiles.push(Buffer.from((await b.send('Page.captureScreenshot', { format: 'png' })).data, 'base64'))
    }
    await b.evaluate(`document.getAnimations().filter(a => String(a.id).startsWith('compact-')).forEach(a => a.finish())`)
    await sleep(600)
    await b.key('Escape', 'Escape', 27)
    await b.wait(`!!document.querySelector('.discover-dialog__compact-flight')`, 2000)
    for (const t of [80, 200]) {
      await b.evaluate(`document.getAnimations().filter(a => String(a.id).startsWith('compact-')).forEach(a => { a.pause(); a.currentTime = ${t} })`)
      await sleep(80)
      tiles.push(Buffer.from((await b.send('Page.captureScreenshot', { format: 'png' })).data, 'base64'))
    }
    await b.evaluate(`document.getAnimations().filter(a => String(a.id).startsWith('compact-')).forEach(a => a.finish())`)
    await b.wait(`!document.querySelector('dialog')?.open`, 3000)
    const w = width === 1440 ? 480 : 195, h = width === 1440 ? 300 : 422
    const scaled = await Promise.all(tiles.map(t => sharp(t).resize(w, h).toBuffer()))
    const cols = width === 1440 ? 4 : 7
    await sharp({ create: { width: cols * (w + 8) - 8, height: Math.ceil(scaled.length / cols) * (h + 8) - 8, channels: 3, background: '#555' } })
      .composite(scaled.map((input, i) => ({ input, left: (i % cols) * (w + 8), top: Math.floor(i / cols) * (h + 8) })))
      .jpeg({ quality: 80, mozjpeg: true }).toFile(path.join(dir, `frames-evening-detail-${width}-open-0-120-250-400-580-close-80-200ms.jpg`))
  }
  // Real-time recording of the Evening opening and closing (screencast frames).
  await size(1440)
  await go('/discover?view=night', 'en')
  await loadAll()
  await b.evaluate(`document.querySelector('#guide-trigger-night-live-music').scrollIntoView({ block: 'center', behavior: 'instant' })`)
  await sleep(500)
  const recorded = await record(async () => { await b.evaluate(`document.querySelector('#guide-trigger-night-live-music').click()`); await sleep(900); await b.key('Escape', 'Escape', 27); await sleep(700) })
  report.frames.push({ tag: 'evening open+close recorded', count: recorded.length, ms: recorded.map(f => Math.round(f.t)) })
  const pick = recorded.filter((_, i, all) => i % Math.max(1, Math.floor(all.length / 12)) === 0).slice(0, 12)
  const rt = await Promise.all(pick.map(f => sharp(Buffer.from(f.data, 'base64')).resize(360, 225).toBuffer()))
  await sharp({ create: { width: 4 * 368 - 8, height: Math.ceil(rt.length / 4) * 233 - 8, channels: 3, background: '#555' } }).composite(rt.map((input, i) => ({ input, left: (i % 4) * 368, top: Math.floor(i / 4) * 233 }))).jpeg({ quality: 78, mozjpeg: true }).toFile(path.join(dir, 'frames-evening-detail-1440-recorded.jpg'))

  // ---------- Direct URL, reduced motion, missing image ----------
  await go('/discover?view=places&detail=place-marina', 'bg')
  await b.wait(`document.querySelector('dialog')?.open`)
  check('direct URL opens the compact detail with the local reveal (no travel)', await b.evaluate(`document.querySelector('dialog').dataset.compactOpening !== 'travel' && !document.querySelector('.discover-dialog__compact-flight') && document.querySelector('dialog').dataset.viewLight === 'places'`))
  await sleep(500)
  await b.key('Escape', 'Escape', 27)
  await b.wait(`!document.querySelector('dialog')?.open`)
  check('direct-URL close replaces the entry (no dangling ?detail=)', await b.evaluate(`!new URLSearchParams(location.search).has('detail')`))
  await media('reduce')
  await go('/discover?view=night', 'en')
  await b.evaluate(`document.querySelector('#guide-trigger-night-clubs').click()`)
  await sleep(40)
  check('reduced motion: the compact detail is complete immediately, without travel', await clean() && await b.evaluate(`document.querySelector('dialog').open && getComputedStyle(document.querySelector('.discover-dialog__panel')).opacity === '1'`))
  await b.key('Escape', 'Escape', 27)
  await b.wait(`!document.querySelector('dialog')?.open`)
  await media('no-preference')
  await b.send('Network.setBlockedURLs', { urls: ['*evening-late-night-food*', '*coast-marina*'] })
  await b.send('Network.setCacheDisabled', { cacheDisabled: true })
  for (const [view, id] of [['night', 'night-late-food'], ['places', 'place-marina']]) {
    await go(`/discover?view=${view}`, 'en')
    await sleep(800)
    const surface = await b.evaluate(`(() => { const s = document.querySelector('#guide-trigger-${id} .media-slot'), p = s.querySelector('.media-slot__placeholder'); return { placeholder: getComputedStyle(p).visibility, bg: getComputedStyle(p).backgroundColor, icon: !!p.querySelector('svg') } })()`)
    await b.evaluate(`document.querySelector('#guide-trigger-${id}').scrollIntoView({ block: 'center', behavior: 'instant' }); document.querySelector('#guide-trigger-${id}').click()`)
    await sleep(60)
    const opened = await b.evaluate(`({ mode: document.querySelector('dialog').dataset.compactOpening, flight: !!document.querySelector('.discover-dialog__compact-flight'), placeholder: getComputedStyle(document.querySelector('dialog .media-slot__placeholder')).visibility })`)
    await sleep(600)
    check(`missing image (${id}): placeholder surface on the card and in the detail, local reveal, no flight`, surface.placeholder === 'visible' && surface.icon && lum(rgb(surface.bg)) !== null && opened.mode === 'reveal' && !opened.flight && opened.placeholder === 'visible' && await clean(), { surface, opened })
    await b.key('Escape', 'Escape', 27)
    await b.wait(`!document.querySelector('dialog')?.open`)
  }
  await b.send('Network.setBlockedURLs', { urls: [] })
  await b.send('Network.setCacheDisabled', { cacheDisabled: false })
} catch (error) {
  check('harness completion', false, String(error.stack ?? error))
} finally {
  const low = report.contrast.filter(c => c.min < 4.5)
  check('all sampled text >= 4.5:1 against rendered pixels', low.length === 0, low)
  report.summary = { passed: report.checks.filter(c => c.pass).length, total: report.checks.length, lowestContrast: [...report.contrast].sort((x, y) => x.min - y.min).slice(0, 8) }
  fs.writeFileSync(path.join(dir, 'verification.json'), JSON.stringify(report, null, 2) + '\n')
  console.log(`${report.summary.passed}/${report.summary.total}`, JSON.stringify(report.summary.lowestContrast))
  b.close()
}

async function record(action) {
  const frames = []
  let first = null
  b.on('Page.screencastFrame', frame => { first ??= frame.metadata.timestamp; frames.push({ t: (frame.metadata.timestamp - first) * 1000, data: frame.data }); void b.send('Page.screencastFrameAck', { sessionId: frame.sessionId }) })
  await b.send('Page.startScreencast', { format: 'jpeg', quality: 70, maxWidth: 720, maxHeight: 450, everyNthFrame: 1 })
  await action()
  await b.send('Page.stopScreencast')
  b.on('Page.screencastFrame', null)
  return frames
}
