import fs from 'node:fs'
import path from 'node:path'
import { browser, out, sleep } from './browser.mjs'

const b = await browser()
const checks = []
const expectedCounts = { areas: 4, beaches: 6, places: 7, night: 4 }
const report = {
  checkedAt: '2026-10-02',
  settings: { url: 'http://127.0.0.1:4173', height: 900, DPR: 1, throttling: 'none' },
  expectedGlobalCounts: expectedCounts,
  checks,
  unmeasured: ['physical touch hardware', 'screen-reader speech', 'non-Chrome engines', '200% zoom', 'deployed host'],
}
const check = (name, pass, actual) => {
  const result = { name, pass: Boolean(pass) }
  if (!pass && actual !== undefined) result.actual = actual
  checks.push(result)
  if (!pass) console.error('FAIL', name, JSON.stringify(actual))
}
const viewState = () => b.evaluate(`(() => ({
  url: location.pathname + location.search,
  idx: history.state?.idx,
  overflow: document.documentElement.scrollWidth - innerWidth,
  resultCount: document.querySelectorAll('.discover-result').length,
  empty: Boolean(document.querySelector('.discover-empty')),
  views: [...document.querySelectorAll('.discover-view')].map(link => ({
    view: new URL(link.href).searchParams.get('view'),
    href: new URL(link.href).pathname + new URL(link.href).search,
    count: Number.parseInt(link.querySelector('small')?.textContent ?? '', 10),
    ariaDisabled: link.getAttribute('aria-disabled'),
    pointerEvents: getComputedStyle(link).pointerEvents,
    opacity: getComputedStyle(link).opacity,
    imageOpacity: getComputedStyle(link.querySelector('img')).opacity,
    imageFilter: getComputedStyle(link.querySelector('img')).filter,
    current: link.getAttribute('aria-current'),
    width: link.getBoundingClientRect().width,
    height: link.getBoundingClientRect().height,
  })),
}))()`)
const selector = view => `.discover-view[href*="view=${view}"]`
const point = async view => b.evaluate(`(() => { const r=document.querySelector('${selector(view)}').getBoundingClientRect(); return {x:r.x+r.width/2,y:r.y+r.height/2} })()`)
const mouse = async view => {
  const p = await point(view)
  await b.send('Input.dispatchMouseEvent', { type: 'mousePressed', x: p.x, y: p.y, button: 'left', clickCount: 1 })
  await b.send('Input.dispatchMouseEvent', { type: 'mouseReleased', x: p.x, y: p.y, button: 'left', clickCount: 1 })
}
const touch = async view => {
  const p = await point(view)
  await b.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: p.x, y: p.y, radiusX: 1, radiusY: 1, force: 1, id: 1 }] })
  await b.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
}
const waitFor = view => b.wait(`new URLSearchParams(location.search).get('view')==='${view}' && !new URLSearchParams(location.search).has('area') && document.querySelector('${selector(view)}')?.getAttribute('aria-current')==='page' && document.querySelectorAll('.discover-result').length===${expectedCounts[view]}`)

try {
  report.browser = (await b.send('Browser.getVersion')).product
  for (const language of ['bg', 'en']) for (const width of [360, 390, 768, 1440, 1920]) {
    const name = `${language}/${width}`
    await b.viewport(width)
    await b.nav('/discover?view=places&area=nessebar')
    await b.lang(language)

    const before = await viewState()
    check(`${name}: all four primary choices enabled with global totals`, before.views.length === 4 && before.views.every(item =>
      item.count === expectedCounts[item.view] && item.ariaDisabled === null && item.pointerEvents !== 'none' && item.opacity === '1' &&
      item.imageOpacity === '1' && item.imageFilter === 'none' && item.width >= 44 && item.height >= 44 && !item.href.includes('area=')), before)

    await mouse('night')
    await waitFor('night')
    await sleep(220)
    const evening = await viewState()
    check(`${name}: mouse opens Evening and resets area in one push`, evening.url === '/discover?view=night' && evening.idx === before.idx + 1 && evening.resultCount === 4 && evening.views.find(item => item.view === 'night')?.current === 'page', evening)
    check(`${name}: Evening has four records and no horizontal overflow`, evening.resultCount === expectedCounts.night && evening.overflow <= 1, evening)

    await b.send('Page.reload')
    await b.wait("document.querySelectorAll('.discover-result').length===4")
    check(`${name}: refresh preserves reset Evening URL`, (await viewState()).url === '/discover?view=night')
    await b.evaluate('history.back()')
    await b.wait("location.search==='?view=places&area=nessebar'")
    check(`${name}: Back restores prior Places/Nessebar entry`, (await viewState()).resultCount === 2)
    await b.evaluate('history.forward()')
    await waitFor('night')
    check(`${name}: Forward restores Evening/All areas`, (await viewState()).resultCount === 4)

    for (const choice of Object.keys(expectedCounts)) {
      await b.nav('/discover?view=places&area=nessebar')
      await b.evaluate(`document.querySelector('${selector(choice)}').focus()`)
      await b.key('Enter')
      await waitFor(choice)
      const state = await viewState()
      check(`${name}: keyboard opens ${choice}`, state.views.find(item => item.view === choice)?.current === 'page' && state.resultCount === expectedCounts[choice] && state.overflow <= 1, state)
    }

    await b.send('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 1 })
    for (const choice of Object.keys(expectedCounts)) {
      await b.nav('/discover?view=places&area=nessebar')
      await touch(choice)
      await waitFor(choice)
      const state = await viewState()
      check(`${name}: touch opens ${choice}`, state.views.find(item => item.view === choice)?.current === 'page' && state.resultCount === expectedCounts[choice] && state.overflow <= 1, state)
    }
    await b.send('Emulation.setTouchEmulationEnabled', { enabled: false })

    const query = 'no-such-coastal-result-92741'
    await b.nav(`/discover?view=places&area=nessebar&q=${query}`)
    await mouse('night')
    await b.wait(`new URLSearchParams(location.search).get('view')==='night' && new URLSearchParams(location.search).get('q')==='${query}'`)
    const search = await viewState()
    check(`${name}: zero-result search is preserved and uses existing empty state`, search.url === `/discover?view=night&q=${query}` && search.empty && search.resultCount === 0 && search.views.every(item => item.ariaDisabled === null), search)

  }

  for (const language of ['bg', 'en']) for (const width of [360, 390, 768, 1440, 1920]) {
    const contextBrowser = await browser()
    const name = `${language}/${width}`
    try {
      await contextBrowser.viewport(width)
      await contextBrowser.nav('/discover?view=night')
      await contextBrowser.lang(language)
      await contextBrowser.evaluate("document.querySelector('#guide-trigger-night-clubs').scrollIntoView({block:'center',behavior:'instant'}); undefined")
      const scroll = await contextBrowser.evaluate('scrollY')
      await contextBrowser.evaluate("document.querySelector('#guide-trigger-night-clubs').click(); undefined")
      await contextBrowser.wait("!!document.querySelector('dialog[open]')")
      await contextBrowser.evaluate("document.querySelector('.discover-dialog__plan').click(); undefined")
      await contextBrowser.wait("location.pathname==='/plan' && !!document.querySelector('.plan-back__link')")
      const back = await contextBrowser.evaluate("document.querySelector('.plan-back__link').getAttribute('href')")
      await contextBrowser.evaluate("document.querySelector('.plan-back__link').click(); undefined")
      await contextBrowser.wait("location.pathname==='/discover' && location.search==='?view=night' && !document.querySelector('dialog[open]')")
      await contextBrowser.wait(`Math.abs(scrollY-${scroll})<2 && document.activeElement?.id==='guide-trigger-night-clubs'`)
      const returned = await contextBrowser.evaluate(`({scroll:scrollY,focus:document.activeElement?.id,url:location.pathname+location.search})`)
      check(`${name}: contextual Plan return keeps closed Evening context`, back === '/discover?view=night' && Math.abs(returned.scroll - scroll) < 2 && returned.focus === 'guide-trigger-night-clubs', { back, scroll, returned })
    } finally {
      contextBrowser.close()
    }
  }
} catch (error) {
  check('harness completion', false, String(error.stack ?? error))
} finally {
  b.close()
  report.passed = checks.filter(item => item.pass).length
  report.failed = checks.length - report.passed
  fs.writeFileSync(path.join(out, 'discover-primary-views-verification.json'), JSON.stringify(report, null, 2) + '\n')
  console.log(`${report.passed}/${checks.length} passed`)
  if (report.failed) process.exitCode = 1
}
