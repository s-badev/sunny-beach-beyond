import fs from 'node:fs'
import path from 'node:path'
import { browser, out, sleep } from './browser.mjs'

const report = { checkedAt: new Date().toISOString(), settings: { url: 'http://127.0.0.1:4173', height: 900, DPR: 1, throttling: 'none' }, checks: [] }
const check = (name, pass, actual) => {
  report.checks.push({ name, pass: Boolean(pass), actual })
  if (!pass) console.error('FAIL', name, JSON.stringify(actual))
}
const b = await browser()
const click = selector => b.evaluate(`document.querySelector(${JSON.stringify(selector)}).click()`)
const isOpen = () => b.evaluate("!!document.querySelector('dialog[open]')")
const mouse = (type, x, y) => b.send('Input.dispatchMouseEvent', { type, x, y, button: 'left', clickCount: 1 })
const touch = (type, x, y) => b.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y, id: 1 }] })
async function pointer(x, y, useTouch = false) {
  if (useTouch) { await touch('touchStart', x, y); await touch('touchEnd', x, y) }
  else { await mouse('mousePressed', x, y); await mouse('mouseReleased', x, y) }
}
const outside = () => b.evaluate("(() => { const p=document.querySelector('.discover-dialog__panel').getBoundingClientRect(); return {x:p.left>12?Math.floor(p.left/2):Math.min(innerWidth-4,Math.ceil(p.right+4)), y:Math.round(Math.max(p.top+10,Math.min(450,p.bottom-10))), panel:p.toJSON()} })()")
const inside = () => b.evaluate("(() => { const r=document.querySelector('.discover-dialog__copy p').getBoundingClientRect(); return {x:Math.round(r.left+Math.min(30,r.width/3)),y:Math.round(r.top+Math.min(12,r.height/2))} })()")
const before = () => b.evaluate('({scroll:scrollY,idx:history.state.idx,focus:document.activeElement.id})')
async function open(id) {
  await b.evaluate(`document.getElementById('guide-trigger-${id}').scrollIntoView({block:'center',behavior:'instant'})`)
  await sleep(70)
  const state = await before()
  await click(`#guide-trigger-${id}`)
  await b.wait("!!document.querySelector('dialog[open]')")
  return state
}
async function closed(name, id, state) {
  await b.wait("!document.querySelector('dialog')?.open && !new URLSearchParams(location.search).has('detail')")
  const actual = await before()
  check(name, actual.focus === `guide-trigger-${id}` && Math.abs(actual.scroll - state.scroll) < 2 && actual.idx === state.idx, actual)
}
try {
  report.browser = (await b.send('Browser.getVersion')).product
  for (const language of ['bg', 'en']) for (const width of [360, 390, 768, 1440, 1920]) {
    await b.viewport(width)
    for (const { route, id, kind } of [
      { route: '/discover?view=areas', id: 'area-nessebar', kind: 'drawer' },
      { route: '/discover?view=beaches', id: 'beach-central', kind: 'compact' },
    ]) {
      await b.nav(route); await b.lang(language)
      const label = `${language}/${width}/${kind}`
      let state = await open(id)
      await sleep(230)
      const layout = await b.evaluate("(() => { const d=document.querySelector('dialog'),p=d.querySelector('.discover-dialog__panel'); return {presentation:d.dataset.presentation,buttons:d.querySelectorAll('button').length,backdropTab:d.querySelector('.discover-dialog__backdrop').tabIndex,backdropHidden:d.querySelector('.discover-dialog__backdrop').getAttribute('aria-hidden'),panel:p.getBoundingClientRect().toJSON(),overflow:document.documentElement.scrollWidth-innerWidth}})()")
      check(`${label}: presentation, one close, passive backdrop, no overflow`, layout.presentation === kind && layout.buttons === 1 && layout.backdropHidden === 'true' && layout.backdropTab < 0 && layout.overflow <= 1, layout)
      const point = await outside()
      if (point.x < 0 || point.x >= width || (kind === 'drawer' && width < 1024)) {
        await pointer(2, 450)
        check(`${label}: full-height mobile has no outside close`, await isOpen())
      } else {
        const contentPoint = await inside()
        await pointer(contentPoint.x, contentPoint.y)
        check(`${label}: pointer inside content stays open`, await isOpen())
        const mediaPoint = await b.evaluate("(() => { const r=document.querySelector('.discover-dialog__media').getBoundingClientRect();return {x:Math.round(r.left+r.width/2),y:Math.round(r.top+r.height/2)} })()")
        await pointer(mediaPoint.x, mediaPoint.y)
        check(`${label}: media scrim pointer stays open`, await isOpen())
        const scrollPoint = await b.evaluate("(() => { const r=document.querySelector('.discover-dialog__content').getBoundingClientRect();return {x:Math.floor(r.right-2),y:Math.round(r.top+Math.min(80,r.height/2))} })()")
        await pointer(scrollPoint.x, scrollPoint.y)
        check(`${label}: scroller edge pointer stays open`, await isOpen())
        await mouse('mousePressed', contentPoint.x, contentPoint.y)
        await mouse('mouseMoved', point.x, point.y)
        await mouse('mouseReleased', point.x, point.y)
        check(`${label}: text drag released on backdrop stays open`, await isOpen())
        await pointer(point.x, point.y, width < 768)
        await closed(`${label}: backdrop closes with card focus, scroll and history`, id, state)
        state = await open(id)
        await sleep(230)
        await pointer(point.x, point.y)
        await closed(`${label}: mouse backdrop closes`, id, state)
      }
      if (await isOpen()) { await click('.discover-dialog__close'); await closed(`${label}: visible close works`, id, state) }
      state = await open(id)
      await b.key('Escape')
      await closed(`${label}: Escape works`, id, state)
      state = await open(id)
      await click('.discover-dialog__close')
      await closed(`${label}: X or mobile back works`, id, state)
    }
    console.log('Completed', language, width)
  }
  for (const language of ['bg', 'en']) for (const width of [390, 1440]) {
    await b.viewport(width); await b.nav('/discover?view=beaches&detail=beach-central'); await b.lang(language)
    await b.wait("!!document.querySelector('dialog[open]')")
    await sleep(240)
    const idx = await b.evaluate('history.state.idx')
    const p = await outside(); await pointer(p.x, p.y)
    await b.wait("!document.querySelector('dialog')?.open")
    check(`${language}/${width}: directly loaded detail closes by replace`, await b.evaluate(`history.state.idx===${idx} && !new URLSearchParams(location.search).has('detail')`))
    const state = await open('beach-central')
    await b.send('Page.reload'); await b.wait("!!document.querySelector('dialog[open]')")
    await b.evaluate('history.back()'); await b.wait("!document.querySelector('dialog')?.open")
    check(`${language}/${width}: refreshed opened detail Back closes`, await b.evaluate("!new URLSearchParams(location.search).has('detail')"))
    await b.evaluate('history.forward()'); await b.wait("!!document.querySelector('dialog[open]')")
    check(`${language}/${width}: Forward reopens URL detail`, await b.evaluate("new URLSearchParams(location.search).get('detail')==='beach-central'"))
    await click('.discover-dialog__close'); await closed(`${language}/${width}: reopened close restores origin`, 'beach-central', state)
    await b.send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] })
    const reducedState = await open('beach-central'); await sleep(230)
    const p2 = await outside(); await pointer(p2.x, p2.y); await closed(`${language}/${width}: reduced motion backdrop close`, 'beach-central', reducedState)
    await b.send('Emulation.setEmulatedMedia', { features: [] })
  }
  for (const language of ['bg', 'en']) {
    await b.viewport(390); await b.nav('/discover?view=beaches'); await b.lang(language)
    const opened = await b.evaluate("(() => { document.querySelector('#guide-trigger-beach-central').click();return performance.now() })()")
    await b.wait("!!document.querySelector('dialog[open]')")
    const p = await outside()
    const elapsed = await b.evaluate(`performance.now()-${opened}`)
    if (elapsed < 180) {
      await pointer(p.x, p.y)
      check(`${language}/390: opening 200 ms guard ignores backdrop`, await isOpen(), { elapsed })
    } else report.unmeasured = [...(report.unmeasured ?? []), `${language}/390 opening guard: browser setup exceeded 180 ms before pointer`]
    await sleep(230)
    await pointer(p.x, p.y)
    await b.wait("!document.querySelector('dialog')?.open")
    check(`${language}/390: later backdrop pointer closes`, await b.evaluate("!new URLSearchParams(location.search).has('detail')"))
  }
} catch (error) { check('harness completion', false, String(error.stack ?? error)) }
finally {
  b.close()
  report.passed = report.checks.filter(x => x.pass).length
  report.failed = report.checks.length - report.passed
  fs.writeFileSync(path.join(out, 'detail-backdrop-verification.json'), JSON.stringify(report, null, 2) + '\n')
}
console.log(`${report.passed}/${report.checks.length} passed`)
if (report.failed) process.exitCode = 1
