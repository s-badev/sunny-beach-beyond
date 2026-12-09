import fs from 'node:fs'
import path from 'node:path'
import { browser, out, sleep } from './browser.mjs'

const b = await browser()
const report = { checkedAt: new Date().toISOString(), settings: { preview: 'http://127.0.0.1:4173', widths: [390, 1440], height: 900, dpr: 1, throttling: 'none' }, checks: [], screenshots: [] }
const check = (name, pass, actual) => {
  report.checks.push({ name, pass: !!pass, ...(!pass && actual !== undefined ? { actual } : {}) })
  if (!pass) console.error('FAIL', name, JSON.stringify(actual))
}
const state = () => b.evaluate(`(() => ({url:location.pathname+location.search, index:history.state?.idx, scroll:scrollY, overflow:document.documentElement.scrollWidth-innerWidth,
  active:[...document.querySelectorAll('.discover-view[aria-current]')].map(e=>new URL(e.href).searchParams.get('view')),
  total:[...document.querySelectorAll('.discover-view')].map(e=>parseInt(e.querySelector('small').textContent,10)),
  count:document.querySelectorAll('.discover-result').length, empty:!!document.querySelector('.discover-empty'),
  visible:[...document.querySelectorAll('.discover-result')].filter(e=>{const r=e.getBoundingClientRect();return r.bottom>0&&r.top<innerHeight}).length,
  animations:document.getAnimations().filter(a=>a.effect?.target?.classList?.contains('discover-result')).map(a=>({duration:a.effect.getTiming().duration,delay:a.effect.getTiming().delay,playState:a.playState})),
  viewBackground:getComputedStyle(document.querySelector('.discover-view[aria-current]')).backgroundColor,
  resultBackground:document.querySelector('.discover-results')?getComputedStyle(document.querySelector('.discover-results')).backgroundColor:null}) )()`)
const click = selector => b.evaluate(`document.querySelector(${JSON.stringify(selector)}).click()`)
const view = choice => `.discover-view[href*="view=${choice}"]`
async function screenshot(name) {
  const result = await b.send('Page.captureScreenshot', { format: 'jpeg', quality: 72 })
  const file = path.join(out, name)
  fs.writeFileSync(file, Buffer.from(result.data, 'base64'))
  report.screenshots.push(path.relative(process.cwd(), file).replaceAll('\\', '/'))
}
async function close() {
  await click('.discover-dialog__close')
  await b.wait("!document.querySelector('dialog')?.open")
}
try {
  report.browser = (await b.send('Browser.getVersion')).product
  for (const language of ['bg', 'en']) for (const width of [390, 1440]) {
    const name = `${language}/${width}`
    await b.viewport(width)
    await b.nav('/discover?view=beaches')
    await b.lang(language)
    await b.evaluate("scrollTo({top:document.querySelector('.discover-views').getBoundingClientRect().top+scrollY-100,behavior:'instant'})")
    await sleep(80)
    const first = await state()
    check(`${name} initial counts and no overflow`, first.total.join(',') === '4,6,7,4' && first.overflow <= 1, first)
    for (const choice of ['areas', 'places', 'night', 'beaches']) {
      const oldIndex = (await state()).index
      await click(view(choice))
      await b.wait(`document.querySelector('${view(choice)}')?.getAttribute('aria-current')==='page'`)
      const immediate = await state()
      check(`${name} ${choice} immediate URL/count/current state`, immediate.active.join(',') === choice && immediate.count === { areas: 4, places: 7, night: 4, beaches: 6 }[choice] && immediate.index === oldIndex + 1 && immediate.overflow <= 1 && Math.abs(immediate.scroll-first.scroll)<2 && immediate.viewBackground === 'rgb(8, 42, 60)', immediate)
      check(`${name} ${choice} bounded visible card entrance`, immediate.animations.every(a => a.duration === 270 && a.delay <= 135) && immediate.animations.length <= immediate.visible, immediate)
      if (choice === 'night') {
        check(`${name} Evening navy surface`, immediate.resultBackground === 'rgb(8, 42, 60)', immediate)
      }
      await sleep(460)
      const settled = await state()
      check(`${name} ${choice} entrance and selected color settle`, settled.animations.length === 0 && settled.viewBackground === 'rgb(8, 42, 60)', settled)
      if (choice === 'night' && language === 'bg') await screenshot(`discover-polish-evening-${width}.jpg`)
    }
    await b.evaluate("document.querySelector('.discover-view[aria-current]').focus()")
    const focus = await b.evaluate("({outline:parseFloat(getComputedStyle(document.activeElement).outlineWidth),height:document.activeElement.getBoundingClientRect().height})")
    check(`${name} visible focus and touch target`, focus.outline >= 3 && focus.height >= 44, focus)
    const filterIndex = (await state()).index
    await b.evaluate("document.querySelector('.discover-areas a[href*=" + JSON.stringify('area=nessebar') + "]').click()")
    await b.wait("new URLSearchParams(location.search).get('area')==='nessebar' && !!document.querySelector('.discover-view[aria-current]')")
    const filtered = await state()
    check(`${name} filter replace and no overflow`, filtered.index === filterIndex && filtered.overflow <= 1, filtered)
    await b.send('Page.reload')
    await b.wait("new URLSearchParams(location.search).get('area')==='nessebar' && !!document.querySelector('.discover-view[aria-current]')")
    check(`${name} filtered URL survives refresh`, (await state()).count > 0)
    await b.evaluate('history.back()')
    await b.wait("new URLSearchParams(location.search).get('view')==='night' && !!document.querySelector('.discover-view[aria-current]')")
    check(`${name} Back reaches previous view`, (await state()).active.join(',') === 'night')
    await b.evaluate('history.forward()')
    await b.wait("new URLSearchParams(location.search).get('area')==='nessebar' && !!document.querySelector('.discover-view[aria-current]')")
    check(`${name} Forward restores filtered view`, (await state()).active.join(',') === 'beaches')
    await click(view('areas')); await click(view('night')); await click(view('places'))
    await b.wait("new URLSearchParams(location.search).get('view')==='places'")
    await sleep(470)
    check(`${name} rapid selections settle on latest`, (await state()).active.join(',') === 'places' && (await state()).animations.length === 0)
    await b.nav('/discover?view=places&q=no-such-coastal-result-92741')
    check(`${name} zero-result search`, (await state()).empty && (await state()).count === 0)
    await b.nav('/discover?view=areas')
    await b.evaluate("document.querySelector('#guide-trigger-area-nessebar').scrollIntoView({block:'center',behavior:'instant'})")
    await b.wait("document.querySelector('#guide-trigger-area-nessebar img').complete && document.querySelector('#guide-trigger-area-nessebar img').naturalWidth>0")
    const before = await state()
    await click('#guide-trigger-area-nessebar')
    await b.wait("!!document.querySelector('dialog[open]')")
    const opening = await b.evaluate("({mode:document.querySelector('dialog').dataset.areaOpening,focus:document.activeElement?.className,detail:new URLSearchParams(location.search).get('detail')})")
    check(`${name} area detail opening and URL`, opening.mode === (width === 1440 ? 'travel' : 'mask') && opening.detail === 'area-nessebar', opening)
    if (language === 'en' && width === 1440) {
      await sleep(190)
      await screenshot('discover-polish-area-opening-en-1440.jpg')
    }
    await sleep(690)
    if (language === 'en' && width === 1440) await screenshot('discover-polish-area-settled-en-1440.jpg')
    await b.key('Escape')
    await b.wait("!document.querySelector('dialog')?.open")
    const returned = await state()
    check(`${name} Escape restores URL, focus and scroll`, !returned.url.includes('detail=') && Math.abs(returned.scroll-before.scroll)<2 && await b.evaluate("document.activeElement?.id==='guide-trigger-area-nessebar'"), returned)
    await click(view('beaches'))
    await b.wait("new URLSearchParams(location.search).get('view')==='beaches'")
    await click(view('areas'))
    await b.wait("new URLSearchParams(location.search).get('view')==='areas'")
    const during = await b.evaluate("(() => {const card=document.querySelector('#guide-trigger-area-nessebar');const animation=card.getAnimations().find(a=>a.effect?.target===card);const current=animation?.currentTime,cardWasAnimating=animation?.playState==='running';card.click();return {current,cardWasAnimating}})()")
    await b.wait("!!document.querySelector('dialog[open]')")
    const duringMode = await b.evaluate("document.querySelector('dialog').dataset.areaOpening")
    check(`${name} opening during card entrance`, during.cardWasAnimating && during.current !== null && duringMode === (width === 1440 ? 'travel' : 'mask'), { during, duringMode })
    await close()
    await b.nav('/discover?view=beaches')
    await click('#guide-trigger-beach-central')
    await b.wait("!!document.querySelector('dialog[open]')")
    check(`${name} compact non-area detail unchanged`, await b.evaluate("document.querySelector('dialog').dataset.presentation==='compact' && !document.querySelector('[data-area-opening]')"))
    await close()
    await b.evaluate(`document.querySelector('${view('night')}').focus()`)
    await b.key('Enter')
    await b.wait("new URLSearchParams(location.search).get('view')==='night' && !!document.querySelector('.discover-view[aria-current]')")
    await sleep(80)
    const keyboard = await b.evaluate("({activeTag:document.activeElement?.tagName,activeClass:document.activeElement?.className,current:document.activeElement?.getAttribute('aria-current'),url:location.pathname+location.search})")
    check(`${name} keyboard activation keeps category focus`, keyboard.activeClass === 'discover-view' && keyboard.current === 'page', keyboard)
    await b.send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] })
    await click(view('night'))
    await b.wait("document.querySelector('.discover-view[aria-current]')?.getAttribute('href')?.includes('view=night')")
    check(`${name} reduced motion has complete results`, (await state()).animations.length === 0 && (await state()).count === 4)
    await b.send('Emulation.setEmulatedMedia', { features: [] })
    check(`${name} live motion reset does not replay`, (await state()).animations.length === 0)
  }
} catch (error) { check('harness completion', false, String(error.stack ?? error)) }
finally {
  b.close()
  report.passed = report.checks.filter(x=>x.pass).length
  report.failed = report.checks.length-report.passed
  fs.writeFileSync(path.join(out, 'discover-polish-verification.json'), JSON.stringify(report,null,2)+'\n')
  console.log(`${report.passed}/${report.checks.length} passed`)
  if (report.failed) process.exitCode=1
}
