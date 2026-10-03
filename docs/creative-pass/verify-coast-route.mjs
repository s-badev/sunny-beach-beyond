// Coast route scene (E05 + E18, E04 inside the scene) — production preview :4173.
// Usage: node docs/creative-pass/verify-coast-route.mjs
import fs from 'node:fs'
import path from 'node:path'
import { browser, out, sleep } from './browser.mjs'

const report = { date: new Date().toISOString(), url: 'http://127.0.0.1:4173', checks: [], samples: {}, captures: [] }
const b = await browser()
let failures = 0
const check = (name, pass, detail = {}) => {
  report.checks.push({ name, pass: Boolean(pass), ...detail })
  if (!pass) { failures++; console.error('FAIL', name, JSON.stringify(detail)) }
}
const evalCli = async expression => (await b.send('Runtime.evaluate', { expression, includeCommandLineAPI: true, returnByValue: true })).result.value
const listeners = () => evalCli(`({scroll:getEventListeners(window).scroll?.length??0,resize:getEventListeners(window).resize?.length??0,wheel:getEventListeners(window).wheel?.length??0})`)
// NO_CAPTURE=1 reruns the assertions without replacing committed screenshots;
// REPORT_NAME writes the report under a separate name.
const capture = async name => {
  if (process.env.NO_CAPTURE || report.captures.includes(name)) return
  const shot = await b.send('Page.captureScreenshot', { format: 'jpeg', quality: 72 })
  fs.writeFileSync(path.join(out, name), Buffer.from(shot.data, 'base64'))
  report.captures.push(name)
}
const reduce = on => b.send('Emulation.setEmulatedMedia', { features: on ? [{ name: 'prefers-reduced-motion', value: 'reduce' }] : [] })
const geometry = `(() => { const t = document.querySelector('.coast-route__track'), s = document.querySelector('.coast-route__stage'); const top = parseFloat(getComputedStyle(s).top) || 0; return { start: t.getBoundingClientRect().top + scrollY - top, dist: t.offsetHeight - s.offsetHeight, vh: innerHeight } })()`
// Scene state, including WCAG contrast of scene text against its actual surface.
const state = `(() => {
  const root = document.querySelector('.coast-route');
  const ctx = Object.assign(document.createElement('canvas'), { width: 1, height: 1 }).getContext('2d', { willReadFrequently: true });
  // The browser resolves any computed colour (rgb, color(srgb), color-mix) to sRGB pixels.
  const parse = c => { ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, 1, 1); ctx.fillStyle = c; ctx.fillRect(0, 0, 1, 1); return [...ctx.getImageData(0, 0, 1, 1).data].slice(0, 3).map(v => v / 255) };
  const lum = c => { const [r, g, b] = parse(c).map(v => v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4); return .2126 * r + .7152 * g + .0722 * b };
  const ratio = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05) };
  const surface = el => { for (let n = el; n; n = n.parentElement) { const bg = getComputedStyle(n).backgroundColor; if (!/rgba\\(0, 0, 0, 0\\)|transparent/.test(bg) && !/ \\/ 0\\)$/.test(bg)) return bg } return 'rgb(255, 255, 255)' };
  const panels = [...root.querySelectorAll('[data-area-panel]')];
  const active = panels.findIndex(p => p.dataset.active === 'true');
  const header = document.querySelector('.coast-nav').getBoundingClientRect();
  const stage = root.querySelector('.coast-route__stage').getBoundingClientRect();
  const visiblePanel = panels[active];
  const body = visiblePanel.querySelector('.coast-route__body').getBoundingClientRect();
  const link = visiblePanel.querySelector('.coast-route__action').getBoundingClientRect();
  const textNodes = [...root.querySelectorAll('.coast-route__intro p, .coast-route__intro h2, .coast-route__body p, .coast-route__facts dt, .coast-route__facts dd, .coast-route__action')].filter(el => el.closest('[data-area-panel]') ? el.closest('[data-area-panel]') === visiblePanel || root.dataset.mode !== 'pinned' : true);
  const contrast = textNodes.map(el => ({ cls: el.className || el.tagName, ratio: +ratio(getComputedStyle(el).color, surface(el)).toFixed(2) }));
  return {
    mode: root.dataset.mode, light: root.dataset.light, active, scrollY,
    activeIds: panels.map(p => p.dataset.active), inert: panels.map(p => p.inert),
    photoOpacity: panels.map(p => +getComputedStyle(p.querySelector('.coast-route__photo')).opacity),
    bodyOpacity: panels.map(p => +getComputedStyle(p.querySelector('.coast-route__body')).opacity),
    segments: [...root.querySelectorAll('[data-route-segment]')].map(s => s.style.strokeDashoffset === '' ? null : +(+s.style.strokeDashoffset).toFixed(3)),
    pressed: [...root.querySelectorAll('.bay-map__point')].map(btn => btn.getAttribute('aria-current')),
    headerBottom: header.bottom, stageTop: stage.top, stageBottom: stage.bottom, bodyBottom: body.bottom, linkBottom: link.bottom, linkTop: link.top,
    overflow: document.documentElement.scrollWidth > innerWidth + 1,
    minContrast: Math.min(...contrast.map(c => c.ratio)), contrast,
    minFont: Math.min(...[...root.querySelectorAll('*')].filter(el => el.childNodes.length && [...el.childNodes].some(n => n.nodeType === 3 && n.textContent.trim()) && el.getClientRects().length).map(el => parseFloat(getComputedStyle(el).fontSize))),
    targets: [...root.querySelectorAll('.bay-map__point')].map(btn => { const r = btn.getBoundingClientRect(); return Math.min(r.width, r.height) }),
    sceneCount: document.querySelectorAll('.coast-route').length, legacyChapters: document.querySelectorAll('.coast-chapters').length,
    labels: [...root.querySelectorAll('.bay-map__point')].map(btn => btn.getAttribute('aria-label')),
    title: root.querySelector('h2').textContent,
    focus: document.activeElement?.className || document.activeElement?.tagName,
  }
})()`
const read = () => b.evaluate(state)
const expectedSegments = (p, steps = 4, hold = .08) => [0, 1, 2].map(k => +(1 - Math.min(1, Math.max(0, (p - (k / steps + hold)) / (1 / steps - hold)))).toFixed(3))

try {
  // ---------- Desktop pinned, BG and EN at 1440 ----------
  for (const language of ['bg', 'en']) {
    await b.viewport(1440, 900)
    await b.nav('/')
    await b.lang(language)
    const g = await b.evaluate(geometry)
    check(`${language} 1440 pinned distance ≈ 3 viewports`, g.dist / g.vh >= 2.5 && g.dist / g.vh <= 4, { ratio: g.dist / g.vh })
    const before = await listeners()
    const sequence = [.02, .2, .26, .45, .52, .7, .76, .99, .76, .7, .52, .45, .26, .2, .02]
    const states = []
    for (const p of sequence) {
      await b.evaluate(`scrollTo({top:${g.start + p * g.dist},behavior:'instant'})`)
      await sleep(850)
      const s = await read()
      const expected = Math.min(3, Math.floor(p * 4))
      const segs = expectedSegments(p)
      states.push({ p, active: s.active, light: s.light, segments: s.segments })
      const ok = s.mode === 'pinned' && s.active === expected && s.activeIds.filter(x => x === 'true').length === 1
        && s.inert.every((x, i) => x === (i !== expected)) && s.photoOpacity[expected] === 1 && s.photoOpacity.filter(x => x > 0).length === 1
        && s.bodyOpacity[expected] === 1 && s.segments.every((v, i) => Math.abs(v - segs[i]) < .02) && s.pressed[expected] === 'true'
      check(`${language} 1440 p=${p} synchronized`, ok, { active: s.active, expected, segments: s.segments, segs, photoOpacity: s.photoOpacity })
      check(`${language} 1440 p=${p} layout`, s.stageTop >= s.headerBottom - .5 && s.bodyBottom <= s.stageBottom && s.linkBottom <= s.stageBottom - 60 && !s.overflow && s.minContrast >= 4.5 && s.minFont >= 12, { stageTop: s.stageTop, headerBottom: s.headerBottom, bodyBottom: s.bodyBottom, stageBottom: s.stageBottom, minContrast: s.minContrast, minFont: s.minFont })
      if (language === 'bg' && p === .2) await capture('coast-route-desktop-bg-1440-sunny-beach.jpg')
      if (language === 'en' && p === .7) await capture('coast-route-desktop-en-1440-sveti-vlas.jpg')
    }
    report.samples[`scroll-${language}`] = states
    const once = await read()
    check(`${language} single scene, no legacy chapters`, once.sceneCount === 1 && once.legacyChapters === 0)
    check(`${language} heading and localized controls`, once.title === (language === 'bg' ? 'Четири посоки. Един бряг.' : 'Four directions. One coast.') && once.labels.every(l => l.startsWith(language === 'bg' ? 'Покажи ' : 'Show ')), { title: once.title, labels: once.labels })
    check(`${language} map targets ≥ 44px`, once.targets.every(t => t >= 44), { targets: once.targets })

    // Crossfade frames: sample opacities every animation frame across one boundary.
    await b.evaluate(`scrollTo({top:${g.start + .2 * g.dist},behavior:'instant'})`); await sleep(900)
    const frames = await b.evaluate(`new Promise(resolve => { const out = []; const panels = [...document.querySelectorAll('[data-area-panel]')]; const t0 = performance.now(); scrollTo({top:${g.start + .3 * g.dist},behavior:'instant'}); const tick = () => { out.push({ t: Math.round(performance.now() - t0), photo: panels.slice(0, 2).map(p => +(+getComputedStyle(p.querySelector('.coast-route__photo')).opacity).toFixed(2)), body: panels.slice(0, 2).map(p => +(+getComputedStyle(p.querySelector('.coast-route__body')).opacity).toFixed(2)), bg: getComputedStyle(document.querySelector('.coast-route')).backgroundColor }); if (performance.now() - t0 < 900) requestAnimationFrame(tick); else resolve(out) }; requestAnimationFrame(tick) })`)
    report.samples[`crossfade-${language}`] = frames.filter((_, i) => i % 4 === 0)
    const mid = frames.find(f => f.t >= 250 && f.t <= 400)
    check(`${language} crossfade ≈0.6s with outgoing photo held beneath`, mid && mid.photo[1] > 0 && mid.photo[1] < 1 && mid.photo[0] === 1 && frames.at(-1).photo[1] === 1 && frames.at(-1).photo[0] === 0 && frames.at(-1).body[1] === 1, { mid, last: frames.at(-1) })

    // Map selection: focus stays on the control; the scene settles on the selection.
    await b.evaluate(`document.querySelectorAll('.bay-map__point')[3].focus(); document.querySelectorAll('.bay-map__point')[3].click()`)
    await sleep(1600)
    let s = await read()
    const target3 = g.start + (3 / 4 + .04) * g.dist
    check(`${language} map selection Elenite`, s.active === 3 && Math.abs(s.scrollY - target3) < 3 && s.focus.includes('bay-map__point') && s.segments.every(v => v === 0), { active: s.active, scrollY: s.scrollY, target3, focus: s.focus })
    // Rapid repeated selection settles on the latest location.
    await b.evaluate(`(() => { const p = document.querySelectorAll('.bay-map__point'); p[0].click(); setTimeout(() => p[3].click(), 40); setTimeout(() => p[1].click(), 90); setTimeout(() => p[2].click(), 150) })()`)
    const rapid = await b.evaluate(`new Promise(resolve => { const seen = []; const id = setInterval(() => seen.push(document.querySelector('[data-area-panel][data-active="true"]') && [...document.querySelectorAll('[data-area-panel]')].findIndex(p => p.dataset.active === 'true')), 50); setTimeout(() => { clearInterval(id); resolve(seen) }, 2200) })`)
    s = await read()
    const target2 = g.start + (2 / 4 + .04) * g.dist
    check(`${language} rapid selection settles on latest`, s.active === 2 && Math.abs(s.scrollY - target2) < 3 && s.photoOpacity.filter(x => x > 0).length === 1 && s.photoOpacity[2] === 1 && rapid.slice(4).every(x => x === 2), { active: s.active, scrollY: s.scrollY, target2, rapid })
    // Keyboard: arrows move and select; Tab reaches only the active panel's action.
    await b.evaluate(`document.querySelectorAll('.bay-map__point')[0].focus()`)
    await b.send('Input.dispatchKeyEvent', { type: 'keyDown', key: 'ArrowRight', code: 'ArrowRight', windowsVirtualKeyCode: 39 })
    await b.send('Input.dispatchKeyEvent', { type: 'keyUp', key: 'ArrowRight', code: 'ArrowRight', windowsVirtualKeyCode: 39 })
    await sleep(1500)
    s = await read()
    const arrowFocus = await b.evaluate(`document.activeElement.getAttribute('aria-label')`)
    check(`${language} arrow key selects next location`, s.active === 1 && arrowFocus.includes(language === 'bg' ? 'Несебър' : 'Nessebar'), { active: s.active, arrowFocus })
    await b.evaluate(`document.querySelectorAll('.bay-map__point')[3].focus()`)
    await b.key('Tab')
    const tabbed = await b.evaluate(`({href: document.activeElement.getAttribute('href'), visible: document.activeElement.matches(':focus-visible'), outline: getComputedStyle(document.activeElement).outlineWidth})`)
    check(`${language} Tab reaches only active panel action`, tabbed.href === '/discover?view=areas&area=nessebar' && tabbed.visible && parseFloat(tabbed.outline) >= 3, tabbed)
    // Discover action and route return.
    await b.evaluate(`document.activeElement.click()`)
    await b.wait(`location.pathname === '/discover'`)
    const discover = await b.evaluate(`location.pathname + location.search`)
    await sleep(600)
    await b.evaluate(`history.back()`)
    await b.wait(`location.pathname === '/' && !!document.querySelector('.coast-route')`)
    await sleep(1200)
    s = await read()
    // The opening reader is deliberately detached in the scene. Compare
    // listener counts at the same top-of-page position as 'before'.
    await b.evaluate(`scrollTo({top:0,behavior:'instant'})`); await sleep(400)
    const after = await listeners()
    check(`${language} Discover action and Back return`, discover === '/discover?view=areas&area=nessebar' && s.mode === 'pinned' && s.sceneCount === 1, { discover, mode: s.mode })
    check(`${language} no duplicate listeners after route return`, after.scroll === before.scroll && after.resize === before.resize && after.wheel === before.wheel, { before, after })
  }

  // Language switch keeps one controller and refreshes labels in place.
  {
    const before = await listeners()
    await b.lang('bg'); await b.lang('en'); await b.lang('bg')
    const s = await read()
    const after = await listeners()
    check('language switching: labels fresh, listeners unchanged', s.labels.every(l => l.startsWith('Покажи ')) && after.scroll === before.scroll, { before, after, labels: s.labels })
  }

  // Resize across breakpoints cleans up and re-initializes.
  {
    const before = await listeners()
    await b.viewport(768, 1024); await sleep(500)
    const tablet = await read()
    const trackTablet = await b.evaluate(`document.querySelector('.coast-route__track').offsetHeight - document.querySelector('.coast-route__stage').offsetHeight`)
    await b.viewport(1440, 900); await sleep(500)
    const desktop = await read()
    const after = await listeners()
    check('resize 1440→768→1440 cleans up', tablet.mode === 'flow' && tablet.inert.every(x => !x) && trackTablet === 0 && desktop.mode === 'pinned' && after.scroll === before.scroll && after.resize === before.resize, { before, after, tabletMode: tablet.mode, trackTablet })
  }

  // ---------- Mobile 390, BG and EN ----------
  for (const language of ['bg', 'en']) {
    await b.viewport(390, 844)
    await b.nav('/')
    await b.lang(language)
    await b.evaluate(`document.querySelector('.coast-route__map').scrollIntoView({block:'center',behavior:'instant'})`)
    await sleep(2400)
    let s = await read()
    const track = await b.evaluate(`({extra: document.querySelector('.coast-route__track').offsetHeight - document.querySelector('.coast-route__stage').offsetHeight, mapPos: getComputedStyle(document.querySelector('.coast-route__map')).position, labelFont: Math.min(...[...document.querySelectorAll('.bay-map__label, .bay-map__region')].map(el => parseFloat(getComputedStyle(el).fontSize)))})`)
    check(`${language} 390 flow, no pin, one-time reveal`, s.mode === 'flow' && track.extra === 0 && track.mapPos !== 'sticky' && s.segments.every(v => v === 0) && s.inert.every(x => !x) && !s.overflow, { segments: s.segments, track })
    check(`${language} 390 legibility and targets`, track.labelFont >= 12 && s.targets.every(t => t >= 44) && s.minFont >= 12 && s.minContrast >= 4.5, { labelFont: track.labelFont, targets: s.targets, minContrast: s.minContrast })
    if (language === 'bg') await capture('coast-route-mobile-bg-390.jpg')
    await b.evaluate(`document.querySelectorAll('.bay-map__point')[1].click()`)
    await sleep(1400)
    const landing = await b.evaluate(`({top: document.querySelectorAll('[data-area-panel]')[1].getBoundingClientRect().top, header: document.querySelector('.coast-nav').getBoundingClientRect().bottom, focus: document.activeElement.id})`)
    s = await read()
    check(`${language} 390 selection scrolls with header clearance`, landing.top >= landing.header && landing.top - landing.header < 40 && landing.focus === 'coast-route-nessebar' && s.active === 1, landing)
  }

  // ---------- Tablet 768 ----------
  {
    await b.viewport(768, 1024)
    await b.nav('/')
    await b.lang('bg')
    const mapPos = await b.evaluate(`getComputedStyle(document.querySelector('.coast-route__map')).position`)
    await b.evaluate(`document.querySelectorAll('.bay-map__point')[3].scrollIntoView({block:'center',behavior:'instant'})`)
    await sleep(300)
    await b.evaluate(`document.querySelectorAll('.bay-map__point')[3].focus(); document.querySelectorAll('.bay-map__point')[3].click()`)
    await sleep(1500)
    const landing = await b.evaluate(`({top: document.querySelectorAll('[data-area-panel]')[3].getBoundingClientRect().top, mapBottom: document.querySelector('.coast-route__map').getBoundingClientRect().bottom, focus: document.activeElement.className})`)
    let s = await read()
    check('768 sticky map; selection clears map', mapPos === 'sticky' && landing.top >= landing.mapBottom && landing.top - landing.mapBottom < 40 && s.active === 3 && s.segments.every(v => v === 0) && landing.focus.includes('bay-map__point') && !s.overflow, { mapPos, landing, segments: s.segments })
    await b.evaluate(`document.querySelectorAll('[data-area-panel]')[1].scrollIntoView({block:'start',behavior:'instant'}); scrollBy(0, -${1024 * .5})`)
    await sleep(900)
    s = await read()
    check('768 map follows visible panel', s.active === 1 && s.segments[0] === 0 && s.segments[1] === 1, { active: s.active, segments: s.segments })
    await b.viewport(768, 640); await sleep(500)
    const shortPos = await b.evaluate(`getComputedStyle(document.querySelector('.coast-route__map')).position`)
    check('768×640 short tablet uses normal-flow map', shortPos !== 'sticky', { shortPos })
  }

  // ---------- Spot checks 360 and 1920, short desktop ----------
  for (const [w, h] of [[360, 740], [1920, 1080], [1280, 600], [1366, 560]]) {
    await b.viewport(w, h)
    await b.nav('/')
    await b.lang('en')
    const g = await b.evaluate(geometry)
    const results = []
    for (const p of [.1, .4, .6, .9]) {
      // Flow layouts have no pinned distance; step through the panels instead.
      await b.evaluate(`scrollTo({top:${g.start + p * (g.dist || 3 * h)},behavior:'instant'})`)
      await sleep(800)
      results.push(await read())
    }
    const expectMode = w >= 1024 && h >= 600 ? 'pinned' : 'flow'
    const ok = results.every(s => s.mode === expectMode && !s.overflow && s.minFont >= 12 && (s.mode !== 'pinned' || (s.bodyBottom <= s.stageBottom && s.linkBottom <= s.stageBottom && s.stageTop >= s.headerBottom - .5)))
    check(`${w}×${h} ${expectMode}: no overflow or clipping`, ok, { modes: results.map(s => s.mode), bodyBottom: results.map(s => s.bodyBottom), stageBottom: results[0].stageBottom })
  }

  // ---------- Reduced motion (live change) ----------
  {
    await b.viewport(1440, 900)
    await b.nav('/')
    await b.lang('bg')
    const g = await b.evaluate(geometry)
    await b.evaluate(`scrollTo({top:${g.start + .55 * g.dist},behavior:'instant'})`)
    await sleep(800)
    await reduce(true)
    await sleep(400)
    let s = await read()
    const track = await b.evaluate(`({extra: document.querySelector('.coast-route__track').offsetHeight - document.querySelector('.coast-route__stage').offsetHeight, stagePos: getComputedStyle(document.querySelector('.coast-route__stage')).position})`)
    check('reduced (live): static layout, all panels, full line', s.mode === 'static' && track.extra === 0 && track.stagePos !== 'sticky' && s.inert.every(x => !x) && s.photoOpacity.every(x => x === 1) && s.bodyOpacity.every(x => x === 1) && s.segments.every(v => v === null), { track, segments: s.segments, photoOpacity: s.photoOpacity })
    await b.evaluate(`document.querySelector('.coast-route__map').scrollIntoView({behavior:'instant'}); scrollBy(0, 330)`)
    await sleep(200)
    await capture('coast-route-reduced-bg-1440.jpg')
    const immediate = await b.evaluate(`(() => { document.querySelectorAll('.bay-map__point')[2].click(); const top = document.querySelectorAll('[data-area-panel]')[2].getBoundingClientRect().top; return { top, header: document.querySelector('.coast-nav').getBoundingClientRect().bottom, focus: document.activeElement.id, ringDisplay: getComputedStyle(document.querySelectorAll('.bay-map__dot')[2], '::after').display } })()`)
    check('reduced: selection scrolls immediately, no ring', immediate.top >= immediate.header && immediate.top - immediate.header < 40 && immediate.focus === 'coast-route-sveti-vlas' && immediate.ringDisplay === 'none', immediate)
    s = await read()
    check('reduced: contrast and text size', s.minContrast >= 4.5 && s.minFont >= 12 && !s.overflow, { minContrast: s.minContrast })
    await reduce(false)
    await sleep(400)
    s = await read()
    check('reduced off (live): pinned again', s.mode === 'pinned', { mode: s.mode })
  }

  // ---------- Implemented failure fallback ----------
  {
    await b.viewport(768, 1024)
    await b.nav('/')
    // Break the controller's markup contract, then cross the breakpoint so it re-initializes.
    await b.evaluate(`document.querySelectorAll('[data-area-panel]')[3].removeAttribute('data-area-panel')`)
    await b.viewport(1440, 900)
    await sleep(600)
    const s = await b.evaluate(`({mode: document.querySelector('.coast-route').dataset.mode, panels: [...document.querySelectorAll('.coast-route__panel')].map(p => ({inert: p.inert, opacity: +getComputedStyle(p.querySelector('.coast-route__photo')).opacity})), segments: [...document.querySelectorAll('[data-route-segment]')].map(x => x.style.strokeDashoffset), extra: document.querySelector('.coast-route__track').offsetHeight - document.querySelector('.coast-route__stage').offsetHeight})`)
    check('init failure falls back to complete static scene', s.mode === 'static' && s.panels.every(p => !p.inert && p.opacity === 1) && s.segments.every(v => v === '') && s.extra === 0, s)
  }

  // ---------- Page metrics (no Lighthouse available) ----------
  for (const width of [390, 1440]) {
    await b.viewport(width, width < 768 ? 844 : 900)
    // A fresh route transition avoids Chrome restoring the previous viewport's
    // footer scroll position on same-URL navigation (a 0.2389 lab artifact).
    await b.nav('/discover'); await b.nav('/')
    await b.evaluate(`window.__cls = 0; new PerformanceObserver(l => { for (const e of l.getEntries()) if (!e.hadRecentInput) window.__cls += e.value }).observe({ type: 'layout-shift', buffered: true })`)
    for (let y = 0; y < 8; y++) { await b.evaluate(`scrollBy(0, innerHeight * .9)`); await sleep(250) }
    const metrics = await b.evaluate(`new Promise(resolve => new PerformanceObserver(l => { const e = l.getEntries().at(-1); resolve({ lcp: Math.round(e.startTime), lcpElement: e.element?.tagName + '.' + (e.element?.className || ''), cls: +window.__cls.toFixed(4) }) }).observe({ type: 'largest-contentful-paint', buffered: true }))`)
    report.samples[`metrics-${width}`] = metrics
    check(`${width} CLS while scrolling the page < 0.1`, metrics.cls < .1, metrics)
  }
} finally {
  b.close()
  report.summary = { total: report.checks.length, passed: report.checks.filter(c => c.pass).length, failures }
  fs.writeFileSync(path.join(out, process.env.REPORT_NAME ?? 'coast-route-verification.json'), JSON.stringify(report, null, 2) + '\n')
}
console.log(JSON.stringify(report.summary), report.captures)
if (failures) process.exitCode = 1
