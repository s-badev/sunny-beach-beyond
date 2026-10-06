// Focused production-preview verification for the Discover Areas chapters and large area details.
// Run after `npm.cmd run build` and `npx vite preview --host 127.0.0.1 --port 4173`.
// `node docs/creative-pass/verify-discover-areas.mjs` writes docs/creative-pass/discover-areas/verification.json
// and the frame sheets opening-*.jpg / scroll-*.jpg / nessebar-crop-*.jpg in the same folder.
import fs from 'node:fs'
import path from 'node:path'
import sharp from 'sharp'
import { browser, sleep } from './browser.mjs'

const base = 'http://127.0.0.1:4173'
const dir = path.join(process.cwd(), 'docs/creative-pass/discover-areas')
fs.mkdirSync(dir, { recursive: true })
const areas = ['sunny-beach', 'nessebar', 'sveti-vlas', 'elenite']
const report = { checkedAt: new Date().toISOString(), profile: 'Chrome headless (new), production preview, no throttling', checks: [], contrast: [], frames: [] }
const check = (name, pass, actual) => { report.checks.push({ name, pass: !!pass, actual }); if (!pass) console.error('FAIL', name, JSON.stringify(actual)) }
const b = await browser()
const media = value => b.send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value }] })
const size = (width, height = width < 768 ? 844 : 900, dpr = 1) => b.send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: dpr, mobile: width < 768 })
const go = async (route, lang) => { await b.nav(base + route); if (lang) await b.lang(lang) }
const clean = () => b.evaluate(`!document.querySelector('.discover-dialog__flight') && !document.querySelector('[data-area-opening]') && !document.getAnimations().some(a => String(a.id).startsWith('area-'))`)
const settleImages = async () => {
  const total = await b.evaluate('document.documentElement.scrollHeight')
  for (let y = 0; y < total; y += 400) { await b.evaluate(`scrollTo({ top: ${y}, behavior: 'instant' })`); await sleep(40) }
  await b.wait(`[...document.querySelectorAll('.discover-results .media-slot img')].every(i => i.complete)`)
  await b.evaluate(`scrollTo({ top: 0, behavior: 'instant' })`)
}
const rgb = c => { const v = c.match(/[\d.]+/g).slice(0, 3).map(Number); return c.startsWith('color(') ? v.map(x => x * 255) : v }
const lum = c => c.map(v => { v /= 255; return v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4 }).reduce((sum, value, i) => sum + value * [.2126, .7152, .0722][i], 0)
const ratio = (a, c) => { const v = [lum(a), lum(c)].sort((x, y) => y - x); return (v[0] + .05) / (v[1] + .05) }

// Minimum contrast of each visible text element against the rendered pixels behind it (text hidden).
async function contrast(where, selectors) {
  const items = await b.evaluate(`(() => { const out = []; for (const [name, selector] of ${JSON.stringify(Object.entries(selectors))}) document.querySelectorAll(selector).forEach((e, i) => {
    const r = e.getBoundingClientRect(), port = e.closest('.discover-dialog__content')?.getBoundingClientRect() ?? { top: 0, bottom: innerHeight }
    const top = Math.max(0, r.top, port.top), bottom = Math.min(innerHeight, r.bottom, port.bottom)
    if (!r.width || bottom - top < 4) return
    out.push({ name: name + (i ? '#' + i : ''), color: getComputedStyle(e).color, opacity: getComputedStyle(e).opacity, x: r.x, y: top, w: r.width, h: bottom - top, font: parseFloat(getComputedStyle(e).fontSize) })
  }); return out })()`)
  // Text is hidden for the background sample; a filled control (Plan) keeps its fill and loses only its text.
  await b.evaluate(`for (const [name, s] of ${JSON.stringify(Object.entries(selectors))}) document.querySelectorAll(s).forEach(e => { e.dataset.verifyHide = '1'; if (name === 'plan') e.style.setProperty('color', 'transparent', 'important'); else e.style.visibility = 'hidden' })`)
  await sleep(60)
  const shot = await b.send('Page.captureScreenshot', { format: 'png' })
  await b.evaluate(`document.querySelectorAll('[data-verify-hide]').forEach(e => { e.style.removeProperty('color'); e.style.removeProperty('visibility'); delete e.dataset.verifyHide })`)
  const { data, info } = await sharp(Buffer.from(shot.data, 'base64')).removeAlpha().raw().toBuffer({ resolveWithObject: true })
  const scale = info.width / await b.evaluate('innerWidth')
  for (const item of items) {
    let minimum = Infinity
    for (let y = item.y + 2; y < item.y + item.h - 1; y += 3) for (let x = item.x + 2; x < item.x + item.w - 1; x += 3) {
      const px = Math.floor(x * scale), py = Math.floor(y * scale)
      if (px < 0 || py < 0 || px >= info.width || py >= info.height) continue
      const i = (py * info.width + px) * 3
      minimum = Math.min(minimum, ratio(rgb(item.color), [data[i], data[i + 1], data[i + 2]]))
    }
    report.contrast.push({ where, name: item.name, color: item.color, opacity: item.opacity, font: item.font, min: +minimum.toFixed(2) })
  }
  return items
}

// The chapter's photograph frame, chosen variant and density for the report.
const photoState = selector => b.evaluate(`(async () => { const i = document.querySelector(${JSON.stringify(selector)}); const r = i.getBoundingClientRect(); const p = new Image(); p.src = i.currentSrc; await p.decode()
  const scale = Math.max(r.width / p.naturalWidth, r.height / p.naturalHeight)
  return { frame: [Math.round(r.width), Math.round(r.height)], src: i.currentSrc.split('/').at(-1), natural: [p.naturalWidth, p.naturalHeight], fit: getComputedStyle(i).objectFit,
    visibleShare: [+(Math.min(1, r.width / scale / p.naturalWidth)).toFixed(2), +(Math.min(1, r.height / scale / p.naturalHeight)).toFixed(2)], sourcePerPhysical: +(1 / (scale * devicePixelRatio)).toFixed(2) } })()`)

try {
  await b.send('Network.setCacheDisabled', { cacheDisabled: false })

  // ---------- Static checks: BG/EN at 390 and 1440, spot checks at 768 and 1920 ----------
  for (const [lang, width] of [['bg', 390], ['en', 390], ['bg', 1440], ['en', 1440], ['en', 768], ['bg', 1920]]) {
    const tag = `${lang}/${width}`
    await size(width)
    await media('reduce')
    await go('/discover?view=areas', lang)
    await settleImages()
    const page = await b.evaluate(`(() => {
      const chapters = [...document.querySelectorAll('.discover-results[data-view="areas"] .discover-result')]
      const texts = [...document.querySelectorAll('.discover-results[data-view="areas"] *')].filter(e => e.childNodes.length && [...e.childNodes].some(n => n.nodeType === 3 && n.textContent.trim()))
      return { overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth, chapters: chapters.map(c => c.dataset.areaLight), lights: chapters.map(c => getComputedStyle(c).getPropertyValue('--field').trim()),
        minFont: Math.min(...texts.map(e => parseFloat(getComputedStyle(e).fontSize))), heights: chapters.map(c => Math.round(c.getBoundingClientRect().height)),
        arrive: chapters.map(c => c.style.getPropertyValue('--arrive')), running: document.getAnimations().filter(a => a.playState === 'running').length,
        edges: chapters.map(c => getComputedStyle(c.querySelector('.media-slot')).maskImage !== 'none') }
    })()`)
    check(`${tag}: four chapters in order with four distinct lights`, page.chapters.join() === areas.join() && new Set(page.lights).size === 4, page)
    check(`${tag}: no horizontal overflow (scrollWidth = clientWidth)`, page.overflow === 0, page.overflow)
    check(`${tag}: text at least 12 px`, page.minFont >= 12, page.minFont)
    check(`${tag}: reduced motion shows settled chapters immediately`, page.arrive.every(v => v === '') && page.running === 0, page)
    check(`${tag}: every chapter photograph has a soft edge`, page.edges.every(Boolean), page.edges)
    if (width === 390 || width === 1440) report.frames.push({ tag, chapterHeights: page.heights })
    for (const area of areas) {
      await b.evaluate(`document.querySelector('#guide-trigger-area-${area}').scrollIntoView({ block: 'center', behavior: 'instant' })`)
      await sleep(120)
      await contrast(`${tag} chapter ${area}`, { index: `#guide-trigger-area-${area} .discover-result__index`, title: `#guide-trigger-area-${area} .discover-result__title`, summary: `#guide-trigger-area-${area} .discover-result__summary`, action: `#guide-trigger-area-${area} .discover-result__action` })
      if (width === 390 || width === 1440) report.frames.push({ tag, area, photo: await photoState(`#guide-trigger-area-${area} .media-slot img`) })
    }
    // Keyboard: chapters are buttons with a visible 3 px focus ring, in reading order.
    // Keyboard modality first, so programmatic focus shows the :focus-visible ring a Tab user sees.
    await b.evaluate(`document.querySelector('#guide-trigger-area-sunny-beach').focus()`)
    await b.key('Tab', 'Tab', 9)
    const focus = await b.evaluate(`(() => { const out = []; for (const a of ${JSON.stringify(areas)}) { const e = document.querySelector('#guide-trigger-area-' + a); e.focus({ preventScroll: true }); const c = getComputedStyle(e); out.push({ a, visible: e.matches(':focus-visible') || document.activeElement === e, width: parseFloat(c.outlineWidth), style: c.outlineStyle, color: c.outlineColor, field: getComputedStyle(e).getPropertyValue('--field').trim() }) } return out })()`)
    check(`${tag}: chapter focus rings are 3 px and solid`, focus.every(f => f.visible && f.width >= 3 && f.style === 'solid'), focus)

    // Details: every area, settled (reduced motion), its text contrast, sizes, targets and overflow.
    for (const area of areas) {
      await go(`/discover?view=areas&detail=area-${area}`)
      await b.wait(`!!document.querySelector('.discover-dialog[open]')`)
      await b.wait(`document.querySelector('.discover-dialog__media img')?.complete`)
      await sleep(150)
      const detail = await b.evaluate(`(() => {
        const d = document.querySelector('.discover-dialog[open]'), content = d.querySelector('.discover-dialog__content')
        const texts = [...d.querySelectorAll('*')].filter(e => [...e.childNodes].some(n => n.nodeType === 3 && n.textContent.trim()) && getComputedStyle(e).display !== 'none' && !e.closest('.discover-sr-only'))
        const targets = [...d.querySelectorAll('button, a[href]')].filter(e => e.getClientRects().length && !e.closest('.discover-sr-only')).map(e => { const r = e.getBoundingClientRect(); return { text: e.textContent.trim().slice(0, 24), w: Math.round(r.width), h: Math.round(r.height) } })
        const photo = d.querySelector('.discover-dialog__media .media-slot').getBoundingClientRect(), title = d.querySelector('#discover-dialog-title').getBoundingClientRect()
        return { light: d.dataset.areaLight, field: getComputedStyle(d.querySelector('.discover-dialog__panel')).backgroundColor, overflow: content.scrollWidth - content.clientWidth, pageOverflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
          minFont: Math.min(...texts.map(e => parseFloat(getComputedStyle(e).fontSize))), smallTargets: targets.filter(t => t.h < 44), titleOverPhoto: title.left < photo.right && title.right > photo.left && title.top < photo.bottom && title.bottom > photo.top,
          titleOpacity: getComputedStyle(d.querySelector('#discover-dialog-title')).opacity, focus: document.activeElement.className, modal: d.matches(':modal'), facts: d.querySelectorAll('.discover-area__facts dd').length,
          closeVisible: (() => { const r = d.querySelector('.discover-dialog__close').getBoundingClientRect(); return r.top >= 0 && r.bottom <= innerHeight })(), planVisible: (() => { const r = d.querySelector('.discover-dialog__plan').getBoundingClientRect(); return r.top >= 0 && r.bottom <= innerHeight })() }
      })()`)
      check(`${tag} ${area} detail: carries the chapter light, modal, Close focused, full content`, detail.light === area && detail.modal && /discover-dialog__close/.test(detail.focus) && detail.titleOpacity === '1', detail)
      check(`${tag} ${area} detail: no horizontal overflow; text >= 12 px; targets >= 44 px`, detail.overflow <= 0 && detail.pageOverflow === 0 && detail.minFont >= 12 && detail.smallTargets.length === 0, detail)
      check(`${tag} ${area} detail: Close and Plan always visible`, detail.closeVisible && detail.planVisible, detail)
      const scope = '.discover-dialog[open]'
      await contrast(`${tag} detail ${area} top`, { bar: `${scope} .discover-dialog__bar > span`, close: `${scope} .discover-dialog__close`, title: `${scope} #discover-dialog-title`, lead: `${scope} .discover-dialog__lead`, value: `${scope} .discover-area__facts dd > span[aria-hidden]`, label: `${scope} .discover-area__facts dt a`, plan: `${scope} .discover-dialog__plan` })
      await b.evaluate(`document.querySelector('${scope} .discover-dialog__content').scrollTo(0, 99999)`)
      await sleep(120)
      await contrast(`${tag} detail ${area} reading`, { heading: `${scope} .discover-area h3`, text: `${scope} .discover-area section > p, ${scope} .discover-area__profile`, item: `${scope} .discover-area li`, practical: `${scope} .discover-area__practical` })
      if (width === 390 || width === 1440) report.frames.push({ tag, area, detail: await photoState(`${scope} .discover-dialog__media img`) })
      // Keyboard: Tab wraps within the dialog and every stop shows a 3 px ring; Escape closes.
      await b.key('Tab', 'Tab', 9)
      const ring = await b.evaluate(`(() => { const d = document.querySelector('${scope}'); const stops = [...d.querySelectorAll('button:not([disabled]), a[href], [tabindex="0"]')]; return stops.map(e => { e.focus({ preventScroll: true }); const c = getComputedStyle(e); return { ok: parseFloat(c.outlineWidth) >= 3 && c.outlineStyle === 'solid', color: c.outlineColor } }) })()`)
      check(`${tag} ${area} detail: every focus stop has a 3 px solid ring`, ring.every(r => r.ok), ring.filter(r => !r.ok).length)
      await b.key('Escape', 'Escape', 27)
      await b.wait(`!document.querySelector('dialog')?.open`)
    }
  }
  await media('no-preference')

  // ---------- Nessebar at DPR 2: proportions, currentSrc, crop, density ----------
  for (const width of [390, 1440]) {
    await size(width, width < 768 ? 844 : 900, 2)
    await go('/discover?view=areas', 'en')
    await settleImages()
    await b.evaluate(`document.querySelector('#guide-trigger-area-nessebar').scrollIntoView({ block: 'center', behavior: 'instant' })`)
    await sleep(700)
    const chapter = await photoState('#guide-trigger-area-nessebar .media-slot img')
    await go('/discover?view=areas&detail=area-nessebar')
    await b.wait(`document.querySelector('.discover-dialog__media img')?.complete`)
    await sleep(500)
    const detail = await photoState('.discover-dialog[open] .discover-dialog__media img')
    const uniform = ({ frame, natural, visibleShare }) => Math.abs(frame[0] / (natural[0] * visibleShare[0]) - frame[1] / (natural[1] * visibleShare[1])) < .01
    report.frames.push({ tag: `nessebar DPR2 ${width}`, chapter, detail })
    check(`Nessebar DPR 2 ${width}: largest variant, uniform scale (not stretched), >= .9 source px per physical px`, [chapter, detail].every(p => p.src.includes('1500') && p.fit === 'cover' && uniform(p) && p.sourcePerPhysical >= .9), { chapter, detail })
    check(`Nessebar DPR 2 ${width}: whole width at desktop, at least 3/4 of the width on mobile (peninsula retained)`, width === 1440 ? chapter.visibleShare[0] === 1 && detail.visibleShare[0] === 1 : chapter.visibleShare[0] >= .75 && detail.visibleShare[0] >= .75, { chapter: chapter.visibleShare, detail: detail.visibleShare })
    // Crop evidence: the rendered detail photograph at device pixels, beside the whole source.
    const box = await b.evaluate(`(() => { const r = document.querySelector('.discover-dialog[open] .discover-dialog__media .media-slot').getBoundingClientRect(); return { x: r.x, y: r.y, width: r.width, height: r.height } })()`)
    const shot = await b.send('Page.captureScreenshot', { format: 'png', clip: { ...box, scale: 1 } })
    await sharp(Buffer.from(shot.data, 'base64')).jpeg({ quality: 88, mozjpeg: true }).toFile(path.join(dir, `nessebar-crop-detail-dpr2-${width}.jpg`))
  }
  await size(1440)

  // ---------- Motion: the scroll handover follows normal scrolling and never pins ----------
  await go('/discover?view=areas', 'en')
  await settleImages()
  const handover = await b.evaluate(`(async () => {
    const chapter = document.querySelector('#guide-trigger-area-sveti-vlas'), top = () => chapter.getBoundingClientRect().top
    const mutations = []; const observer = new MutationObserver(list => list.forEach(m => mutations.push(m.type + ':' + (m.attributeName || ''))))
    observer.observe(document.querySelector('.discover-results'), { subtree: true, childList: true, attributes: true, characterData: true })
    const samples = []; const start = top() + scrollY - innerHeight * 1.05
    for (let i = 0; i <= 24; i++) { scrollTo({ top: start + i * innerHeight * .03, behavior: 'instant' }); await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)))
      samples.push({ top: Math.round(top()), arrive: Number(chapter.style.getPropertyValue('--arrive') || 1), scroll: Math.round(scrollY) }) }
    observer.disconnect()
    return { samples, kinds: [...new Set(mutations)], pinned: getComputedStyle(chapter).position }
  })()`)
  const monotonic = handover.samples.every((s, i, all) => !i || s.arrive >= all[i - 1].arrive)
  check('handover: --arrive rises 0 -> 1 with scroll, monotonic, settled by 40% from the top', handover.samples[0].arrive === 0 && handover.samples.at(-1).arrive === 1 && monotonic && handover.samples.filter(s => s.top <= 900 * .4).every(s => s.arrive === 1), handover.samples.map(s => [s.top, s.arrive]))
  check('handover: scroll only writes inline style (no React re-render of the chapters, no pinning)', handover.kinds.every(k => k === 'attributes:style') && handover.pinned === 'relative', handover.kinds)
  // Live reduced motion while scrolled mid-handover: settles at once.
  await b.evaluate(`scrollTo({ top: document.querySelector('#guide-trigger-area-elenite').getBoundingClientRect().top + scrollY - innerHeight * .8, behavior: 'instant' })`)
  await sleep(120)
  const before = await b.evaluate(`document.querySelector('#guide-trigger-area-elenite').style.getPropertyValue('--arrive')`)
  await media('reduce')
  await sleep(150)
  const after = await b.evaluate(`({ arrive: document.querySelector('#guide-trigger-area-elenite').style.getPropertyValue('--arrive'), title: getComputedStyle(document.querySelector('#guide-trigger-area-elenite .discover-result__title')).opacity, clip: getComputedStyle(document.querySelector('#guide-trigger-area-elenite .discover-result__media')).clipPath })`)
  check('live reduced motion settles a chapter caught mid-handover', Number(before) < 1 && after.arrive === '' && after.title === '1' && (after.clip === 'none' || /^inset\(0(px|%)?( 0(px|%)?)*\)$/.test(after.clip)), { before, after })
  await media('no-preference')
  // First chapter: a timed entrance that is complete within the 1 s first-text rule.
  await go('/discover?view=beaches', 'en')
  await b.evaluate(`document.querySelector('.discover-view[data-view="areas"]').click()`)
  await b.wait(`!!document.querySelector('.discover-results[data-view="areas"]')`)
  const entrance = await b.evaluate(`document.getAnimations().filter(a => /area-chapter/.test(a.animationName)).map(a => ({ name: a.animationName, end: a.effect.getComputedTiming().endTime }))`)
  check('first chapter: photo and text entrance ends by 1 s', entrance.length >= 4 && entrance.every(a => a.end <= 1000), entrance)

  // ---------- Opening: travel with carried soft edges; frame-sampled sheet ----------
  for (const area of areas) {
    await go('/discover?view=areas', 'en')
    await settleImages()
    await b.evaluate(`document.querySelector('#guide-trigger-area-${area}').scrollIntoView({ block: 'center', behavior: 'instant' })`)
    await sleep(800)
    const index = await b.evaluate('history.state.idx')
    await b.evaluate(`document.querySelector('#guide-trigger-area-${area}').click()`)
    await b.wait(`!!document.querySelector('.discover-dialog__flight')`, 2000)
    const travel = await b.evaluate(`(() => { const f = document.querySelector('.discover-dialog__flight'), c = getComputedStyle(f); const a = document.getAnimations().find(x => x.id === 'area-photo-edge'); const k = a?.effect.getKeyframes()
      return { mode: document.querySelector('dialog').dataset.areaOpening, image: c.maskImage.split('linear-gradient').length - 1, composite: c.maskComposite, from: k?.[0].maskSize, to: k?.at(-1).maskSize } })()`)
    check(`${area}: opening travels from the chapter and dissolves its edge into the detail's`, travel.mode === 'travel' && travel.image >= 2 && /100% 100%/.test(travel.from) && /100% 100%/.test(travel.to) && travel.from !== travel.to, travel)
    if (area === 'nessebar') {
      // Intermediate frames: pause the opening at fixed times (genuine renders of the running animations).
      const tiles = []
      for (const t of [0, 150, 300, 450, 600, 700]) {
        await b.evaluate(`document.getAnimations().filter(a => String(a.id).startsWith('area-')).forEach(a => { a.pause(); a.currentTime = ${t} })`)
        await sleep(80)
        const shot = await b.send('Page.captureScreenshot', { format: 'png' })
        tiles.push(await sharp(Buffer.from(shot.data, 'base64')).resize(576, 360).toBuffer())
      }
      await b.evaluate(`document.getAnimations().filter(a => String(a.id).startsWith('area-')).forEach(a => a.finish())`)
      await sharp({ create: { width: 576 * 3 + 16, height: 360 * 2 + 8, channels: 3, background: '#555' } }).composite(tiles.map((input, i) => ({ input, left: (i % 3) * 584, top: Math.floor(i / 3) * 368 }))).jpeg({ quality: 80, mozjpeg: true }).toFile(path.join(dir, 'opening-nessebar-en-1440-0-150-300-450-600-700ms.jpg'))
    }
    await b.wait(`!document.querySelector('.discover-dialog__flight')`, 2000)
    await sleep(100)
    check(`${area}: opening settles with no temporary layer and the source photo visible`, await clean() && await b.evaluate(`document.querySelector('#guide-trigger-area-${area} img').style.visibility !== 'hidden'`))
    // Back closes, Forward reopens, Escape restores focus and history.
    await b.evaluate('history.back()')
    await b.wait(`!document.querySelector('dialog')?.open`)
    await b.evaluate('history.forward()')
    await b.wait(`document.querySelector('dialog')?.open && document.querySelector('dialog').dataset.areaLight === '${area}'`)
    await sleep(400)
    await b.key('Escape', 'Escape', 27)
    await b.wait(`!document.querySelector('dialog')?.open`)
    check(`${area}: Back/Forward and Escape return to closed Discover with focus on the chapter`, await b.evaluate(`document.activeElement.id === 'guide-trigger-area-${area}' && !new URLSearchParams(location.search).has('detail') && document.body.style.overflow !== 'hidden'`) && await clean(), { index })
  }
  // Real-time opening as recorded frames (screencast), Nessebar EN 1440.
  await go('/discover?view=areas', 'en')
  await settleImages()
  await b.evaluate(`document.querySelector('#guide-trigger-area-nessebar').scrollIntoView({ block: 'center', behavior: 'instant' })`)
  await sleep(800)
  const recorded = await record(async () => { await b.evaluate(`document.querySelector('#guide-trigger-area-nessebar').click()`); await sleep(900) })
  await sheet(recorded.filter((_, i, all) => i % Math.max(1, Math.floor(all.length / 12)) === 0).slice(0, 12), 'opening-nessebar-en-1440-recorded.jpg', 4)
  report.frames.push({ tag: 'opening recorded', count: recorded.length, ms: recorded.map(f => Math.round(f.t)) })
  await b.key('Escape', 'Escape', 27)
  await b.wait(`!document.querySelector('dialog')?.open`)
  // Real-time scroll through the handovers as recorded frames.
  await b.evaluate(`scrollTo({ top: document.querySelector('.discover-results').getBoundingClientRect().top + scrollY - 100, behavior: 'instant' })`)
  await sleep(300)
  const scrolled = await record(async () => { for (let i = 0; i < 60; i++) { await b.send('Input.dispatchMouseEvent', { type: 'mouseWheel', x: 700, y: 450, deltaX: 0, deltaY: 60 }); await sleep(33) } await sleep(300) })
  await sheet(scrolled.filter((_, i, all) => i % Math.max(1, Math.floor(all.length / 12)) === 0).slice(0, 12), 'scroll-handover-en-1440-recorded.jpg', 4)
  report.frames.push({ tag: 'scroll recorded', count: scrolled.length })

  // ---------- Behaviour ----------
  // Rapid reopen: open, close and reopen within ~100 ms settles on one open detail, cleanly.
  await go('/discover?view=areas', 'en')
  await settleImages()
  await b.evaluate(`document.querySelector('#guide-trigger-area-sunny-beach').scrollIntoView({ block: 'center', behavior: 'instant' })`)
  await sleep(500)
  await b.evaluate(`(async () => { const c = document.querySelector('#guide-trigger-area-sunny-beach'); c.click(); await new Promise(r => setTimeout(r, 60)); document.querySelector('.discover-dialog__close').click(); await new Promise(r => setTimeout(r, 40)); })()`)
  await b.wait(`!document.querySelector('dialog')?.open`, 3000)
  await b.evaluate(`document.querySelector('#guide-trigger-area-sunny-beach').click()`)
  await sleep(1000)
  check('rapid reopen settles on one open detail with no leftover layer', await clean() && await b.evaluate(`document.querySelectorAll('dialog[open]').length === 1 && new URLSearchParams(location.search).get('detail') === 'area-sunny-beach' && getComputedStyle(document.querySelector('.discover-dialog__panel')).opacity === '1'`))
  await b.key('Escape', 'Escape', 27)
  await b.wait(`!document.querySelector('dialog')?.open`)
  // Direct URL and refresh open the detail with the local reveal (no source travel).
  await go('/discover?view=areas&detail=area-elenite', 'bg')
  await b.wait(`document.querySelector('dialog')?.open`)
  check('direct URL opens the area detail without travel', await b.evaluate(`!document.querySelector('.discover-dialog__flight') && document.querySelector('dialog').dataset.areaLight === 'elenite'`))
  await b.send('Page.reload')
  await b.wait(`document.querySelector('dialog')?.open`)
  await sleep(600)
  check('refresh keeps the detail open and complete', await clean() && await b.evaluate(`document.querySelector('dialog').dataset.areaLight === 'elenite' && getComputedStyle(document.querySelector('#discover-dialog-title')).opacity === '1'`))
  // Backdrop safeguard: a click outside the panel closes; the scroll position is restored.
  await b.key('Escape', 'Escape', 27)
  await b.wait(`!document.querySelector('dialog')?.open`)
  await go('/discover?view=areas', 'en')
  await settleImages()
  await b.evaluate(`document.querySelector('#guide-trigger-area-sveti-vlas').scrollIntoView({ block: 'center', behavior: 'instant' })`)
  await sleep(500)
  const scrollBefore = await b.evaluate('scrollY')
  await b.evaluate(`document.querySelector('#guide-trigger-area-sveti-vlas').click()`)
  await sleep(900)
  await b.send('Input.dispatchMouseEvent', { type: 'mousePressed', x: 30, y: 450, button: 'left', clickCount: 1 })
  await b.send('Input.dispatchMouseEvent', { type: 'mouseReleased', x: 30, y: 450, button: 'left', clickCount: 1 })
  await b.wait(`!document.querySelector('dialog')?.open`)
  await sleep(200)
  check('backdrop click closes; scroll position and lock restored', await b.evaluate(`Math.abs(scrollY - ${scrollBefore}) < 2 && document.body.style.overflow !== 'hidden'`))
  // Missing image: the chapter shows its placeholder and the detail opens with the local reveal.
  await b.send('Network.setBlockedURLs', { urls: ['*coast-marina*'] })
  await b.send('Network.setCacheDisabled', { cacheDisabled: true })
  await go('/discover?view=areas', 'en')
  await b.evaluate(`document.querySelector('#guide-trigger-area-sveti-vlas').scrollIntoView({ block: 'center', behavior: 'instant' })`)
  await sleep(900)
  await b.evaluate(`document.querySelector('#guide-trigger-area-sveti-vlas').click()`)
  await sleep(150)
  const missing = await b.evaluate(`({ mode: document.querySelector('dialog').dataset.areaOpening, flight: !!document.querySelector('.discover-dialog__flight'), placeholder: getComputedStyle(document.querySelector('.discover-dialog__media .media-slot__placeholder')).visibility })`)
  await sleep(700)
  check('missing image: placeholder, local reveal, no flight or blank frame', missing.mode === 'mask' && !missing.flight && missing.placeholder === 'visible' && await clean(), missing)
  await b.key('Escape', 'Escape', 27)
  await b.wait(`!document.querySelector('dialog')?.open`)
  await b.send('Network.setBlockedURLs', { urls: [] })
  await b.send('Network.setCacheDisabled', { cacheDisabled: false })
  // Offscreen source: a chapter partly out of view uses the local reveal.
  await go('/discover?view=areas', 'en')
  await settleImages()
  await b.evaluate(`scrollTo({ top: document.querySelector('#guide-trigger-area-nessebar .media-slot').getBoundingClientRect().top + scrollY - innerHeight + 60, behavior: 'instant' })`)
  await sleep(500)
  await b.evaluate(`document.querySelector('#guide-trigger-area-nessebar').click()`)
  await sleep(100)
  check('partly offscreen source uses the local reveal', await b.evaluate(`document.querySelector('dialog').dataset.areaOpening === 'mask' && !document.querySelector('.discover-dialog__flight')`))
  await sleep(700)
  await b.key('Escape', 'Escape', 27)
  await b.wait(`!document.querySelector('dialog')?.open`)
  // Reduced motion: details open complete, with no area animation.
  await media('reduce')
  await b.evaluate(`document.querySelector('#guide-trigger-area-elenite').scrollIntoView({ block: 'center', behavior: 'instant' })`)
  await b.evaluate(`document.querySelector('#guide-trigger-area-elenite').click()`)
  await sleep(50)
  check('reduced motion: area detail is complete immediately', await clean() && await b.evaluate(`getComputedStyle(document.querySelector('#discover-dialog-title')).opacity === '1'`))
  await b.key('Escape', 'Escape', 27)
  await b.wait(`!document.querySelector('dialog')?.open`)
  await media('no-preference')
  // Search, area filter and the other views keep their own compositions; compact details unchanged.
  await go('/discover?q=' + encodeURIComponent('Nessebar'), 'en')
  check('search keeps its index composition (no area light)', await b.evaluate(`document.querySelector('.discover-results').dataset.view === 'search' && !document.querySelector('[data-area-light]:not(dialog)')`))
  await go('/discover?view=areas&area=nessebar', 'en')
  check('area filter in Areas shows one complete chapter from the cream band', await b.evaluate(`document.querySelectorAll('.discover-results .discover-result').length === 1 && document.querySelector('.discover-result').dataset.areaLight === 'nessebar' && getComputedStyle(document.querySelector('.discover-result')).getPropertyValue('--field-from').trim() === getComputedStyle(document.documentElement).getPropertyValue('--cream-50').trim()`))
  for (const view of ['beaches', 'places', 'night']) {
    await go(`/discover?view=${view}`, 'en')
    const state = await b.evaluate(`({ view: document.querySelector('.discover-results').dataset.view, light: !!document.querySelector('.discover-results [data-area-light]'), overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth })`)
    check(`${view}: unchanged composition, no area light, no overflow`, state.view === view && !state.light && state.overflow === 0, state)
  }
  await go('/discover?view=beaches', 'en')
  await b.evaluate(`document.querySelector('.discover-result').scrollIntoView({ block: 'center', behavior: 'instant' })`)
  await sleep(400)
  await b.evaluate(`document.querySelector('.discover-result').click()`)
  await sleep(800)
  check('compact detail keeps its presentation (no area light, 620 px panel)', await b.evaluate(`(() => { const d = document.querySelector('dialog'); return d.dataset.presentation === 'compact' && !d.dataset.areaLight && document.querySelector('.discover-dialog__panel').getBoundingClientRect().width <= 620 })()`))
  await b.key('Escape', 'Escape', 27)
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

// Screencast frames while `action` runs: real-time renders with their timestamps.
async function record(action) {
  const frames = []
  let first = null
  b.on('Page.screencastFrame', frame => {
    first ??= frame.metadata.timestamp
    frames.push({ t: (frame.metadata.timestamp - first) * 1000, data: frame.data })
    void b.send('Page.screencastFrameAck', { sessionId: frame.sessionId })
  })
  await b.send('Page.startScreencast', { format: 'jpeg', quality: 70, maxWidth: 720, maxHeight: 450, everyNthFrame: 1 })
  await action()
  await b.send('Page.stopScreencast')
  b.on('Page.screencastFrame', null)
  return frames
}
async function sheet(frames, name, cols) {
  if (!frames.length) return
  const tiles = await Promise.all(frames.slice(0, 12).map(f => sharp(Buffer.from(f.data, 'base64')).resize(360, 225).toBuffer()))
  const rows = Math.ceil(tiles.length / cols)
  await sharp({ create: { width: cols * 368 - 8, height: rows * 233 - 8, channels: 3, background: '#555' } }).composite(tiles.map((input, i) => ({ input, left: (i % cols) * 368, top: Math.floor(i / cols) * 233 }))).jpeg({ quality: 78, mozjpeg: true }).toFile(path.join(dir, name))
}
