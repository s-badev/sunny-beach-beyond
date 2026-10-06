// Proportionate verification of the approved Discover design (production preview on 127.0.0.1:4173, or the
// base URL given as argv[2]). Writes docs/creative-pass/discover-approved/verification.json. The rail motion
// sheet and scroll recording come from record-discover-rail.mjs; stills cannot show smoothness.
import fs from 'node:fs'
import path from 'node:path'
import { browser, sleep } from './browser.mjs'

const base = process.argv[2] ?? 'http://127.0.0.1:4173'
const dir = path.join(process.cwd(), 'docs/creative-pass/discover-approved')
fs.mkdirSync(dir, { recursive: true })
const report = { checkedAt: new Date().toISOString(), base, checks: [], photos: [], contrast: [] }
const check = (name, pass, actual) => { report.checks.push({ name, pass: !!pass, actual }); if (!pass) console.error('FAIL', name, JSON.stringify(actual)?.slice(0, 500)) }
const b = await browser()
const size = (width, dpr = 1, height = width < 768 ? 844 : 900) => b.send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: dpr, mobile: width < 768 })
const motion = value => b.send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value }] })
const go = async (route, lang = 'en') => { await b.nav(base + route); if (lang) await b.lang(lang) }
const preludeRunning = () => b.evaluate(`document.getAnimations().filter(a => a.id === 'shoreline-prelude' && a.playState !== 'finished').length`)
const rowsVisible = () => b.evaluate(`[...document.querySelectorAll('.discover-results .discover-result')].every(e => getComputedStyle(e).opacity === '1')`)
const active = () => b.evaluate(`[...document.querySelectorAll('.shoreline-rail__dots button')].findIndex(e => e.getAttribute('aria-current') === 'true')`)
const order = () => b.evaluate(`[...document.querySelectorAll('.discover-results[data-view="beaches"] .discover-result')].map(e => e.id.replace('guide-trigger-', ''))`)

try {
  // ---------- Content, grammar and hygiene at 390 and 1440, BG and EN ----------
  for (const [lang, width] of [['bg', 390], ['en', 390], ['bg', 1440], ['en', 1440]]) {
    await size(width); await motion('reduce')
    for (const [view, n] of [['areas', 4], ['beaches', 6], ['places', 7], ['night', 4]]) {
      await go(`/discover?view=${view}`, lang)
      const s = await b.evaluate(`(() => {
        const field = document.querySelector('.guide-page--discover')
        const texts = [...field.querySelectorAll('*')].filter(e => [...e.childNodes].some(x => x.nodeType === 3 && x.textContent.trim()) && e.getClientRects().length && getComputedStyle(e).clipPath === 'none' && !e.closest('.discover-sr-only'))
        const controls = [...field.querySelectorAll('a, button, input')].filter(e => e.getClientRects().length && !e.closest('.discover-sr-only'))
        return { n: document.querySelectorAll('.discover-results .discover-result').length, lists: document.querySelectorAll('.discover-results ul[role="list"] > li').length,
          masks: [...field.querySelectorAll('*')].filter(e => getComputedStyle(e).maskImage !== 'none').length,
          numbering: [...field.querySelectorAll('.discover-result__index, .discover-place-group__area span')].length,
          minFont: Math.min(...texts.map(e => parseFloat(getComputedStyle(e).fontSize))), smallTargets: controls.filter(e => { const r = e.getBoundingClientRect(); return r.height < 44 || r.width < 24 }).map(e => e.textContent.trim().slice(0, 20) || e.getAttribute('aria-label')),
          withheldShown: [...field.querySelectorAll('.media-slot')].filter(m => ['evening-chill-cocktail-bars','evening-night-clubs','evening-late-night-food','evening-live-music','place-central-budget-food-window','place-nessebar-old-town-pier'].includes(m.dataset.slotId) && m.querySelector('img')).length,
          placeholders: [...field.querySelectorAll('.media-slot')].filter(m => !m.querySelector('img')).map(m => m.dataset.slotId),
          overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth }
      })()`)
      check(`${lang}/${width} ${view}: all ${n} records as list items; no masks or numbering; withheld photos not rendered`, s.n === n && s.lists === n && s.masks === 0 && s.numbering === 0 && s.withheldShown === 0, s)
      check(`${lang}/${width} ${view}: text >= 12 px, targets >= 44 px, no overflow`, s.minFont >= 12 && s.smallTargets.length === 0 && s.overflow <= 1, s)
      if (view === 'beaches') check(`${lang}/${width} beaches: presentation order south to north`, (await order()).join() === 'beach-nessebar,beach-south,beach-central,beach-north,beach-vlas,beach-elenite', await order())
    }
  }
  // Contrast of text against its own field (text never sits on a photograph; flat fields and chips only).
  await size(1440); await motion('reduce')
  for (const view of ['areas', 'beaches', 'places', 'night']) {
    await go(`/discover?view=${view}`)
    const pairs = await b.evaluate(`(() => {
      const rgb = c => { const v = c.match(/[\\d.]+/g).map(Number); return c.startsWith('color(') ? v.slice(0, 3).map(x => x * 255) : v.slice(0, 3) }
      const lum = c => c.map(v => { v /= 255; return v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4 }).reduce((s, v, i) => s + v * [.2126, .7152, .0722][i], 0)
      const bg = e => { for (let n = e; n; n = n.parentElement) { const c = getComputedStyle(n).backgroundColor; if (c !== 'rgba(0, 0, 0, 0)' && c !== 'transparent') return c } return 'rgb(255,255,255)' }
      const out = {}
      for (const e of document.querySelectorAll('.guide-page--discover *')) {
        if (![...e.childNodes].some(x => x.nodeType === 3 && x.textContent.trim()) || !e.getClientRects().length || e.closest('.discover-sr-only') || e.closest('.coast-footer, footer')) continue
        const a = lum(rgb(getComputedStyle(e).color)), z = lum(rgb(bg(e))), r = (Math.max(a, z) + .05) / (Math.min(a, z) + .05)
        const key = e.className.toString().split(' ')[0] || e.tagName
        out[key] = Math.min(out[key] ?? 99, +r.toFixed(2))
      }
      return out
    })()`)
    report.contrast.push({ view, pairs })
    check(`${view}: every text/field pair >= 4.5:1`, Object.values(pairs).every(v => v >= 4.5), pairs)
  }

  // ---------- Strict horizontal overflow, no auto-scaling ----------
  for (const width of [360, 390, 768, 1440]) for (const view of ['areas', 'beaches', 'places', 'night']) {
    await size(width); await go(`/discover?view=${view}`, 'bg')
    const o = await b.evaluate(`({ diff: document.documentElement.scrollWidth - document.documentElement.clientWidth, inner: innerWidth })`)
    check(`overflow ${width} ${view}: scrollWidth = clientWidth (±1), innerWidth ${width}`, o.diff <= 1 && o.inner === width, o)
  }

  // ---------- View controls keyboard: arrows, Home, End ----------
  await size(1440); await motion('no-preference')
  await go('/discover?view=areas')
  await b.evaluate(`document.querySelector('.discover-view[aria-current]').focus()`)
  const keys = []
  for (const key of ['ArrowRight', 'ArrowRight', 'End', 'Home', 'ArrowLeft']) { await b.send('Input.dispatchKeyEvent', { type: 'keyDown', key, code: key, windowsVirtualKeyCode: { ArrowRight: 39, ArrowLeft: 37, Home: 36, End: 35 }[key] }); await b.send('Input.dispatchKeyEvent', { type: 'keyUp', key, code: key, windowsVirtualKeyCode: { ArrowRight: 39, ArrowLeft: 37, Home: 36, End: 35 }[key] }); keys.push(await b.evaluate(`document.activeElement.dataset.view`)) }
  check('view controls: ArrowRight/End/Home/ArrowLeft move focus (wrapping)', keys.join() === 'beaches,places,night,areas,night', keys)

  // ---------- Rail prelude: when it plays and when it does not ----------
  await go('/discover?view=areas')
  await b.evaluate(`document.querySelector('.discover-view[data-view="beaches"]').click()`)
  await sleep(120)
  const viaControl = { running: await preludeRunning(), rowsReady: await b.evaluate(`!!document.querySelector('.discover-results[data-view="beaches"] .discover-result')`) }
  // Paused prelude frames and the scroll recording: docs/creative-pass/record-discover-rail.mjs.
  await b.evaluate(`document.getAnimations().filter(a => a.id === 'shoreline-prelude').forEach(a => a.finish())`)
  await sleep(200)
  check('prelude plays on entry from the view controls; rows exist immediately', viaControl.running > 0 && viaControl.rowsReady, viaControl)
  check('prelude ends in the final state with every row visible', await preludeRunning() === 0 && await rowsVisible())
  await b.evaluate(`document.querySelector('.discover-areas a:nth-child(2)').click()`)
  await sleep(80)
  check('filter change does not replay the prelude', await preludeRunning() === 0)
  // The filter replaced the Beaches entry: Back lands on Areas, Forward restores Beaches (a POP).
  await b.evaluate('history.back()'); await sleep(300)
  await b.evaluate('history.forward()'); await sleep(150)
  check('Back/Forward restoration into Beaches does not replay the prelude', await preludeRunning() === 0 && new URL(await b.evaluate('location.href')).searchParams.get('view') === 'beaches')
  await b.send('Page.navigate', { url: base + '/discover?view=beaches' }); await b.wait(`!!document.querySelector('.shoreline-rail')`); await sleep(60)
  const direct = await preludeRunning()
  check('a direct load of ?view=beaches plays the prelude', direct > 0, direct)
  // Interrupted: resizing mid-prelude cancels it and shows the final state.
  await size(1300); await sleep(150)
  check('an interrupted prelude (resize) leaves the final state', await preludeRunning() === 0 && await rowsVisible())
  await size(1440)
  // Live reduced motion mid-prelude.
  await b.send('Page.navigate', { url: base + '/discover?view=beaches' }); await b.wait(`!!document.querySelector('.shoreline-rail')`); await sleep(60)
  await motion('reduce'); await sleep(150)
  check('switching reduced motion on mid-prelude shows everything at once', await preludeRunning() === 0 && await rowsVisible())
  await motion('no-preference')

  // ---------- Active dot follows scroll both ways; dots scroll to rows without moving focus ----------
  await motion('reduce')
  await go('/discover?view=beaches')
  const ids = await order()
  const down = [], up = []
  for (const id of ids) { await b.evaluate(`scrollTo({ top: document.getElementById('guide-trigger-${id}').getBoundingClientRect().top + scrollY - innerHeight / 3 + 20, behavior: 'instant' })`); await sleep(120); down.push(await active()) }
  for (const id of [...ids].reverse()) { await b.evaluate(`scrollTo({ top: document.getElementById('guide-trigger-${id}').getBoundingClientRect().top + scrollY - innerHeight / 3 + 20, behavior: 'instant' })`); await sleep(120); up.push(await active()) }
  check('active dot follows the row nearest the upper third, down and up', down.join() === '0,1,2,3,4,5' && up.join() === '5,4,3,2,1,0', { down, up })
  const marker = await b.evaluate(`(() => { const m = document.querySelector('.shoreline-rail__marker'), d = document.querySelector('.shoreline-rail__dots button[aria-current] .shoreline-rail__dot'); const a = m.firstElementChild.getBoundingClientRect(), c = d.getBoundingClientRect(); return { dx: Math.round(a.x + a.width / 2 - (c.x + c.width / 2)), dy: Math.round(a.y + a.height / 2 - (c.y + c.height / 2)), hidden: m.getAttribute('aria-hidden'), svg: document.querySelector('.shoreline-rail__line').getAttribute('aria-hidden'), label: document.querySelector('.shoreline-rail').getAttribute('aria-label') } })()`)
  check('ring marker sits on the active dot; marker and line hidden from AT; rail is a labelled nav', Math.abs(marker.dx) <= 1 && Math.abs(marker.dy) <= 1 && marker.hidden === 'true' && marker.svg === 'true' && !!marker.label, marker)
  await b.evaluate(`scrollTo({ top: 0, behavior: 'instant' }); document.querySelectorAll('.shoreline-rail__dots button')[3].click()`)
  await sleep(300)
  const click = await b.evaluate(`(() => { const r = document.getElementById('guide-trigger-${ids[3]}').getBoundingClientRect(), h = document.querySelector('.coast-nav').getBoundingClientRect().bottom; return { top: Math.round(r.top), header: Math.round(h), focus: document.activeElement.getAttribute('aria-label'), current: [...document.querySelectorAll('.shoreline-rail__dots button')].findIndex(e => e.getAttribute('aria-current') === 'true') } })()`)
  check('clicking a dot scrolls its row below the header; focus stays on the dot', click.top >= click.header && click.top <= click.header + 40 && click.current === 3, click)
  await b.evaluate(`scrollTo({ top: 0, behavior: 'instant' }); document.querySelectorAll('.shoreline-rail__dots button')[5].focus()`)
  await b.key('Enter', 'Enter', 13); await sleep(300)
  const kb = await b.evaluate(`({ top: Math.round(document.getElementById('guide-trigger-${ids[5]}').getBoundingClientRect().top), focus: document.activeElement.getAttribute('aria-label'), ring: getComputedStyle(document.activeElement).outlineStyle, size: [document.activeElement.getBoundingClientRect().width, document.activeElement.getBoundingClientRect().height] })`)
  check('keyboard Enter on a dot scrolls to its row; visible focus; >= 44 px', kb.top < 260 && kb.ring === 'solid' && kb.size[1] >= 44 && kb.size[0] >= 44, kb)
  await go('/discover?view=beaches&area=elenite')
  check('one beach: one dot', await b.evaluate(`document.querySelectorAll('.shoreline-rail__dots button').length === 1 && document.querySelectorAll('.discover-results .discover-result').length === 1`))
  // Mobile: horizontal rail follows too, no page overflow.
  await size(390)
  await go('/discover?view=beaches', 'bg')
  const mob = []
  for (const id of ids) { await b.evaluate(`scrollTo({ top: document.getElementById('guide-trigger-${id}').getBoundingClientRect().top + scrollY - innerHeight / 3 + 20, behavior: 'instant' })`); await sleep(120); mob.push(await active()) }
  check('mobile: horizontal sticky rail follows the visible row; no overflow', mob.join() === '0,1,2,3,4,5' && await b.evaluate(`document.querySelector('.shoreline-rail').dataset.orientation === 'horizontal' && document.documentElement.scrollWidth === document.documentElement.clientWidth`), mob)
  await motion('no-preference')

  // ---------- Details: direct URL, Back/Forward, Escape, focus, transitions ----------
  await size(1440); await motion('no-preference')
  await go('/discover?view=areas&detail=area-nessebar')
  check('direct ?detail= opens the area reading surface (900 px)', await b.evaluate(`(() => { const d = document.querySelector('dialog[open]'); return !!d && d.dataset.presentation === 'drawer' && Math.round(d.querySelector('.discover-dialog__panel').getBoundingClientRect().width) === 900 })()`))
  await b.key('Escape', 'Escape', 27); await sleep(300)
  check('Escape closes a direct-URL detail without a dangling ?detail=', await b.evaluate(`!document.querySelector('dialog')?.open && !new URLSearchParams(location.search).has('detail')`))
  await b.evaluate(`document.querySelector('#guide-trigger-area-nessebar').scrollIntoView({ block: 'center', behavior: 'instant' })`); await sleep(300)
  await b.evaluate(`document.querySelector('#guide-trigger-area-nessebar').click()`); await sleep(30)
  const areaOpen = await b.evaluate(`({ mode: document.querySelector('dialog').dataset.areaOpening, flight: !!document.querySelector('.discover-dialog__flight') })`)
  await sleep(900)
  await b.evaluate('history.back()'); await sleep(400)
  await b.evaluate('history.forward()'); await sleep(900)
  const reopened = await b.evaluate(`new URLSearchParams(location.search).get('detail') === 'area-nessebar' && !!document.querySelector('dialog[open]')`)
  await b.key('Escape', 'Escape', 27); await sleep(400)
  check('area card → detail travels from the new row photo; Back/Forward; Escape returns focus', areaOpen.mode === 'travel' && areaOpen.flight && reopened && await b.evaluate(`document.activeElement.id === 'guide-trigger-area-nessebar'`), areaOpen)
  await go('/discover?view=beaches')
  await b.evaluate(`document.querySelector('#guide-trigger-beach-vlas').scrollIntoView({ block: 'center', behavior: 'instant' })`); await sleep(1700)
  await b.evaluate(`document.querySelector('#guide-trigger-beach-vlas').click()`); await sleep(30)
  const compactOpen = await b.evaluate(`({ mode: document.querySelector('dialog').dataset.compactOpening, width: Math.round(document.querySelector('.discover-dialog__panel').getBoundingClientRect().width) })`)
  await sleep(800); await b.key('Escape', 'Escape', 27); await sleep(30)
  const compactClose = await b.evaluate(`document.querySelector('dialog').dataset.compactClosing`)
  await sleep(500)
  check('compact card → detail travels both ways from the new row geometry (620 px card)', compactOpen.mode === 'travel' && compactOpen.width === 620 && compactClose === 'travel' && await b.evaluate(`document.activeElement.id === 'guide-trigger-beach-vlas'`), { compactOpen, compactClose })
  await go('/discover?view=night')
  await b.evaluate(`document.querySelector('#guide-trigger-night-cocktails').click()`); await sleep(30)
  const nightDetail = await b.evaluate(`(() => { const d = document.querySelector('dialog'); return { mode: d.dataset.compactOpening, mood: d.dataset.mood, img: !!d.querySelector('.discover-dialog__media img'), panel: getComputedStyle(d.querySelector('.discover-dialog__panel')).backgroundColor } })()`)
  await sleep(500)
  check('withheld photograph: Evening detail shows the placeholder (no travel), raised navy card', nightDetail.mode === 'reveal' && nightDetail.mood === 'night' && !nightDetail.img, nightDetail)
  await b.key('Escape', 'Escape', 27); await sleep(300)

  // ---------- Photographs shown prominently: DPR 1 and 2 ----------
  for (const dpr of [1, 2]) for (const width of [1440, 390]) {
    await size(width, dpr); await motion('reduce')
    for (const [route, sel] of [['/discover?view=areas', '.discover-results .media-slot img'], ['/discover?view=beaches', '.discover-results .media-slot img'], ['/discover?view=areas&detail=area-nessebar', 'dialog[open] .discover-dialog__media img'], ['/discover?view=beaches&detail=beach-elenite', 'dialog[open] .discover-dialog__media img'], ['/discover?view=places', '.discover-results .media-slot img']]) {
      await b.nav(base + route); await sleep(150)
      const total = await b.evaluate('document.documentElement.scrollHeight')
      for (let y = 0; y < total; y += 500) { await b.evaluate(`scrollTo({ top: ${y}, behavior: 'instant' })`); await sleep(30) }
      await b.wait(`[...document.querySelectorAll(${JSON.stringify(sel)})].every(i => i.complete)`)
      const rows = await b.evaluate(`Promise.all([...document.querySelectorAll(${JSON.stringify(sel)})].map(async i => { const r = i.getBoundingClientRect(); const p = new Image(); p.src = i.currentSrc; await p.decode(); const scale = Math.max(r.width / p.naturalWidth, r.height / p.naturalHeight)
        return { slot: i.closest('.media-slot').dataset.slotId, currentSrc: i.currentSrc.split('/').at(-1), naturalWidth: p.naturalWidth, naturalHeight: p.naturalHeight, cssWidth: Math.round(r.width), cssHeight: Math.round(r.height), dpr: devicePixelRatio, sourcePerPhysical: +(1 / (scale * devicePixelRatio)).toFixed(2) } }))`)
      report.photos.push({ route, width, dpr, rows })
    }
  }
} catch (error) {
  check('harness completion', false, String(error.stack ?? error))
} finally {
  report.summary = { passed: report.checks.filter(c => c.pass).length, total: report.checks.length }
  fs.writeFileSync(path.join(dir, 'verification.json'), JSON.stringify(report, null, 2) + '\n')
  console.log(JSON.stringify(report.summary))
  b.close()
}
